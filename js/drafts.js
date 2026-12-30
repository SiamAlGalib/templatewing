// drafts.js — unpublished layouts for review. The "Drafts" button appears only for admin accounts.
// Uses editor.html globals (nlPh, nlTx, nlSt, nlSp, nlBuild, st, imgs, setMode).
import { auth, getMember } from "./membership.js";
import { onAuthStateChanged } from "https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js";

const S = "'Brush Script MT', cursive", G = "Georgia, serif", A = "Arial, sans-serif",
  I = "Impact, 'Arial Black', sans-serif", M = "'Courier New', monospace";
const T = (t, y, z, c, f, at, an, o) => nlTx(t, y, z, c, f, at, an, o);
const E = (e, x, y, z, at, r) => nlSt(e, x, y, z, r || 0, at);
const P = (x, y, w, h, at, o) => nlPh(x, y, w, h, at, o);

// add new layouts here for review: ["Name", "Category", () => [photos, otherLayers, background]]
const DRAFTS = [
  ["Countdown 2027", "Celebrations", () => [
    [P(540, 850, 760, 940, 4.2, { r: 380, border: 14 })],
    [ // fireworks sit behind the photo; each number leaves the screen at its "end" time
      { ...E("", 540, 960, 120, 3), fw: true, anim: "none" },
      T("3", 720, 520, "#ffffff", I, 0, "pop", { end: 1 }),
      T("2", 720, 520, "#ffd166", I, 1, "pop", { end: 2 }),
      T("1", 720, 520, "#ff6b9a", I, 2, "pop", { end: 3 }),
      T("HELLO 2027", 1500, 150, "#ffd166", I, 5.2, "zoom"),
      T("new year, new chapter", 1680, 60, "#ffffff", G, 5.8)],
    "#0b0e24"], 10], // 10 = video length in seconds
];

let current = null;
function openDraft(i) {
  current = DRAFTS[i];
  setMode("video");
  if (current[3]) dur = current[3];
  const [photos, rest, bg] = current[2]();
  // start clean so pictures from the previous draft do not carry over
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
