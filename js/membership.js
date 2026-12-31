
// membership.js — TemplateWing membership system
// Firebase Authentication + Firestore

import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";

import {
  getAuth,
  onAuthStateChanged,
  sendSignInLinkToEmail,
  isSignInWithEmailLink,
  signInWithEmailLink,
  signInWithPopup,
  GoogleAuthProvider,
  sendPasswordResetEmail,
  updateProfile,
  signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

import {
  getFirestore,
  doc,
  getDoc,
  setDoc,
  updateDoc,
  serverTimestamp,
  collection,
  addDoc,
  getDocs,
  getCountFromServer,
  query,
  orderBy,
  where,
  limit,
  deleteDoc,
  runTransaction
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";

import {
  firebaseConfig,
  TIERS,
  PATHS
} from "./membership-config.js";

const app = initializeApp(firebaseConfig);

export const auth = getAuth(app);
export const db = getFirestore(app);

export { TIERS };

/* ---------- referrals: remember who invited this visitor ---------- */
const REF_KEY = "tw_ref";
export const REF_DAYS = 7;          // logo-free days per friend (also set in firestore rules)
const NEW_ACCOUNT_DAYS = 7;         // only new accounts count as referred

try {
  const ref = new URLSearchParams(location.search).get("ref");
  if (ref && /^[A-Za-z0-9]{10,128}$/.test(ref)) localStorage.setItem(REF_KEY, ref);
} catch (_) {}

export const referralLink = uid =>
  "https://www.templatewing.com/login?ref=" + uid + "#signup";

export const logoFreeUntil = member => {
  const until = member?.logoFreeUntil?.toDate?.();
  return until && until > new Date() ? until : null;
};

// friend's side: once the new account is verified, record who invited it
async function recordReferral(user) {
  // The Firestore account field is the durable source of truth. Browser storage
  // is only a fallback for older accounts created before attribution was saved.
  let referrer = "";
  try {
    const memberSnap = await getDoc(doc(db, "users", user.uid));
    if (memberSnap.exists()) referrer = memberSnap.data().referredBy || "";
  } catch (e) {
    console.warn("Could not read referral attribution:", e.code || e.message);
  }

  if (!referrer) {
    try { referrer = localStorage.getItem(REF_KEY) || ""; } catch (_) {}
  }
  if (!referrer) {
    console.info("No referral attribution found for this account.");
    return;
  }

  const age = Date.now() - new Date(user.metadata.creationTime).getTime();
  if (referrer === user.uid || age > NEW_ACCOUNT_DAYS * 864e5) {
    localStorage.removeItem(REF_KEY);
    return;
  }

  // Count a referral as soon as account creation succeeds.
  // Email verification is not part of the referral eligibility check.
  await ensureUserDoc(user);

  const ref = doc(db, "referrals", user.uid);
  if (!(await getDoc(ref)).exists()) {
    await setDoc(ref, { referrer, claimed: false, createdAt: serverTimestamp() });
  }
  localStorage.removeItem(REF_KEY);
}

// referrer's side: turn each new referral into logo-free days, once
async function claimReferrals(user) {
  const list = await getDocs(
    query(collection(db, "referrals"), where("referrer", "==", user.uid))
  );

  for (const item of list.docs.filter(d => d.data().claimed === false)) {
    await runTransaction(db, async transaction => {
      const userRef = doc(db, "users", user.uid);
      const referral = await transaction.get(item.ref);
      const me = await transaction.get(userRef);
      if (!referral.exists() || referral.data().claimed !== false) return;

      const current = logoFreeUntil(me.data());
      const base = current ? current.getTime() : Date.now();

      transaction.update(item.ref, { claimed: true });
      transaction.update(userRef, {
        logoFreeUntil: new Date(base + REF_DAYS * 864e5),
        lastReferral: item.id
      });
    });
  }

  return list.size;
}

// Fast dashboard count: use Firestore's count aggregation without loading
// every referral document or running reward transactions.
export async function getReferralCount(uid = auth.currentUser?.uid) {
  if (!uid) return 0;
  const result = await getCountFromServer(
    query(collection(db, "referrals"), where("referrer", "==", uid))
  );
  return result.data().count;
}

// never throws: a referral problem must not break login or the editor
export async function syncReferrals(user) {
  if (!user) return 0;
  try { await recordReferral(user); }
  catch (e) { console.warn("Referral not recorded:", e.code || e.message); }
  try { return await claimReferrals(user); }
  catch (e) { console.warn("Referral reward not claimed:", e.code || e.message); return null; }
}

const RANK = Object.fromEntries(
  Object.keys(TIERS).map((key, index) => [key, index])
);

/* ---------- helpers ---------- */

export function friendlyError(e) {
  const messages = {
    "auth/email-already-in-use": "That email is already registered. Try logging in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/too-many-requests": "Too many attempts. Please wait and try again.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/network-request-failed": "Network error. Check your connection.",
    "permission-denied": "Firebase denied this operation. Check Firestore security rules.",
    "not-found": "Your membership record could not be found."
  };

  return messages[e.code] || e.message || "Something went wrong.";
}

/* ---------- user document ---------- */

export async function ensureUserDoc(user, extra = {}) {
  if (!user) throw new Error("User is not authenticated.");

  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);

  if (!snap.exists()) {
    // Persist referral attribution with the new account, not only in browser storage.
    // This survives verification redirects and later sign-ins.
    let referredBy = "";
    try {
      referredBy = localStorage.getItem(REF_KEY) || "";
    } catch (_) {}

    if (referredBy === user.uid) referredBy = "";

    await setDoc(ref, {
      email: user.email || "",
      displayName: user.displayName || extra.displayName || "",
      photoURL: user.photoURL || "",
      tier: "free",
      role: "member",
      ...(referredBy ? { referredBy } : {}),
      createdAt: serverTimestamp()
    });
  }

  const result = await getDoc(ref);

  if (!result.exists()) {
    throw new Error("Could not create your membership record.");
  }

  return {
    uid: user.uid,
    ...result.data()
  };
}

/* ---------- authentication ---------- */

const EMAIL_LINK_EMAIL_KEY = "tw_email_link";
const EMAIL_LINK_NAME_KEY = "tw_email_link_name";

export function isEmailSignInLink() {
  return isSignInWithEmailLink(auth, location.href);
}

export async function sendEmailSignInLink(email, name = "") {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!cleanEmail) throw new Error("Enter your email address.");

  // Keep the invite code in the continuation URL so referral attribution
  // survives opening the email link on another device.
  let referrer = "";
  try { referrer = localStorage.getItem(REF_KEY) || ""; } catch (_) {}
  const continueUrl = new URL("https://templatewing.com/login?finishSignIn=1");
  if (referrer) continueUrl.searchParams.set("ref", referrer);

  const actionCodeSettings = {
    url: continueUrl.toString(),
    handleCodeInApp: true
  };

  await sendSignInLinkToEmail(auth, cleanEmail, actionCodeSettings);
  try {
    localStorage.setItem(EMAIL_LINK_EMAIL_KEY, cleanEmail);
    if (name.trim()) localStorage.setItem(EMAIL_LINK_NAME_KEY, name.trim().slice(0, 80));
    else localStorage.removeItem(EMAIL_LINK_NAME_KEY);
  } catch (_) {}

  return true;
}

export async function completeEmailSignIn(email, name = "") {
  const cleanEmail = String(email || "").trim().toLowerCase();
  if (!isSignInWithEmailLink(auth, location.href)) {
    throw new Error("This sign-in link is invalid or has already been used. Request a new link.");
  }
  if (!cleanEmail) throw new Error("Enter the email address that received the sign-in link.");

  const credential = await signInWithEmailLink(auth, cleanEmail, location.href);
  let user = credential.user;

  // Firebase may wrap the continuation URL inside a "link" parameter.
  // Walk nested action URLs so referral attribution also works on another device.
  try {
    const pending = [location.href];
    const seen = new Set();
    let referral = "";
    while (pending.length && seen.size < 6 && !referral) {
      const raw = pending.shift();
      if (!raw || seen.has(raw)) continue;
      seen.add(raw);
      const parsed = new URL(raw, location.origin);
      referral = parsed.searchParams.get("ref") || "";
      for (const key of ["continueUrl", "link"]) {
        const nested = parsed.searchParams.get(key);
        if (nested) pending.push(nested);
      }
    }
    if (/^[A-Za-z0-9]{10,128}$/.test(referral)) {
      localStorage.setItem(REF_KEY, referral);
    }
  } catch (_) {}

  let savedName = String(name || "").trim();
  try {
    savedName = savedName || localStorage.getItem(EMAIL_LINK_NAME_KEY) || "";
  } catch (_) {}
  if (!user.displayName) {
    const displayName = savedName.slice(0, 80) || cleanEmail.split("@")[0];
    try {
      await updateProfile(user, { displayName });
      user = auth.currentUser || user;
    } catch (error) {
      console.warn("Could not set display name:", error.code || error.message);
    }
  }

  await ensureUserDoc(user, { displayName: user.displayName || savedName });
  await syncReferrals(user);
  try {
    localStorage.removeItem(EMAIL_LINK_EMAIL_KEY);
    localStorage.removeItem(EMAIL_LINK_NAME_KEY);
  } catch (_) {}
  return user;
}

export async function googleLogin() {
  const cred = await signInWithPopup(
    auth,
    new GoogleAuthProvider()
  );

  await ensureUserDoc(cred.user);

  // Google accounts are normally verified; process any saved invite immediately.
  await syncReferrals(cred.user);

  return cred.user;
}

export const resetPassword = email =>
  sendPasswordResetEmail(auth, email);

export const logOut = () => signOut(auth);

/* ---------- member data ---------- */

export async function getMember(uid = auth.currentUser?.uid) {
  if (!uid) return null;

  const snap = await getDoc(doc(db, "users", uid));

  return snap.exists()
    ? { uid, ...snap.data() }
    : null;
}

export function effectiveTier(member) {
  if (!member) return null;

  const expires = member.tierExpires?.toDate?.();

  if (expires && expires < new Date()) {
    return "free";
  }

  return member.tier || "free";
}

// true only for a plan that was paid for (or set by an admin), not the free promo month
export async function hasPaidPlan(member) {
  if (!hasTier(member, "pro")) return false;
  if (member.promoClaimed !== true) return true;
  const snap = await getDocs(
    query(collection(db, "upgradeRequests"), where("uid", "==", member.uid))
  );
  return snap.docs.some(d => d.data().status === "approved");
}

export const hasTier = (member, needed) =>
  !!member &&
  (RANK[effectiveTier(member)] ?? 0) >= (RANK[needed] ?? 999);

export async function updateMyName(name) {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in.");

  await updateProfile(user, {
    displayName: name
  });

  await setDoc(
    doc(db, "users", user.uid),
    {
      displayName: name,
      email: user.email || ""
    },
    { merge: true }
  );
}

export async function updateMyPhoto(photoURL) {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in.");

  await setDoc(
    doc(db, "users", user.uid),
    {
      photoURL: photoURL || "",
      email: user.email || ""
    },
    { merge: true }
  );
}

/* ---------- upgrade requests ---------- */

export async function requestUpgrade(tier, paymentRef, method) {
  const user = auth.currentUser;

  if (!user) throw new Error("Please log in.");

  if (!["pro", "premium"].includes(tier)) {
    throw new Error("Invalid upgrade plan.");
  }

  return addDoc(collection(db, "upgradeRequests"), {
    uid: user.uid,
    email: user.email || "",
    tier,
    paymentRef: paymentRef || "",
    method: method || "",
    status: "pending",
    createdAt: serverTimestamp()
  });
}

/* ---------- free promotional upgrade ---------- */

export const PROMO_DAYS = 30;

export async function claimPromoPremium(tier = "premium") {
  if (!["pro", "premium"].includes(tier)) {
    throw new Error("Invalid promotion plan.");
  }

  const user = auth.currentUser;

  if (!user) {
    throw new Error("Please log in before activating your plan.");
  }

  try {
    // Repair missing membership documents for older accounts.
    await ensureUserDoc(user);

    const userRef = doc(db, "users", user.uid);

    // Transaction prevents two simultaneous claims on the same account.
    const result = await runTransaction(db, async transaction => {
      const snap = await transaction.get(userRef);

      if (!snap.exists()) {
        throw new Error("Membership record not found.");
      }

      const member = snap.data();

      if (member.promoClaimed === true) {
        return {
          already: true,
          tier: member.tier || "free",
          expires: member.tierExpires?.toDate?.() || null
        };
      }

      const expires = new Date(
        Date.now() + PROMO_DAYS * 24 * 60 * 60 * 1000
      );

      transaction.update(userRef, {
        tier,
        tierExpires: expires,
        promoClaimed: true
      });

      return {
        already: false,
        tier,
        expires
      };
    });

    console.log("TemplateWing promotion result:", result);

    return result;

  } catch (error) {
    console.error("TemplateWing promotion activation failed:", {
      code: error.code || "unknown",
      message: error.message,
      uid: user.uid
    });

    throw error;
  }
}

/* ---------- admin ---------- */

export async function adminListUsers() {
  const snap = await getDocs(
    query(
      collection(db, "users"),
      orderBy("createdAt", "desc"),
      limit(200)
    )
  );

  return snap.docs.map(d => ({
    uid: d.id,
    ...d.data()
  }));
}

export async function adminListRequests() {
  const snap = await getDocs(
    query(
      collection(db, "upgradeRequests"),
      orderBy("createdAt", "desc"),
      limit(100)
    )
  );

  return snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));
}

export async function adminSetTier(uid, tier, days) {
  if (!TIERS[tier]) throw new Error("Invalid membership tier.");

  const data = { tier };

  if (days && tier !== "free") {
    data.tierExpires = new Date(
      Date.now() + days * 24 * 60 * 60 * 1000
    );
  } else {
    data.tierExpires = null;
  }

  await updateDoc(doc(db, "users", uid), data);
}

export const adminResolveRequest = (id, status) =>
  updateDoc(doc(db, "upgradeRequests", id), { status });

/* ---------- notifications ---------- */

export async function getNotifications(max = 20) {
  const snap = await getDocs(
    query(
      collection(db, "notifications"),
      orderBy("createdAt", "desc"),
      limit(max)
    )
  );

  return snap.docs.map(d => ({
    id: d.id,
    ...d.data()
  }));
}

export const adminPostNotification = (
  title,
  body,
  link,
  audience = "all"
) =>
  addDoc(collection(db, "notifications"), {
    title,
    body: body || "",
    link: link || "",
    audience,
    createdAt: serverTimestamp(),
    author: auth.currentUser.uid
  });

export const adminDeleteNotification = id =>
  deleteDoc(doc(db, "notifications", id));

/* ---------- page guards ---------- */

export function requireLogin() {
  return new Promise(resolve => {
    onAuthStateChanged(auth, async user => {
      if (!user) {
        location.href =
          PATHS.login +
          "?next=" +
          encodeURIComponent(location.pathname);

        return;
      }

      let member = null;

      try {
        member = await getMember(user.uid);

        if (!member) {
          member = await ensureUserDoc(user);
        }
      } catch (error) {
        console.error("Member record unavailable:", error);
      }

      resolve(
        member || {
          uid: user.uid,
          email: user.email,
          displayName: user.displayName || "",
          tier: "free",
          role: "member"
        }
      );
    });
  });
}

/* ---------- automatic UI wiring ---------- */

export function wireUI() {
  onAuthStateChanged(auth, async user => {
    try {
      if (user) {
        localStorage.setItem(
          "tw_user",
          JSON.stringify({
            name:
              user.displayName ||
              (user.email || "").split("@")[0]
          })
        );
      } else {
        localStorage.removeItem("tw_user");
        localStorage.removeItem("tw_photo");
        localStorage.removeItem("tw_notes");
      }
    } catch (_) {}

    document
      .querySelectorAll("[data-auth='login'],[data-auth='signup']")
      .forEach(e => e.hidden = !!user);

    document
      .querySelectorAll("[data-auth='account'],[data-auth='logout'],[data-auth='bell']")
      .forEach(e => e.hidden = !user);

    let member = null;

    try {
      member = user ? await getMember(user.uid) : null;
    } catch (error) {
      console.error("Member record unavailable:", error);
    }

    document.querySelectorAll("[data-member]").forEach(e => {
      const key = e.dataset.member;

      e.textContent = !member
        ? ""
        : key === "name"
          ? member.displayName || (member.email || "").split("@")[0]
          : key === "email"
            ? member.email || ""
            : key === "tier"
              ? (TIERS[effectiveTier(member)]?.name || "")
              : "";
    });

    document.querySelectorAll("[data-require-tier]").forEach(e => {
      const ok = hasTier(member, e.dataset.requireTier);

      e.hidden = !ok;

      const msg = e.parentElement.querySelector("[data-locked-msg]");

      if (msg) msg.hidden = ok;
    });

    document
      .querySelectorAll("[data-auth='logout']")
      .forEach(button => {
        button.onclick = async () => {
          await logOut();
          location.href = PATHS.home;
        };
      });

    document.dispatchEvent(
      new CustomEvent("member-ready", {
        detail: { user, member }
      })
    );
  });
}
