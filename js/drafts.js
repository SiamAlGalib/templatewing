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
  ["Merry Christmas", "Celebrations", () => [
    [P(540, 1000, 760, 880, .6, { r: 380, border: 14 })],
    [E("🎄", 540, 170, 190, .1), T("Merry Christmas", 370, 112, "#ffffff", S, .4, "slide"),
      T("& HAPPY HOLIDAYS", 500, 64, "#f5c451", I, .8),
      T("warm wishes to you and yours", 1600, 54, "#ffffff", G, 1.4), T("Your Name", 1700, 80, "#f5c451", S, 1.7),
      E("🎅", 140, 1420, 150, 1.8, -.15), E("🎁", 940, 1430, 150, 2, .15),
      E("❄️", 120, 180, 100, 2.1), E("❄️", 960, 230, 80, 2.2), E("🔔", 540, 1820, 110, 2.3),
      nlSp(150, 640, 60, 2.4), nlSp(930, 700, 56, 2.6)],
    "#8b1e2d"]],
];

let current = null;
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
