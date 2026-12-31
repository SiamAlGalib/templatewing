import {
  signInWithEmailAndPassword
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { auth, ensureUserDoc, syncReferrals } from "./membership.js";
import { AUTH_API_BASE } from "./membership-config.js";

function apiBase() {
  const value = String(AUTH_API_BASE || "").trim().replace(/\/+$/, "");
  if (!value || !/^https:\/\//.test(value) || value.includes("REPLACE")) {
    throw new Error("Email verification is not configured yet. Please contact the TemplateWing administrator.");
  }
  return value;
}

async function postOtp(path, payload) {
  const response = await fetch(apiBase() + path, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "omit",
    cache: "no-store"
  });
  let data = {};
  try { data = await response.json(); } catch (_) {}
  if (!response.ok) {
    const error = new Error(data?.error?.message || "Authentication request failed.");
    error.code = data?.error?.code || "otp-request-failed";
    error.retryAfter = data?.error?.retryAfter || 0;
    throw error;
  }
  return data;
}

export async function passwordLogin(email, password) {
  const credential = await signInWithEmailAndPassword(
    auth,
    String(email || "").trim().toLowerCase(),
    password
  );
  await ensureUserDoc(credential.user);
  await syncReferrals(credential.user);
  return credential.user;
}

export async function requestSignupOtp(email, name) {
  return postOtp("/request-otp", {
    email: String(email || "").trim().toLowerCase(),
    name: String(name || "").trim()
  });
}

export async function completeSignupWithOtp({ email, name, password, code }) {
  let existing = null;
  try {
    await postOtp("/verify-otp", {
      email: String(email || "").trim().toLowerCase(),
      name: String(name || "").trim(),
      password,
      code: String(code || "").trim()
    });
  } catch (error) {
    // An earlier attempt may have created the account before its reply was lost.
    // The sign-in below only succeeds if the password matches.
    if (error.code !== "email-already-in-use") throw error;
    existing = error;
  }

  // The Worker creates the Firebase account only after the OTP is verified.
  // Sign in through the normal Firebase SDK; no Firebase token is exposed by the Worker.
  let credential;
  try {
    credential = await signInWithEmailAndPassword(
      auth,
      String(email || "").trim().toLowerCase(),
      password
    );
  } catch (error) {
    throw existing || error;
  }
  await ensureUserDoc(credential.user);
  await syncReferrals(credential.user);
  return credential.user;
}
