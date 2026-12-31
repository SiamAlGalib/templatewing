const crypto = require("node:crypto");
const admin = require("firebase-admin");
const { onRequest } = require("firebase-functions/v2/https");
const { defineSecret } = require("firebase-functions/params");
const logger = require("firebase-functions/logger");

admin.initializeApp();

const db = admin.firestore();
const auth = admin.auth();
const RESEND_API_KEY = defineSecret("RESEND_API_KEY");
const OTP_HASH_SECRET = defineSecret("OTP_HASH_SECRET");

const REGION = "us-central1";
const OTP_TTL_MS = 10 * 60 * 1000;
const RESEND_COOLDOWN_MS = 60 * 1000;
const EMAIL_DAILY_LIMIT = 5;
const IP_DAILY_LIMIT = 20;
const MAX_VERIFY_ATTEMPTS = 5;

const ALLOWED_ORIGINS = new Set([
  "https://templatewing.com",
  "https://www.templatewing.com",
  "http://localhost:5500",
  "http://127.0.0.1:5500"
]);

function setCors(req, res) {
  const origin = req.headers.origin || "";
  if (ALLOWED_ORIGINS.has(origin)) {
    res.set("Access-Control-Allow-Origin", origin);
    res.set("Vary", "Origin");
  }
  res.set("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.set("Access-Control-Allow-Headers", "Content-Type");
  res.set("Access-Control-Max-Age", "3600");
}

function sendError(res, status, code, message, extra = {}) {
  return res.status(status).json({ error: { code, message, ...extra } });
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function validEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, ch => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;"
  })[ch]);
}

function digest(value) {
  return crypto.createHash("sha256").update(value).digest("hex");
}

function codeHash(email, code) {
  return crypto.createHmac("sha256", OTP_HASH_SECRET.value())
    .update(email + ":" + code)
    .digest("hex");
}

function sameHash(a, b) {
  const left = Buffer.from(String(a || ""), "hex");
  const right = Buffer.from(String(b || ""), "hex");
  return left.length === right.length && left.length > 0 &&
    crypto.timingSafeEqual(left, right);
}

function getDayKey(now) {
  return new Date(now).toISOString().slice(0, 10);
}

function validName(name) {
  return typeof name === "string" && name.trim().length >= 1 &&
    name.trim().length <= 80;
}

function validPassword(password) {
  return typeof password === "string" && password.length >= 8 &&
    password.length <= 128;
}

function makeOtpEmail(name, code) {
  const safeName = escapeHtml(name);
  return {
    subject: "Your TemplateWing verification code",
    html: `<!doctype html><html><body style="margin:0;background:#f1f5f9;font-family:Arial,sans-serif;padding:32px 12px;color:#0f172a">
      <div style="max-width:480px;margin:auto;background:#fff;border:1px solid #e2e8f0;border-radius:16px;padding:32px">
        <p style="font-size:13px;font-weight:700;letter-spacing:2px;color:#4f46e5">TEMPLATEWING</p>
        <h1 style="font-size:24px;margin:20px 0 8px">Verify your email</h1>
        <p style="color:#475569">Hi ${safeName}, use this six-digit code to finish creating your account.</p>
        <div style="margin:28px 0;padding:18px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:34px;font-weight:800;letter-spacing:9px">${code}</div>
        <p style="color:#64748b;font-size:13px">This code expires in 10 minutes. If you didn't request it, you can ignore this email.</p>
      </div></body></html>`,
    text: `Hi ${name}, your TemplateWing verification code is ${code}. It expires in 10 minutes. If you did not request it, ignore this email.`
  };
}

async function sendResendEmail(email, name, code) {
  const message = makeOtpEmail(name, code);
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    headers: {
      Authorization: "Bearer " + RESEND_API_KEY.value(),
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: "TemplateWing <no-reply@templatewing.com>",
      to: [email],
      subject: message.subject,
      html: message.html,
      text: message.text
    })
  });
  if (!response.ok) {
    const detail = await response.text().catch(() => "");
    logger.error("Resend delivery failed", { status: response.status, detail: detail.slice(0, 300) });
    throw new Error("Email delivery failed.");
  }
}

function validateRequest(req, res) {
  setCors(req, res);
  if (req.method === "OPTIONS") {
    res.status(204).send("");
    return false;
  }
  if (req.method !== "POST") {
    sendError(res, 405, "method-not-allowed", "Use POST.");
    return false;
  }
  const origin = req.headers.origin || "";
  if (origin && !ALLOWED_ORIGINS.has(origin)) {
    sendError(res, 403, "origin-not-allowed", "This website is not allowed to request verification.");
    return false;
  }
  if (!req.is("application/json")) {
    sendError(res, 415, "invalid-content-type", "Send JSON.");
    return false;
  }
  return true;
}

exports.requestSignupOtp = onRequest(
  { region: REGION, secrets: [RESEND_API_KEY, OTP_HASH_SECRET], maxInstances: 10, timeoutSeconds: 30 },
  async (req, res) => {
    if (!validateRequest(req, res)) return;

    const email = normalizeEmail(req.body?.email);
    const name = String(req.body?.name || "").trim().slice(0, 80);
    if (!validEmail(email)) return sendError(res, 400, "invalid-email", "Enter a valid email address.");
    if (!validName(name)) return sendError(res, 400, "invalid-name", "Enter your name.");

    // Keep signup responses generic so this endpoint cannot be used to enumerate accounts.
    try {
      await auth.getUserByEmail(email);
      return res.status(200).json({
        ok: true,
        message: "If this email can be registered, a verification code will arrive shortly."
      });
    } catch (error) {
      if (error.code !== "auth/user-not-found") {
        logger.error("Could not check signup eligibility", { code: error.code || "unknown" });
        return sendError(res, 503, "temporarily-unavailable", "Please try again shortly.");
      }
    }

    const now = Date.now();
    const code = String(crypto.randomInt(0, 1000000)).padStart(6, "0");
    const emailId = digest(email);
    const ip = String(req.ip || req.headers["x-forwarded-for"] || "unknown").split(",")[0].trim();
    const ipId = digest(ip);
    const emailRef = db.collection("emailOtps").doc(emailId);
    const ipRef = db.collection("emailOtpIpLimits").doc(ipId);
    const dayKey = getDayKey(now);

    let otpStored = false;
    try {
      await db.runTransaction(async transaction => {
        const [emailSnap, ipSnap] = await Promise.all([
          transaction.get(emailRef),
          transaction.get(ipRef)
        ]);
        const previous = emailSnap.exists ? emailSnap.data() : {};
        const ipPrevious = ipSnap.exists ? ipSnap.data() : {};
        const lastSentAt = Number(previous.lastSentAt || 0);
        if (now - lastSentAt < RESEND_COOLDOWN_MS) {
          const retryAfter = Math.ceil((RESEND_COOLDOWN_MS - (now - lastSentAt)) / 1000);
          const error = new Error("Please wait before requesting another code.");
          error.code = "cooldown";
          error.retryAfter = retryAfter;
          throw error;
        }
        const emailCount = previous.dayKey === dayKey ? Number(previous.dailyCount || 0) : 0;
        const ipCount = ipPrevious.dayKey === dayKey ? Number(ipPrevious.dailyCount || 0) : 0;
        if (emailCount >= EMAIL_DAILY_LIMIT || ipCount >= IP_DAILY_LIMIT) {
          const error = new Error("Too many code requests. Try again tomorrow.");
          error.code = "rate-limited";
          throw error;
        }

        transaction.set(emailRef, {
          codeHash: codeHash(email, code),
          name,
          createdAt: admin.firestore.FieldValue.serverTimestamp(),
          expiresAt: admin.firestore.Timestamp.fromMillis(now + OTP_TTL_MS),
          lastSentAt: now,
          attempts: 0,
          consumed: false,
          dayKey,
          dailyCount: emailCount + 1
        });
        transaction.set(ipRef, {
          dayKey,
          dailyCount: ipCount + 1,
          updatedAt: admin.firestore.FieldValue.serverTimestamp()
        });
      });
      otpStored = true;

      await sendResendEmail(email, name, code);
      return res.status(200).json({
        ok: true,
        message: "If this email can be registered, a verification code will arrive shortly."
      });
    } catch (error) {
      if (otpStored) await emailRef.delete().catch(() => {});
      if (error.code === "cooldown") {
        return sendError(res, 429, "otp-cooldown", error.message, { retryAfter: error.retryAfter });
      }
      if (error.code === "rate-limited") {
        return sendError(res, 429, "otp-rate-limited", error.message);
      }
      logger.error("Signup OTP request failed", { code: error.code || "unknown", message: error.message });
      return sendError(res, 503, "otp-send-failed", "We couldn't send a code right now. Please try again later.");
    }
  }
);

exports.verifySignupOtp = onRequest(
  { region: REGION, secrets: [OTP_HASH_SECRET], maxInstances: 10, timeoutSeconds: 30 },
  async (req, res) => {
    if (!validateRequest(req, res)) return;

    const email = normalizeEmail(req.body?.email);
    const name = String(req.body?.name || "").trim().slice(0, 80);
    const password = req.body?.password;
    const code = String(req.body?.code || "").trim();
    const referredBy = String(req.body?.referredBy || "").trim();

    if (!validEmail(email)) return sendError(res, 400, "invalid-email", "Enter a valid email address.");
    if (!validName(name)) return sendError(res, 400, "invalid-name", "Enter your name.");
    if (!validPassword(password)) return sendError(res, 400, "weak-password", "Use a password between 8 and 128 characters.");
    if (!/^\d{6}$/.test(code)) return sendError(res, 400, "invalid-code", "Enter the six-digit code.");

    const emailRef = db.collection("emailOtps").doc(digest(email));
    try {
      const verification = await db.runTransaction(async transaction => {
        const snap = await transaction.get(emailRef);
        if (!snap.exists) return { status: "missing" };
        const data = snap.data();
        if (data.consumed) return { status: "used" };
        if (!data.expiresAt || data.expiresAt.toMillis() < Date.now()) return { status: "expired" };
        if (Number(data.attempts || 0) >= MAX_VERIFY_ATTEMPTS) return { status: "locked" };

        const matches = sameHash(data.codeHash, codeHash(email, code));
        if (!matches) {
          const attempts = Number(data.attempts || 0) + 1;
          transaction.update(emailRef, { attempts, ...(attempts >= MAX_VERIFY_ATTEMPTS ? { consumed: true } : {}) });
          return { status: "invalid" };
        }
        transaction.update(emailRef, {
          consumed: true,
          consumedAt: admin.firestore.FieldValue.serverTimestamp()
        });
        return { status: "valid" };
      });

      if (verification.status !== "valid") {
        const messages = {
          missing: "No active code was found. Request a new code.",
          used: "This code has already been used. Request a new code.",
          expired: "Your code has expired. Request a new code.",
          locked: "Too many incorrect attempts. Request a new code.",
          invalid: "That code is incorrect. Check it and try again."
        };
        return sendError(res, 400, "otp-" + verification.status, messages[verification.status]);
      }

      let user;
      try {
        user = await auth.createUser({
          email,
          password,
          displayName: name,
          emailVerified: true,
          disabled: false
        });
      } catch (error) {
        if (error.code === "auth/email-already-exists") {
          return sendError(res, 409, "email-already-in-use", "An account already exists with this email. Please log in.");
        }
        throw error;
      }

      try {
        let validReferrer = "";
        if (/^[A-Za-z0-9]{10,128}$/.test(referredBy) && referredBy !== user.uid) {
          const referrerSnap = await db.collection("users").doc(referredBy).get();
          if (referrerSnap.exists) validReferrer = referredBy;
        }

        await db.collection("users").doc(user.uid).set({
          email,
          displayName: name,
          photoURL: "",
          tier: "free",
          role: "member",
          ...(validReferrer ? { referredBy: validReferrer } : {}),
          createdAt: admin.firestore.FieldValue.serverTimestamp()
        });
        const customToken = await auth.createCustomToken(user.uid);
        await emailRef.delete().catch(() => {});
        return res.status(200).json({ ok: true, customToken });
      } catch (error) {
        await db.collection("users").doc(user.uid).delete().catch(() => {});
        await auth.deleteUser(user.uid).catch(() => {});
        throw error;
      }
    } catch (error) {
      logger.error("Signup OTP verification failed", { code: error.code || "unknown", message: error.message });
      return sendError(res, 503, "signup-unavailable", "We couldn't complete signup. Please try again.");
    }
  }
);
