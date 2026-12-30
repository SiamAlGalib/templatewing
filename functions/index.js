const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const { initializeApp } = require("firebase-admin/app");
const { getAuth } = require("firebase-admin/auth");
const { getFirestore, Timestamp } = require("firebase-admin/firestore");
const crypto = require("node:crypto");

initializeApp();
const db = getFirestore();
const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const OTP_HASH_SECRET = defineSecret("OTP_HASH_SECRET");
const ALLOWED_ORIGINS = new Set([
  "https://templatewing.com", "https://www.templatewing.com",
  "http://localhost:5500", "http://127.0.0.1:5500"
]);
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const TTL = 5 * 60 * 1000, RESEND = 60 * 1000, HOUR = 60 * 60 * 1000;
const MAX_ATTEMPTS = 5, MAX_SENDS = 5;

function reply(res, status, body) { return res.status(status).json(body); }
function emailKey(email) { return crypto.createHash("sha256").update(email).digest("hex"); }
function codeHash(email, code) {
  return crypto.createHmac("sha256", OTP_HASH_SECRET.value()).update(email + ":" + code).digest("hex");
}
function equal(a, b) {
  const x = Buffer.from(String(a)), y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
}
function esc(s) { return String(s).replace(/[&<>"']/g, c => ({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c])); }

exports.emailCode = onRequest(
  { region: "us-central1", secrets: [RESEND_API_KEY, OTP_HASH_SECRET], maxInstances: 10 },
  async (req, res) => {
    const origin = req.get("origin") || "";
    if (ALLOWED_ORIGINS.has(origin)) {
      res.set("Access-Control-Allow-Origin", origin);
      res.set("Vary", "Origin");
      res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
      res.set("Access-Control-Allow-Headers", "Content-Type");
    }
    if (req.method === "OPTIONS") return res.status(204).send("");
    if (req.method !== "POST") return reply(res, 405, { error: "Method not allowed." });
    if (!ALLOWED_ORIGINS.has(origin)) return reply(res, 403, { error: "Origin not allowed." });

    try {
      const { action, mode } = req.body || {};
      const email = String(req.body?.email || "").trim().toLowerCase();
      const name = String(req.body?.name || "").trim().slice(0, 80);
      if (!EMAIL_RE.test(email) || email.length > 254) return reply(res, 400, { error: "Enter a valid email address." });

      if (action === "request") {
        if (!["signup", "login"].includes(mode)) return reply(res, 400, { error: "Invalid request." });
        if (mode === "signup" && !name) return reply(res, 400, { error: "Enter your name." });

        let user = null;
        try { user = await getAuth().getUserByEmail(email); }
        catch (e) { if (e.code !== "auth/user-not-found") throw e; }
        if (mode === "signup" && user) return reply(res, 409, { error: "An account already exists for this email. Try signing in." });
        if (mode === "login" && !user) return reply(res, 200, { ok: true, message: "If an account exists, a code has been sent." });

        const ref = db.collection("_emailCodeChallenges").doc(emailKey(email));
        const snap = await ref.get(), now = Date.now(), old = snap.exists ? snap.data() : {};
        const last = old.lastSentAt?.toMillis?.() || 0;
        if (now - last < RESEND) return reply(res, 429, { error: "Please wait 60 seconds before requesting another code." });
        const windowStartMs = old.windowStart?.toMillis?.() || 0;
        const withinWindow = windowStartMs && now - windowStartMs < HOUR;
        if (withinWindow && (old.sendCount || 0) >= MAX_SENDS) return reply(res, 429, { error: "Too many codes requested. Try again in an hour." });

        const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
        const html = `<div style="font-family:Arial,sans-serif;max-width:480px;margin:auto;padding:28px;color:#17172a"><h2 style="color:#5b35b5">TEMPLATEWING</h2><h2>Your verification code</h2><p>Hello ${esc(name || "there")},</p><p>Use this code to ${mode === "signup" ? "create your account" : "sign in"}:</p><div style="font-size:34px;letter-spacing:9px;font-weight:800;background:#f4f0ff;border-radius:12px;text-align:center;padding:18px;color:#5b35b5">${code}</div><p>This code expires in 5 minutes. Never share it.</p><p style="color:#64748b;font-size:12px">If you did not request this code, ignore this email.</p></div>`;
        const sent = await fetch("https://api.resend.com/emails", {
          method: "POST",
          headers: { Authorization: "Bearer " + RESEND_API_KEY.value(), "Content-Type": "application/json" },
          body: JSON.stringify({ from: "TemplateWing <auth@templatewing.com>", to: [email], subject: "Your TemplateWing verification code", html })
        });
        if (!sent.ok) {
          console.error("Resend error", sent.status, (await sent.text()).slice(0, 400));
          return reply(res, 502, { error: "Email delivery is temporarily unavailable. Try again later." });
        }
        const start = withinWindow ? old.windowStart : Timestamp.fromMillis(now);
        await ref.set({
          email, mode, name: mode === "signup" ? name : "",
          codeHash: codeHash(email, code),
          expiresAt: Timestamp.fromMillis(now + TTL),
          lastSentAt: Timestamp.fromMillis(now), windowStart: start,
          sendCount: withinWindow ? (old.sendCount || 0) + 1 : 1,
          attempts: 0
        });
        return reply(res, 200, { ok: true, message: "Verification code sent. Check your inbox and spam folder." });
      }

      if (action === "verify") {
        const code = String(req.body?.code || "").replace(/\s/g, "");
        if (!["signup", "login"].includes(mode) || !/^\d{6}$/.test(code)) return reply(res, 400, { error: "Enter the 6-digit code." });
        const ref = db.collection("_emailCodeChallenges").doc(emailKey(email));
        const result = await db.runTransaction(async tx => {
          const snap = await tx.get(ref);
          if (!snap.exists) return { error: "CODE_INVALID" };
          const challenge = snap.data();
          if (challenge.mode !== mode || challenge.expiresAt.toMillis() < Date.now()) {
            tx.delete(ref); return { error: "CODE_EXPIRED" };
          }
          if ((challenge.attempts || 0) >= MAX_ATTEMPTS) {
            tx.delete(ref); return { error: "CODE_LOCKED" };
          }
          if (!equal(challenge.codeHash, codeHash(email, code))) {
            const attempts = (challenge.attempts || 0) + 1;
            if (attempts >= MAX_ATTEMPTS) tx.delete(ref);
            else tx.update(ref, { attempts });
            return { error: attempts >= MAX_ATTEMPTS ? "CODE_LOCKED" : "CODE_INVALID" };
          }
          tx.delete(ref);
          return { challenge };
        });
        if (result.error) {
          const errors = { CODE_INVALID: "That code is incorrect. Check it and try again.", CODE_EXPIRED: "That code has expired. Request a new one.", CODE_LOCKED: "Too many incorrect attempts. Request a new code." };
          return reply(res, 400, { error: errors[result.error] });
        }

        let user;
        if (mode === "signup") {
          try {
            user = await getAuth().createUser({ email, emailVerified: true, displayName: result.challenge.name || "" });
          } catch (e) {
            if (e.code === "auth/email-already-exists") return reply(res, 409, { error: "An account already exists. Please sign in." });
            throw e;
          }
        } else {
          try { user = await getAuth().getUserByEmail(email); }
          catch (e) { if (e.code === "auth/user-not-found") return reply(res, 400, { error: "No account found. Please sign up first." }); throw e; }
          if (!user.emailVerified) user = await getAuth().updateUser(user.uid, { emailVerified: true });
        }
        const token = await getAuth().createCustomToken(user.uid);
        return reply(res, 200, { ok: true, token });
      }
      return reply(res, 400, { error: "Invalid request." });
    } catch (e) {
      console.error("Email-code endpoint failed:", e);
      return reply(res, 500, { error: "Something went wrong. Please try again." });
    }
  }
);
