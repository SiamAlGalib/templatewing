import {
  signInWithEmailAndPassword,
  signInWithCustomToken
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import { auth, syncReferrals } from "./membership.js";

const OTP_API_BASE = "https://us-central1-templatewing-a3da8.cloudfunctions.net";

async function postOtp(endpoint, payload) {
  const response = await fetch(OTP_API_BASE + "/" + endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
    credentials: "omit"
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
  await syncReferrals(credential.user);
  return credential.user;
}

export async function requestSignupOtp(email, name) {
  return postOtp("requestSignupOtp", {
    email: String(email || "").trim().toLowerCase(),
    name: String(name || "").trim()
  });
}

export async function completeSignupWithOtp({ email, name, password, code }) {
  let referredBy = "";
  try {
    referredBy = localStorage.getItem("tw_ref") || "";
    if (!referredBy) referredBy = new URLSearchParams(location.search).get("ref") || "";
  } catch (_) {}

  const data = await postOtp("verifySignupOtp", {
    email: String(email || "").trim().toLowerCase(),
    name: String(name || "").trim(),
    password,
    code: String(code || "").trim(),
    referredBy
  });

  if (!data.customToken) throw new Error("Signup completed but sign-in could not be started. Please log in.");
  const credential = await signInWithCustomToken(auth, data.customToken);
  await syncReferrals(credential.user);
  return credential.user;
}
