const OTP_TTL_SECONDS = 600;
const RESEND_COOLDOWN_SECONDS = 60;
const EMAIL_DAILY_LIMIT = 5;
const IP_DAILY_LIMIT = 20;
const MAX_ATTEMPTS = 5;

function json(data, status = 200, origin = "") {
  const headers = {
    "Content-Type": "application/json; charset=utf-8",
    "Cache-Control": "no-store",
    "Vary": "Origin"
  };
  if (origin) headers["Access-Control-Allow-Origin"] = origin;
  return new Response(JSON.stringify(data), { status, headers });
}

function allowedOrigins(env) {
  return String(env.ALLOWED_ORIGINS || "")
    .split(",").map(x => x.trim()).filter(Boolean);
}

function cors(req, env) {
  const origin = req.headers.get("Origin") || "";
  const allowed = allowedOrigins(env);
  if (req.method === "OPTIONS") {
    if (!allowed.includes(origin)) return new Response(null, { status: 403 });
    return new Response(null, {
      status: 204,
      headers: {
        "Access-Control-Allow-Origin": origin,
        "Access-Control-Allow-Methods": "POST, OPTIONS",
        "Access-Control-Allow-Headers": "Content-Type",
        "Access-Control-Max-Age": "3600",
        "Vary": "Origin"
      }
    });
  }
  if (!allowed.includes(origin)) return null;
  return origin;
}

function normalizeEmail(value) {
  return String(value || "").trim().toLowerCase();
}

function validEmail(email) {
  return email.length <= 254 && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
}

function validName(name) {
  return typeof name === "string" && name.trim().length > 0 && name.trim().length <= 80;
}

function validPassword(password) {
  return typeof password === "string" && password.length >= 8 && password.length <= 128;
}

function hex(bytes) {
  return [...new Uint8Array(bytes)].map(b => b.toString(16).padStart(2, "0")).join("");
}

async function sha256(value) {
  return hex(await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value)));
}

async function hmac(secret, value) {
  const key = await crypto.subtle.importKey(
    "raw", new TextEncoder().encode(secret),
    { name: "HMAC", hash: "SHA-256" }, false, ["sign"]
  );
  return hex(await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value)));
}

function dayKey(now) {
  return new Date(now * 1000).toISOString().slice(0, 10);
}

function makeCode() {
  // Rejection sampling avoids modulo bias across the one-million possible codes.
  const range = 0x100000000;
  const ceiling = Math.floor(range / 1000000) * 1000000;
  const values = new Uint32Array(1);
  do { crypto.getRandomValues(values); } while (values[0] >= ceiling);
  return String(values[0] % 1000000).padStart(6, "0");
}

async function sendEmail(env, email, code) {
  const html = `<!doctype html><html><body style="margin:0;padding:32px 12px;background:#f1f5f9;font-family:Arial,sans-serif;color:#0f172a">
  <div style="max-width:480px;margin:auto;padding:32px;background:#fff;border:1px solid #e2e8f0;border-radius:16px">
  <p style="font-size:13px;font-weight:700;letter-spacing:2px;color:#4f46e5">TEMPLATEWING</p>
  <h1 style="font-size:24px">Verify your email</h1>
  <p>Use this six-digit code to create your TemplateWing account.</p>
  <div style="margin:28px 0;padding:18px;text-align:center;background:#f8fafc;border:1px solid #e2e8f0;border-radius:12px;font-size:34px;font-weight:800;letter-spacing:9px">${code}</div>
  <p style="color:#64748b;font-size:13px">This code expires in 10 minutes. If you didn't request it, ignore this email.</p>
  </div></body></html>`;
  const response = await fetch("https://api.resend.com/emails", {
    method: "POST",
    signal: AbortSignal.timeout(10000),
    headers: {
      "Authorization": "Bearer " + env.RESEND_API_KEY,
      "Content-Type": "application/json"
    },
    body: JSON.stringify({
      from: env.MAIL_FROM || "TemplateWing <no-reply@templatewing.com>",
      to: [email],
      subject: "Your TemplateWing verification code",
      html,
      text: `Your TemplateWing verification code is ${code}. It expires in 10 minutes.`
    })
  });
  if (!response.ok) throw new Error("Email provider rejected the message (" + response.status + ").");
}

async function reserveLimit(env, key, day, now, maxCount, cooldownSeconds = 0) {
  return env.DB.prepare(`INSERT INTO rate_limits (limit_key, day_key, request_count, last_sent_at)
    VALUES (?, ?, 1, ?)
    ON CONFLICT(limit_key) DO UPDATE SET
      day_key = excluded.day_key,
      request_count = CASE
        WHEN rate_limits.day_key = excluded.day_key THEN rate_limits.request_count + 1
        ELSE 1
      END,
      last_sent_at = excluded.last_sent_at
    WHERE
      (rate_limits.day_key != excluded.day_key OR rate_limits.request_count < ?)
      AND (
        ? = 0 OR rate_limits.day_key != excluded.day_key
        OR rate_limits.last_sent_at <= excluded.last_sent_at - ?
      )
    RETURNING request_count`)
    .bind(key, day, now, maxCount, cooldownSeconds, cooldownSeconds)
    .first();
}

async function requestOtp(req, env, origin) {
  let body;
  try { body = (await req.json()) || {}; } catch { return json({ error: { message: "Invalid request." } }, 400, origin); }

  const email = normalizeEmail(body.email);
  const name = String(body.name || "").trim();
  if (!validEmail(email)) return json({ error: { message: "Enter a valid email address." } }, 400, origin);
  if (!validName(name)) return json({ error: { message: "Enter your name." } }, 400, origin);

  const now = Math.floor(Date.now() / 1000);
  const day = dayKey(now);
  const ip = req.headers.get("CF-Connecting-IP") || "unknown";
  const emailHash = await sha256(email);
  const ipHash = await hmac(env.OTP_HMAC_SECRET, "ip:" + ip);
  const emailLimitKey = "email:" + emailHash;
  const ipLimitKey = "ip:" + ipHash;

  const emailReservation = await reserveLimit(
    env, emailLimitKey, day, now, EMAIL_DAILY_LIMIT, RESEND_COOLDOWN_SECONDS
  );
  if (!emailReservation) {
    const previous = await env.DB.prepare("SELECT * FROM rate_limits WHERE limit_key = ?")
      .bind(emailLimitKey).first();
    if (previous?.day_key === day && now - Number(previous.last_sent_at || 0) < RESEND_COOLDOWN_SECONDS) {
      return json({
        error: {
          code: "otp-cooldown",
          message: "Please wait before requesting another code.",
          retryAfter: RESEND_COOLDOWN_SECONDS - (now - Number(previous.last_sent_at || 0))
        }
      }, 429, origin);
    }
    return json({ error: { code: "otp-rate-limited", message: "Too many code requests. Try again tomorrow." } }, 429, origin);
  }

  const ipReservation = await reserveLimit(env, ipLimitKey, day, now, IP_DAILY_LIMIT);
  if (!ipReservation) {
    await env.DB.prepare(`UPDATE rate_limits SET request_count = request_count - 1, last_sent_at = 0
      WHERE limit_key = ? AND day_key = ? AND last_sent_at = ? AND request_count > 0`)
      .bind(emailLimitKey, day, now).run();
    return json({ error: { code: "otp-rate-limited", message: "Too many code requests from this network. Try again tomorrow." } }, 429, origin);
  }

  const code = makeCode();
  const codeHash = await hmac(env.OTP_HMAC_SECRET, "otp:" + email + ":" + code);
  await env.DB.prepare(`INSERT INTO otp_codes (email_hash, code_hash, expires_at, attempts, consumed, last_sent_at)
    VALUES (?, ?, ?, 0, 0, ?)
    ON CONFLICT(email_hash) DO UPDATE SET
      code_hash = excluded.code_hash,
      expires_at = excluded.expires_at,
      attempts = 0,
      consumed = 0,
      last_sent_at = excluded.last_sent_at`)
    .bind(emailHash, codeHash, now + OTP_TTL_SECONDS, now).run();

  try {
    await sendEmail(env, email, code);
  } catch (error) {
    await env.DB.prepare("DELETE FROM otp_codes WHERE email_hash = ? AND code_hash = ?").bind(emailHash, codeHash).run();
    console.error("OTP email delivery failed", error.message);
    return json({ error: { message: "We couldn't send your code. Please try again later." } }, 502, origin);
  }

  return json({ ok: true, message: "If this email can be registered, a verification code will arrive shortly." }, 200, origin);
}

let cachedGoogleToken = null;

function base64Url(value) {
  const bytes = new TextEncoder().encode(value);
  let binary = "";
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary).replace(/=/g, "").replace(/\+/g, "-").replace(/\//g, "_");
}

async function getGoogleAccessToken(env) {
  if (cachedGoogleToken && cachedGoogleToken.expiresAt > Date.now() + 60000) return cachedGoogleToken.value;
  const pem = String(env.FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY || "")
    .replace(/\\n/g, "\n")
    .replace("-----BEGIN PRIVATE KEY-----", "")
    .replace("-----END PRIVATE KEY-----", "")
    .replace(/\s/g, "");
  if (!pem || !env.FIREBASE_SERVICE_ACCOUNT_EMAIL || !env.FIREBASE_PROJECT_ID) {
    throw new Error("Firebase Admin service-account secrets are not configured.");
  }
  const keyBytes = Uint8Array.from(atob(pem), ch => ch.charCodeAt(0));
  const privateKey = await crypto.subtle.importKey("pkcs8", keyBytes,
    { name: "RSASSA-PKCS1-v1_5", hash: "SHA-256" }, false, ["sign"]);
  const now = Math.floor(Date.now() / 1000);
  const unsigned = base64Url(JSON.stringify({alg:"RS256",typ:"JWT"})) + "." +
    base64Url(JSON.stringify({
      iss:env.FIREBASE_SERVICE_ACCOUNT_EMAIL,
      scope:"https://www.googleapis.com/auth/identitytoolkit",
      aud:"https://oauth2.googleapis.com/token",
      iat:now, exp:now+3600
    }));
  const signature = await crypto.subtle.sign("RSASSA-PKCS1-v1_5", privateKey, new TextEncoder().encode(unsigned));
  const sigBytes = new Uint8Array(signature);
  let binary = "";
  for (const byte of sigBytes) binary += String.fromCharCode(byte);
  const assertion = unsigned + "." + btoa(binary).replace(/=/g,"").replace(/\+/g,"-").replace(/\//g,"_");
  const response = await fetch("https://oauth2.googleapis.com/token", {
    method:"POST",
    headers:{"Content-Type":"application/x-www-form-urlencoded"},
    body:new URLSearchParams({
      grant_type:"urn:ietf:params:oauth:grant-type:jwt-bearer",
      assertion
    })
  });
  const data = await response.json().catch(()=>({}));
  if (!response.ok || !data.access_token) {
    console.error("Google OAuth token exchange failed", data.error || "unknown");
    throw new Error("Could not authenticate with Firebase Admin.");
  }
  cachedGoogleToken = {value:data.access_token, expiresAt:Date.now()+Number(data.expires_in||3600)*1000};
  return cachedGoogleToken.value;
}

async function createVerifiedFirebaseUser(env, email, password, name) {
  const accessToken = await getGoogleAccessToken(env);
  const url = "https://identitytoolkit.googleapis.com/v1/accounts:signUp?key=" + encodeURIComponent(env.FIREBASE_API_KEY || "");
  const response = await fetch(url, {
    method:"POST",
    headers:{"Authorization":"Bearer "+accessToken,"Content-Type":"application/json"},
    body:JSON.stringify({
      email, password, displayName:name, emailVerified:true,
      targetProjectId:env.FIREBASE_PROJECT_ID
    })
  });
  const data = await response.json().catch(()=>({}));
  if (!response.ok) {
    const code = data?.error?.message || "UNKNOWN";
    if (code === "EMAIL_EXISTS") {
      const error = new Error("An account already exists with this email. Please log in.");
      error.code = "email-already-in-use";
      throw error;
    }
    if (code.startsWith("WEAK_PASSWORD")) {
      const error = new Error("Choose a password with at least 8 characters.");
      error.code = "weak-password";
      throw error;
    }
    console.error("Firebase Admin account creation failed", code);
    throw new Error("Firebase could not create the account.");
  }
  return data;
}

async function verifyOtp(req, env, origin) {
  let body;
  try { body = (await req.json()) || {}; } catch { return json({ error: { message: "Invalid request." } }, 400, origin); }

  const email = normalizeEmail(body.email);
  const name = String(body.name || "").trim();
  const password = body.password;
  const code = String(body.code || "").trim();
  if (!validEmail(email)) return json({ error: { message: "Enter a valid email address." } }, 400, origin);
  if (!validName(name)) return json({ error: { message: "Enter your name." } }, 400, origin);
  if (!validPassword(password)) return json({ error: { message: "Use a password between 8 and 128 characters." } }, 400, origin);
  if (!/^\d{6}$/.test(code)) return json({ error: { message: "Enter the six-digit code." } }, 400, origin);

  const emailHash = await sha256(email);
  const now = Math.floor(Date.now() / 1000);

  // Claim an attempt BEFORE comparing, so parallel guesses cannot exceed the limit.
  const stored = await env.DB.prepare(`UPDATE otp_codes SET attempts = attempts + 1
    WHERE email_hash = ? AND consumed = 0 AND expires_at >= ? AND attempts < ?
    RETURNING code_hash`).bind(emailHash, now, MAX_ATTEMPTS).first();
  if (!stored) {
    const row = await env.DB.prepare("SELECT * FROM otp_codes WHERE email_hash = ?").bind(emailHash).first();
    if (row && !row.consumed && row.expires_at >= now && row.attempts >= MAX_ATTEMPTS) {
      return json({ error: { message: "Too many incorrect attempts. Request a new code." } }, 429, origin);
    }
    return json({ error: { message: "Your code is missing or expired. Request a new code." } }, 400, origin);
  }

  const submittedHash = await hmac(env.OTP_HMAC_SECRET, "otp:" + email + ":" + code);
  if (submittedHash !== stored.code_hash) {
    return json({ error: { message: "That code is incorrect. Check it and try again." } }, 400, origin);
  }

  // consumed = 1 acts as a lock: only one request can create the account.
  const consume = await env.DB.prepare(`UPDATE otp_codes SET consumed = 1
    WHERE email_hash = ? AND code_hash = ? AND consumed = 0
    RETURNING email_hash`).bind(emailHash, submittedHash).first();
  if (!consume) return json({ error: { message: "This code has already been used. Request a new code." } }, 400, origin);

  // Create the Firebase account only after the one-time code is consumed.
  // A restricted service account sets emailVerified on the server. The password is never stored or logged.
  try {
    await createVerifiedFirebaseUser(env, email, password, name);
  } catch (error) {
    if (error.code !== "email-already-in-use") {
      // Release the same code (never a newer one) so the user can retry.
      await env.DB.prepare(`UPDATE otp_codes SET consumed = 0, attempts = MAX(attempts - 1, 0)
        WHERE email_hash = ? AND code_hash = ? AND consumed = 1`)
        .bind(emailHash, submittedHash).run();
    }
    if (error.code === "email-already-in-use") {
      return json({ error: { code: error.code, message: error.message } }, 409, origin);
    }
    if (error.code === "weak-password") {
      return json({ error: { code: error.code, message: error.message } }, 400, origin);
    }
    console.error("Verified account creation failed", error.message);
    return json({ error: { message: "We couldn't create your account. Please try again." } }, 502, origin);
  }

  try {
    await env.DB.prepare("DELETE FROM otp_codes WHERE email_hash = ? AND code_hash = ?").bind(emailHash, submittedHash).run();
  } catch (error) {
    console.error("OTP cleanup failed", error.message);
  }
  return json({ ok: true, message: "Your email is verified and your account is ready." }, 200, origin);
}

export default {
  async fetch(req, env) {
    const origin = cors(req, env);
    if (req.method === "OPTIONS") return origin || new Response(null, { status: 403 });
    if (!origin) return json({ error: { message: "Origin not allowed." } }, 403);
    if (req.method !== "POST") return json({ error: { message: "Use POST." } }, 405, origin);
    if (!req.headers.get("Content-Type")?.toLowerCase().includes("application/json")) {
      return json({ error: { message: "Send JSON." } }, 415, origin);
    }

    try {
      const url = new URL(req.url);
      if (url.pathname === "/request-otp") return await requestOtp(req, env, origin);
      if (url.pathname === "/verify-otp") return await verifyOtp(req, env, origin);
      return json({ error: { message: "Not found." } }, 404, origin);
    } catch (error) {
      console.error("OTP worker error", error.message);
      return json({ error: { message: "A temporary server error occurred. Please try again." } }, 500, origin);
    }
  }
};
