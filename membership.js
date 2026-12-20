// membership.js — drop-in membership system (Firebase Auth + Firestore)
// Works with any static HTML template. No build step needed.
import { initializeApp } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword, signInWithEmailAndPassword,
  signInWithPopup, GoogleAuthProvider, sendPasswordResetEmail, sendEmailVerification,
  updateProfile, signOut
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";
import {
  getFirestore, doc, getDoc, setDoc, updateDoc, serverTimestamp, collection, addDoc,
  getDocs, query, orderBy, limit, deleteDoc
} from "https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js";
import { firebaseConfig, TIERS, PATHS } from "./membership-config.js";

const app = initializeApp(firebaseConfig);
export const auth = getAuth(app);
export const db = getFirestore(app);
export { TIERS };

const RANK = Object.fromEntries(Object.keys(TIERS).map((k, i) => [k, i]));

/* ---------- helpers ---------- */
export function friendlyError(e) {
  const m = {
    "auth/email-already-in-use": "That email is already registered. Try logging in.",
    "auth/invalid-email": "Please enter a valid email address.",
    "auth/weak-password": "Password must be at least 6 characters.",
    "auth/invalid-credential": "Wrong email or password.",
    "auth/user-not-found": "No account found with that email.",
    "auth/wrong-password": "Wrong email or password.",
    "auth/too-many-requests": "Too many attempts. Please wait a bit and try again.",
    "auth/popup-closed-by-user": "Google sign-in was cancelled.",
    "auth/network-request-failed": "Network error. Check your connection."
  };
  return m[e.code] || e.message || "Something went wrong.";
}

async function ensureUserDoc(user, extra = {}) {
  const ref = doc(db, "users", user.uid);
  const snap = await getDoc(ref);
  if (!snap.exists()) {
    await setDoc(ref, {
      email: user.email,
      displayName: user.displayName || extra.displayName || "",
      photoURL: user.photoURL || "",
      tier: "free",
      role: "member",
      createdAt: serverTimestamp()
    });
  }
  return (await getDoc(ref)).data();
}

/* ---------- auth actions ---------- */
export async function signUp(name, email, password) {
  const cred = await createUserWithEmailAndPassword(auth, email, password);
  if (name) await updateProfile(cred.user, { displayName: name });
  await ensureUserDoc(cred.user, { displayName: name });
  try { await sendEmailVerification(cred.user); } catch (_) {}
  return cred.user;
}
export async function logIn(email, password) {
  const cred = await signInWithEmailAndPassword(auth, email, password);
  await ensureUserDoc(cred.user);
  return cred.user;
}
export async function googleLogin() {
  const cred = await signInWithPopup(auth, new GoogleAuthProvider());
  await ensureUserDoc(cred.user);
  return cred.user;
}
export const resetPassword = (email) => sendPasswordResetEmail(auth, email);
export const logOut = () => signOut(auth);

/* ---------- member data ---------- */
export async function getMember(uid = auth.currentUser?.uid) {
  if (!uid) return null;
  const s = await getDoc(doc(db, "users", uid));
  return s.exists() ? { uid, ...s.data() } : null;
}
export function effectiveTier(member) {
  if (!member) return null;
  const exp = member.tierExpires?.toDate?.();
  if (exp && exp < new Date()) return "free"; // expired subscription falls back to free
  return member.tier || "free";
}
export const hasTier = (member, needed) =>
  !!member && RANK[effectiveTier(member)] >= RANK[needed];

export async function updateMyName(name) {
  await updateProfile(auth.currentUser, { displayName: name });
  const u = auth.currentUser;
  await setDoc(doc(db, "users", u.uid), { displayName: name, email: u.email }, { merge: true });
}

/* Profile picture: a small resized image kept as a data URL in the member's own record
   (Firebase Auth can't hold one this long). Pass "" to remove it. */
export async function updateMyPhoto(photoURL) {
  const u = auth.currentUser;
  await setDoc(doc(db, "users", u.uid), { photoURL: photoURL || "", email: u.email }, { merge: true });
}

/* Upgrade requests: the member submits a request + payment reference; an admin approves it. */
export async function requestUpgrade(tier, paymentRef, method) {
  await addDoc(collection(db, "upgradeRequests"), {
    uid: auth.currentUser.uid, email: auth.currentUser.email, tier,
    paymentRef: paymentRef || "", method: method || "", status: "pending",
    createdAt: serverTimestamp()
  });
}

/* Launch promo: one free 30-day plan (Pro or Premium, the one they picked) per account. Needs a matching Firestore rule. */
export const PROMO_DAYS = 30;
export async function claimPromoPremium(tier = "premium") {
  if (tier !== "pro" && tier !== "premium") throw new Error("bad-tier");
  const u = auth.currentUser; if (!u) throw new Error("not-signed-in");
  const m = await getMember(u.uid);
  if (m && m.promoClaimed) return { already: true, tier: m.tier, expires: m.tierExpires?.toDate?.() || null };
  const expires = new Date(Date.now() + PROMO_DAYS * 864e5);
  await updateDoc(doc(db, "users", u.uid), { tier, tierExpires: expires, promoClaimed: true });
  return { already: false, tier, expires };
}

/* ---------- admin ---------- */
export async function adminListUsers() {
  const s = await getDocs(query(collection(db, "users"), orderBy("createdAt", "desc"), limit(200)));
  return s.docs.map(d => ({ uid: d.id, ...d.data() }));
}
export async function adminListRequests() {
  const s = await getDocs(query(collection(db, "upgradeRequests"), orderBy("createdAt", "desc"), limit(100)));
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
export async function adminSetTier(uid, tier, days) {
  const data = { tier };
  if (days && tier !== "free") data.tierExpires = new Date(Date.now() + days * 864e5);
  else data.tierExpires = null;
  await updateDoc(doc(db, "users", uid), data);
}
export const adminResolveRequest = (id, status) =>
  updateDoc(doc(db, "upgradeRequests", id), { status });

/* ---------- notifications ----------
   Messages you post from the admin page. Every signed-in member can read them. */
export async function getNotifications(max = 20) {
  const s = await getDocs(query(collection(db, "notifications"), orderBy("createdAt", "desc"), limit(max)));
  return s.docs.map(d => ({ id: d.id, ...d.data() }));
}
/* audience: "all" | "free" | "pro" | "premium" | "paid" (Pro + Premium) */
export const adminPostNotification = (title, body, link, audience = "all") =>
  addDoc(collection(db, "notifications"), {
    title, body: body || "", link: link || "", audience, createdAt: serverTimestamp(), author: auth.currentUser.uid
  });
export const adminDeleteNotification = id => deleteDoc(doc(db, "notifications", id));

/* ---------- page guards ---------- */
export function requireLogin() {
  return new Promise(res => onAuthStateChanged(auth, async u => {
    if (!u) { location.href = PATHS.login + "?next=" + encodeURIComponent(location.pathname); return; }
    // Create the member record if it is missing (older accounts); never hand the page a null.
    let m = null;
    try { m = await getMember(u.uid); if (!m) m = { uid: u.uid, ...(await ensureUserDoc(u)) }; } catch (e) { console.error("Member record unavailable:", e); }
    res(m || { uid: u.uid, email: u.email, displayName: u.displayName || "", tier: "free", role: "member" });
  }));
}

/* ---------- auto UI wiring (works on any template page) ----------
   <a data-auth="login">      shown when logged out
   <a data-auth="account">    shown when logged in
   <button data-auth="logout">
   <span data-member="name|email|tier">
   <div data-require-tier="pro"> locked content (hidden unless member has tier); 
       optional <div data-locked-msg> sibling inside gets shown instead.       */
export function wireUI() {
  onAuthStateChanged(auth, async user => {
    // Update the header straight away from the login itself; the database record follows.
    try { user ? localStorage.setItem("tw_user", JSON.stringify({ name: user.displayName || (user.email || "").split("@")[0] })) : (localStorage.removeItem("tw_user"), localStorage.removeItem("tw_photo"), localStorage.removeItem("tw_notes")); } catch (_) {}
    document.querySelectorAll("[data-auth='login'],[data-auth='signup']").forEach(e => e.hidden = !!user);
    document.querySelectorAll("[data-auth='account'],[data-auth='logout'],[data-auth='bell']").forEach(e => e.hidden = !user);
    if (user) document.querySelectorAll("[data-member='name']").forEach(e => e.textContent = user.displayName || (user.email || "").split("@")[0]);
    let member = null;
    try { member = user ? await getMember(user.uid) : null; } catch (e) { console.error("Member record unavailable:", e); }
    document.querySelectorAll("[data-member]").forEach(e => {
      const k = e.dataset.member;
      e.textContent = !member ? "" :
        k === "name" ? (member.displayName || (member.email || "").split("@")[0]) :
        k === "email" ? member.email :
        k === "tier" ? (TIERS[effectiveTier(member)]?.name || "") : "";
    });
    document.querySelectorAll("[data-require-tier]").forEach(e => {
      const ok = hasTier(member, e.dataset.requireTier);
      e.hidden = !ok;
      const msg = e.parentElement.querySelector("[data-locked-msg]");
      if (msg) msg.hidden = ok;
    });
    document.querySelectorAll("[data-auth='logout']").forEach(b => b.onclick = async () => { await logOut(); location.href = PATHS.home; });
    document.dispatchEvent(new CustomEvent("member-ready", { detail: { user, member } }));
  });
}
