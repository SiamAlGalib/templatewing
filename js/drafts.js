// drafts.js — private, unpublished layouts for the admin editor.
// Uses editor.html globals (nlPh, nlTx, nlSt, nlSp, nlBuild, st, imgs, setMode).
import { auth, getMember } from "./membership.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const S = "'Brush Script MT', cursive", G = "Georgia, serif", A = "Arial, sans-serif",
  I = "Impact, 'Arial Black', sans-serif", M = "'Courier New', monospace";
const T = (t, y, z, c, f, at, an, o) => nlTx(t, y, z, c, f, at, an, o);
const E = (e, x, y, z, at, r) => nlSt(e, x, y, z, r || 0, at);
const P = (x, y, w, h, at, o) => nlPh(x, y, w, h, at, o);
const photo = (x, y, w, h, at, o) => P(x, y, w, h, at, { r: 34, border: 12, ...(o || {}) });

// 20 private story concepts. Open one, replace its photo placeholders, then Save template.
const DRAFTS = [
  ["Birthday Glow", "Birthday", () => [
    [photo(540, 900, 720, 900, .5, { frame: true })],
    [T("IT'S YOUR DAY", 190, 88, "#fff2c6", I, .1, "zoom"),
     T("make a wish", 1510, 150, "#ffcf70", S, 1.2, "slide"),
     T("HAPPY BIRTHDAY", 1690, 54, "#ffffff", A, 1.8),
     E("🎂", 160, 330, 130, 1.4), E("✨", 910, 420, 100, 1.8), E("🎈", 900, 1470, 120, 2.2)],
    "#4b174d"], 8],
  ["Coffee & Calm", "Lifestyle", () => [
    [photo(540, 900, 770, 820, .4, { r: 28 })],
    [T("SLOW", 190, 150, "#f5e7d2", I, .1, "slide"),
     T("mornings", 330, 140, "#e9bd8b", S, .5, "zoom"),
     T("coffee first. everything else later.", 1510, 48, "#fff7ec", G, 1.4),
     E("☕", 880, 280, 120, 1.8), E("✦", 170, 1450, 90, 2.1)],
    "#473329"], 8],
  ["Travel Diary", "Travel", () => [
    [photo(540, 900, 820, 1080, .3, { r: 24, border: 16 })],
    [T("THE WORLD", 175, 100, "#ffffff", I, .1, "zoom"),
     T("is waiting", 300, 128, "#ffe2a8", S, .5, "slide"),
     T("NEXT STOP: ANYWHERE", 1590, 54, "#ffffff", M, 1.4),
     E("✈️", 890, 390, 120, 1.8), E("📍", 170, 1480, 100, 2.1)],
    "#123a55"], 8],
  ["New Collection", "Fashion", () => [
    [photo(540, 930, 760, 1100, .4, { r: 18 })],
    [T("THE NEW", 180, 76, "#f7e8d8", M, .1),
     T("EDIT", 300, 210, "#ffffff", I, .5, "zoom"),
     T("A fresh look for a new season", 1610, 48, "#f7e8d8", G, 1.3),
     E("✦", 160, 430, 90, 1.7), E("✦", 920, 1420, 100, 2)],
    "#22201f"], 8],
  ["Little Moments", "Memories", () => [
    [photo(300, 690, 410, 520, .3, { frame: true, rot: -.06 }), photo(790, 700, 410, 520, .7, { frame: true, rot: .06 }),
     photo(540, 1320, 490, 470, 1.1, { frame: true })],
    [T("little moments", 190, 140, "#704b38", S, .1, "slide"),
     T("BIG MEMORIES", 350, 55, "#a57c60", I, .6),
     T("keep the days you want to remember", 1780, 42, "#704b38", G, 1.8),
     E("♡", 140, 1110, 110, 2), E("✿", 930, 1120, 100, 2.2)],
    "#f6eadb"], 8],
  ["Weekend Mood", "Lifestyle", () => [
    [photo(540, 930, 780, 930, .4, { r: 30 })],
    [T("WEEKEND", 190, 118, "#ffffff", I, .1, "zoom"),
     T("mode: ON", 330, 116, "#ffdf9e", S, .5, "slide"),
     T("no plans. good vibes.", 1640, 56, "#ffffff", G, 1.5),
     E("☀️", 900, 430, 120, 1.8)],
    "#24483c"], 8],
  ["Big News", "Announcement", () => [
    [photo(540, 1040, 720, 760, .5, { r: 36, border: 14 })],
    [T("WE HAVE", 190, 82, "#ffffff", A, .1),
     T("NEWS!", 360, 220, "#ffe17d", I, .5, "pop"),
     T("something exciting is coming", 1600, 56, "#ffffff", G, 1.5),
     E("🎉", 160, 560, 120, 1.8), E("✨", 920, 1450, 110, 2.1)],
    "#263b72"], 8],
  ["Small Business Love", "Business", () => [
    [photo(540, 900, 760, 850, .4, { r: 26, border: 12 })],
    [T("MADE WITH", 190, 74, "#fff4e8", M, .1),
     T("love", 350, 190, "#f4c49a", S, .5, "zoom"),
     T("THANK YOU FOR SUPPORTING SMALL", 1550, 46, "#fff4e8", A, 1.4),
     E("♡", 160, 1490, 130, 1.9), E("✦", 910, 430, 100, 2.2)],
    "#4b3027"], 8],
  ["Flash Sale", "Promotion", () => [
    [photo(540, 1050, 680, 680, .5, { r: 28 })],
    [T("FLASH", 190, 150, "#fff4e6", I, .1, "zoom"),
     T("SALE", 365, 230, "#ffd166", I, .4, "pop"),
     T("UP TO 40% OFF", 1510, 100, "#ffffff", A, 1.4),
     T("TODAY ONLY  •  SHOP NOW", 1660, 46, "#ffd166", M, 1.8),
     E("⚡", 150, 500, 120, 2), E("⚡", 920, 1350, 120, 2.2)],
    "#9d2438"], 8],
  ["Wedding Moments", "Wedding", () => [
    [photo(540, 900, 780, 1050, .4, { r: 380, border: 16 })],
    [T("together is", 180, 116, "#fff7ed", S, .1, "slide"),
     T("a beautiful place", 320, 82, "#fff7ed", G, .5),
     T("THE BEGINNING OF FOREVER", 1600, 48, "#f3d6b2", M, 1.5),
     E("🤍", 160, 450, 100, 1.8), E("✨", 910, 1470, 100, 2)],
    "#6d5150"], 8],
  ["Daily Motivation", "Quotes", () => [
    [],
    [T("YOUR ONLY", 520, 76, "#c9d8ff", M, .1),
     T("LIMIT", 720, 210, "#ffffff", I, .5, "zoom"),
     T("is the one you believe in.", 900, 64, "#dce5ff", G, 1.1, "fade"),
     T("KEEP GOING  •  YOU'VE GOT THIS", 1500, 42, "#a9bfff", A, 1.8),
     E("✦", 170, 300, 100, 2), E("✦", 900, 1280, 130, 2.2)],
    "#17264b"], 8],
  ["Food Cravings", "Food", () => [
    [photo(540, 930, 820, 900, .4, { r: 28, border: 14 })],
    [T("GOOD FOOD", 180, 100, "#fff4df", I, .1, "slide"),
     T("good mood", 320, 140, "#ffcf80", S, .5, "zoom"),
     T("WHAT'S COOKING TODAY?", 1630, 54, "#ffffff", M, 1.5),
     E("🍓", 150, 480, 110, 1.8), E("🍋", 920, 480, 100, 2)],
    "#542b22"], 8],
  ["Fitness Check-in", "Fitness", () => [
    [photo(540, 930, 760, 1000, .4, { r: 24 })],
    [T("SHOW UP", 190, 120, "#ffffff", I, .1, "zoom"),
     T("for yourself", 340, 132, "#b9f3d0", S, .5, "slide"),
     T("ONE DAY OR DAY ONE?", 1570, 60, "#ffffff", A, 1.5),
     E("💪", 900, 420, 130, 1.8), E("⚡", 170, 1450, 110, 2.1)],
    "#174b3b"], 8],
  ["Golden Hour", "Photography", () => [
    [photo(540, 950, 820, 1120, .3, { r: 380, border: 14 })],
    [T("GOLDEN", 180, 110, "#fff1c4", I, .1, "zoom"),
     T("hour", 320, 160, "#ffd58c", S, .5, "slide"),
     T("chasing the last light", 1650, 58, "#fff7e8", G, 1.5),
     E("☀️", 890, 420, 120, 1.9)],
    "#69412f"], 8],
  ["Music On", "Music", () => [
    [photo(540, 900, 730, 850, .4, { r: 28 })],
    [T("FEEL THE", 190, 86, "#ffffff", M, .1),
     T("MUSIC", 360, 200, "#f4a7d4", I, .5, "zoom"),
     T("a song for every mood", 1550, 58, "#ffffff", G, 1.5),
     E("🎧", 160, 480, 120, 1.8), E("♫", 900, 1450, 130, 2.1)],
    "#39234e"], 8],
  ["Product Spotlight", "Product", () => [
    [photo(540, 980, 680, 760, .5, { r: 34, border: 16 })],
    [T("MEET YOUR", 190, 72, "#f8f4ed", M, .1),
     T("new favorite", 330, 138, "#e9c78d", S, .5, "slide"),
     T("DESIGNED FOR EVERYDAY", 1540, 50, "#ffffff", A, 1.4),
     T("DISCOVER MORE  →", 1680, 46, "#e9c78d", M, 1.8)],
    "#253a36"], 8],
  ["Ramadan Kareem", "Seasonal", () => [
    [photo(540, 1050, 700, 700, .5, { r: 350, border: 12 })],
    [T("RAMADAN", 200, 100, "#fff1c2", G, .1, "slide"),
     T("Kareem", 370, 180, "#f4d17e", S, .5, "zoom"),
     T("May this month bring peace & blessings", 1600, 48, "#fff5df", G, 1.5),
     E("🌙", 540, 650, 150, 1.9), E("✨", 160, 500, 90, 2.1), E("✨", 920, 500, 90, 2.3)],
    "#142e35"], 8],
  ["Eid Celebration", "Seasonal", () => [
    [photo(540, 1000, 700, 780, .4, { r: 350, border: 14 })],
    [T("EID", 180, 160, "#fff2c2", I, .1, "zoom"),
     T("Mubarak", 370, 160, "#f5d17e", S, .5, "slide"),
     T("WISHING YOU JOY & PEACE", 1600, 52, "#ffffff", A, 1.5),
     E("🌙", 180, 480, 120, 1.8), E("✨", 900, 470, 100, 2), E("🕌", 540, 680, 130, 2.2)],
    "#17483f"], 8],
  ["Summer Escape", "Travel", () => [
    [photo(540, 940, 820, 1080, .3, { r: 26 })],
    [T("OUT OF", 180, 92, "#ffffff", M, .1),
     T("office", 330, 200, "#ffe19b", S, .5, "zoom"),
     T("SALTY AIR • SUNNY HAIR", 1590, 52, "#ffffff", A, 1.5),
     E("🌴", 160, 450, 120, 1.8), E("🌊", 900, 1450, 120, 2.1)],
    "#176078"], 8],
  ["Year in Review", "Recap", () => [
    [photo(300, 680, 390, 490, .3, { frame: true, rot: -.05 }),
     photo(780, 680, 390, 490, .7, { frame: true, rot: .05 }),
     photo(300, 1280, 390, 490, 1.1, { frame: true, rot: .05 }),
     photo(780, 1280, 390, 490, 1.5, { frame: true, rot: -.05 })],
    [T("A YEAR OF", 180, 78, "#fff1d6", M, .1),
     T("moments", 330, 150, "#ffd28a", S, .5, "slide"),
     T("THANKFUL FOR EVERY CHAPTER", 1830, 42, "#fff1d6", A, 1.9),
     E("✨", 160, 440, 90, 2.1), E("♡", 920, 1120, 110, 2.3)],
    "#29314f"], 8],
];

let current = null;
function openDraft(i) {
  current = DRAFTS[i];
  setMode("video");
  if (current[3]) dur = current[3];
  const [photos, rest, bg] = current[2]();
  // Start clean so pictures from the previous draft do not carry over.
  st.layers = st.layers.filter(l => l.music);
  delete st.bgImg; st.bgFrame = false;
  nlBuild(photos, rest, bg, current[0] + " draft opened");
}

function addButton() {
  if (!DRAFTS.length || document.getElementById("draftsBtn")) return;
  const b = document.createElement("button");
  b.id = "draftsBtn";
  b.innerHTML = "<b>&#128221;</b><span>Drafts</span>";
  b.onclick = () => {
    openSheet('<h3>Drafts (only you can see this)</h3>' +
      DRAFTS.map((d, i) => `<button class="wide" data-draft="${i}">${d[0]}</button>`).join(""));
    document.querySelectorAll("[data-draft]").forEach(x => x.onclick = () => openDraft(+x.dataset.draft));
  };
  document.getElementById("rail").appendChild(b);

  // Fill in the draft's name and category on "Save template".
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
