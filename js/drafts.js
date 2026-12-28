// drafts.js — unpublished layouts for review. The "Drafts" button appears only for admin accounts.
// Uses editor.html globals (nlPh, nlTx, nlSt, nlSp, nlBuild, st, imgs, setMode).
import { auth, getMember } from "./membership.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const S = "'Brush Script MT', cursive", G = "Georgia, serif", A = "Arial, sans-serif",
  I = "Impact, 'Arial Black', sans-serif", M = "'Courier New', monospace";
const T = (t, y, z, c, f, at, an, o) => nlTx(t, y, z, c, f, at, an, o);
const E = (e, x, y, z, at, r) => nlSt(e, x, y, z, r || 0, at);
const P = (x, y, w, h, at, o) => nlPh(x, y, w, h, at, o);

const DRAFTS = [
  ["New Year Wish", "Celebrations", () => [
    [P(540, 850, 760, 900, .5, { r: 380, border: 14 })],
    [T("Wishing you a", 150, 80, "#ffffff", S, .1, "slide"), T("HAPPY 2027", 290, 150, "#ffd166", I, .4, "zoom"),
      T("Your Name", 1500, 90, "#ffffff", G, 1.2), T("new year, new dreams", 1640, 52, "#c7d2fe", G, 1.5),
      E("🎆", 130, 450, 150, 1.8), E("🎇", 950, 480, 140, 2), E("🥂", 920, 1330, 130, 2.2), nlSp(110, 1350, 70, 2.4)],
    "#14102b"]],
  ["My 2026 Recap", "Memories", () => [
    [P(290, 640, 460, 540, .4, { r: 30, border: 10 }), P(790, 640, 460, 540, .8, { r: 30, border: 10 }),
      P(290, 1220, 460, 540, 1.2, { r: 30, border: 10 }), P(790, 1220, 460, 540, 1.6, { r: 30, border: 10 })],
    [T("2026 RECAP", 150, 150, "#111111", I, .1, "slide"), T("my best moments", 300, 80, "#b45309", S, .4),
      T("thank you for the memories", 1640, 56, "#44403c", G, 2), E("✨", 950, 330, 110, 2.2), E("💛", 540, 1780, 100, 2.4)],
    "#f6efe4"]],
  ["Birthday Countdown", "Celebrations", () => [
    [P(540, 1150, 720, 720, .8, { r: 360, border: 14 })],
    [T("3", 250, 320, "#ffffff", I, .1, "zoom"), T("DAYS TO GO", 490, 100, "#fff3b0", I, .5, "slide"),
      T("until my birthday", 1620, 90, "#ffffff", S, 1.4), E("🎈", 140, 700, 170, 1.6, -.2), E("🎈", 940, 720, 170, 1.8, .2),
      E("🎂", 540, 1800, 130, 2), E("🎉", 920, 200, 140, 2.2)],
    "#7c3aed"]],
  ["Wedding Invitation", "Celebrations", () => [
    [P(540, 900, 720, 900, .4, { r: 360, border: 12 })],
    [T("Together with our families", 140, 56, "#7a5c46", G, .1), T("Aisha & Rahim", 270, 100, "#9d4f5f", S, .5, "slide"),
      T("invite you to our wedding", 1420, 58, "#7a5c46", G, 1.2), T("12 . 02 . 2027", 1540, 80, "#9d4f5f", G, 1.5),
      T("Venue name, Dhaka", 1670, 52, "#7a5c46", G, 1.8),
      E("🌸", 130, 420, 150, 2, -.2), E("🌸", 950, 1330, 150, 2.2, .2), E("🌿", 120, 1350, 140, 2.4), E("🌿", 960, 430, 140, 2.6)],
    "#fbf1ea"]],
  ["Ramadan Mubarak", "Celebrations", () => [
    [P(540, 1120, 700, 860, .6, { r: 350, border: 10 })],
    [E("🌙", 540, 230, 240, .1), T("Ramadan Mubarak", 410, 110, "#f5c451", G, .4, "slide"),
      T("may this month bring you peace", 1650, 52, "#ffffff", G, 1.4), E("🏮", 110, 180, 170, 1.6), E("🏮", 970, 180, 170, 1.8),
      E("🕌", 540, 1810, 130, 2), nlSp(250, 300, 56, 2.2), nlSp(830, 330, 60, 2.4)],
    "#0b3d2e"]],
  ["21 February", "Memories", () => [
    [P(540, 1180, 820, 820, .6, { r: 20, border: 10 })],
    [T("২১শে ফেব্রুয়ারি", 180, 110, "#ffffff", A, .1, "slide"),
      T("অমর একুশে", 340, 130, "#ef4444", A, .5, "zoom"),
      T("শ্রদ্ধা ও ভালোবাসা", 560, 60, "#e5e5e5", A, .9),
      T("International Mother Language Day", 1680, 48, "#ffffff", G, 1.4), E("🌺", 140, 1790, 120, 1.8), E("🌺", 940, 1790, 120, 2)],
    "#111111"]],
  ["New Arrival", "Lifestyle", () => [
    [P(540, 890, 900, 1000, .4, { r: 50, border: 10 })],
    [T("NEW ARRIVAL", 170, 140, "#111111", I, .1, "slide"), T("just dropped in our shop", 310, 52, "#57534e", G, .4),
      T("Product name", 1490, 72, "#111111", G, 1), T("৳ 999", 1600, 110, "#c2410c", I, 1.3, "pop"),
      T("ORDER NOW", 1770, 70, "#ffffff", I, 1.7, "pop", { hl: true }), E("🛍️", 930, 1500, 130, 2)],
    "#f5e6c8"]],
  ["Customer Review", "Lifestyle", () => [
    [P(540, 620, 800, 800, .4, { r: 40, border: 10 })],
    [T("HAPPY CUSTOMER", 120, 90, "#1e293b", I, .1, "slide"), T("⭐⭐⭐⭐⭐", 1100, 90, "#f59e0b", A, .8, "pop"),
      T("\"Great quality and", 1280, 66, "#1e293b", G, 1.1), T("fast delivery!\"", 1370, 66, "#1e293b", G, 1.3),
      T("Customer name", 1540, 56, "#64748b", A, 1.6), T("Your Shop Name", 1740, 80, "#2563eb", S, 1.9)],
    "#e0ecff"]],
  ["Before and After", "Lifestyle", () => [
    [P(540, 540, 920, 680, .4, { r: 40, border: 10 }), P(540, 1360, 920, 680, 1.4, { r: 40, border: 10 })],
    [T("BEFORE", 120, 90, "#ffffff", I, .1, "slide"), T("AFTER", 940, 90, "#4ade80", I, 1.1, "slide"),
      T("see the difference", 1780, 70, "#ffffff", S, 2), E("✨", 950, 940, 120, 2.2)],
    "#1f2937"]],
  ["Travel Diary", "Memories", () => [
    [P(540, 600, 800, 640, .4, { frame: true, rot: -.04 }), P(320, 1370, 440, 480, 1, { frame: true, rot: .06 }),
      P(780, 1420, 440, 480, 1.5, { frame: true, rot: -.05 })],
    [T("Travel Diary", 140, 130, "#0f4c5c", S, .1, "slide"), E("📍", 290, 1000, 90, 1.8),
      T("Cox's Bazar", 1000, 70, "#0f4c5c", G, 1.8), T("collect moments, not things", 1780, 48, "#44676f", M, 2.2),
      E("✈️", 950, 270, 120, 2.4, .2)],
    "#dcefee"]],
];

let current = null;

// ---------- Memory Collage: a video draft inside the editor ----------
// The text layer marked "collage" switches this background on.
let cBg = null, cClips = [];
const isOn = () => st.layers.some(l => l.collage);
const videos = () => [cBg, ...cClips].filter(m => m && m.tagName === "VIDEO");

function cover(m, x, y, w, h) {
  const mw = m.videoWidth || m.naturalWidth, mh = m.videoHeight || m.naturalHeight;
  if (!mw) return;
  const s = Math.max(w / mw, h / mh), sw = w / s, sh = h / s;
  cx.drawImage(m, (mw - sw) / 2, (mh - sh) / 2, sw, sh, x, y, w, h);
}

// Like the reference: a 4:3 picture on black. Tiles pop in around the middle,
// then the whole cloud slowly flies outwards and the middle clears.
function backdrop(time) {
  const t = time % dur, bh = W * .75, top = (H - bh) / 2, n = 22;
  cx.setTransform(1, 0, 0, 1, 0, 0);
  cx.fillStyle = "#000"; cx.fillRect(0, 0, W, H);
  cx.save();
  cx.beginPath(); cx.rect(0, top, W, bh); cx.clip();
  cx.fillStyle = "#4a7f83"; cx.fillRect(0, top, W, bh);
  if (cBg) cover(cBg, 0, top, W, bh);
  const u = Math.max(0, (t - 2) / (dur - 2)), S = 1 + 2.6 * Math.pow(u, 1.3), grow = 1 + .25 * u;
  for (let i = 0; i < n; i++) {
    const age = t - .2 - ((i * 7) % n) * .1;
    if (age < 0) continue;
    const a = i * 2.39996, r = 130 + Math.sqrt((i + .5) / n) * 270;
    const w = (i % 4 === 0 ? 290 : 220) * grow, h = w * (i % 5 === 2 ? 1.05 : .64);
    const x = W / 2 + Math.cos(a) * r * S - w / 2, y = H / 2 + Math.sin(a) * r * .75 * S - h / 2;
    const m = cClips[i % cClips.length];
    if (m) cover(m, x, y, w, h);
    else { cx.fillStyle = `hsl(${i * 47} 30% 40%)`; cx.fillRect(x, y, w, h); }
    if (age < .2) { cx.fillStyle = `rgba(255,255,255,${1 - age / .2})`; cx.fillRect(x, y, w, h); }
  }
  cx.restore();
}

const baseDraw = window.draw;
window.draw = function (...args) {
  if (isOn()) { backdrop(T === null ? performance.now() / 1000 : T); st.bg = "rgba(0,0,0,0)"; }
  return baseDraw.apply(this, args);
};

// keep the preview moving while nothing else is playing or exporting
setInterval(() => {
  if (!isOn() || T !== null || (!cBg && !cClips.length)) return;
  const was = window.fxTick;
  window.fxTick = true; draw(); window.fxTick = was;
}, 40);

// videos cannot be stepped frame by frame, so this draft records in real time
const baseExport = window.smoothExport;
window.smoothExport = async function (o) {
  if (isOn() && videos().length) {
    videos().forEach(v => { v.currentTime = 0; v.play(); });
    return null;
  }
  return baseExport ? baseExport(o) : null;
};

function load(file) {
  return new Promise((ok, no) => {
    const isV = file.type.startsWith("video"), el = document.createElement(isV ? "video" : "img");
    el.onerror = () => no(file.name);
    if (isV) { el.muted = el.loop = el.playsInline = true; el.onloadeddata = () => { el.play(); ok(el); }; }
    else el.onload = () => ok(el);
    el.src = URL.createObjectURL(file);
  });
}
async function pick(files) {
  const r = await Promise.allSettled([...files].map(load));
  if (r.some(a => a.status === "rejected")) toast("Some files could not be opened");
  return r.filter(a => a.status === "fulfilled").map(a => a.value);
}

function openCollage() {
  current = ["Memory Collage 2026", "Memories"];
  setMode("video");
  if (!isOn()) {
    st.layers = st.layers.filter(l => l.music);
    delete st.bgImg; st.bgFrame = false; dur = 10;
    nlBuild([], [T("2026", 960, 130, "#ffffff", A, .1, "fade", { collage: true })], "rgba(0,0,0,0)", "Collage draft opened");
  }
  openSheet('<h3>Memory Collage</h3>' +
    '<label class="fl">Main video or photo<input id="cbg" type="file" accept="video/*,image/*"></label>' +
    '<label class="fl">Small clips and photos (8 to 20)<input id="ccl" type="file" accept="video/*,image/*" multiple></label>' +
    '<button class="wide" id="cok">Done</button>');
  document.getElementById("cbg").onchange = async e => { cBg = (await pick(e.target.files))[0] || cBg; draw(); };
  document.getElementById("ccl").onchange = async e => { cClips = (await pick(e.target.files)).slice(0, 20); draw(); };
  document.getElementById("cok").onclick = () => closeSheet();
}

function openDraft(i) {
  current = DRAFTS[i];
  setMode("video");
  const [photos, rest, bg] = current[2]();
  // start clean so pictures from the previous draft do not carry over
  st.layers = st.layers.filter(l => l.music);
  delete st.bgImg; st.bgFrame = false;
  nlBuild(photos, rest, bg, current[0] + " draft opened");
}

function addButton() {
  if (document.getElementById("draftsBtn")) return;
  const b = document.createElement("button");
  b.id = "draftsBtn";
  b.innerHTML = "<b>&#128221;</b><span>Drafts</span>";
  b.onclick = () => {
    openSheet('<h3>Drafts (only you can see this)</h3>' +
      '<button class="wide" data-collage>Memory Collage 2026</button>' +
      DRAFTS.map((d, i) => `<button class="wide" data-draft="${i}">${d[0]}</button>`).join(""));
    document.querySelector("[data-collage]").onclick = openCollage;
    document.querySelectorAll("[data-draft]").forEach(x => x.onclick = () => openDraft(+x.dataset.draft));
  };
  document.getElementById("rail").appendChild(b);

  // fill in the draft's name and category on "Save template"
  const save = window.openSave;
  window.openSave = () => {
    save();
    if (current) { document.getElementById("sname").value = current[0]; document.getElementById("scat").value = current[1]; }
  };
}

onAuthStateChanged(auth, async user => {
  if (!user) return;
  const member = await getMember(user.uid);
  if (member && member.role === "admin") addButton();
});
