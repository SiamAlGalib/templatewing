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
  ["Birthday Editorial", "Birthday", () => [
    [P(540, 920, 760, 980, .5, {r:32,border:18})],
    [T("A DAY",190,76,"#fff4dc",M,.1,"slide"),T("to celebrate",330,158,"#ffd58c",S,.5,"zoom"),T("YOU MAKE LIFE BRIGHTER",1570,48,"#fff4dc",A,1.5,"fade"),T("HAPPY BIRTHDAY",1690,72,"#ffffff",I,2.1,"pop"),E("🎂",155,480,120,1.8),E("✨",925,600,100,2.3),E("♡",170,1450,100,2.6)],
    "linear-gradient(135deg, #35133f, #a33d65)"], 8],
  ["Coffee Journal", "Lifestyle", () => [
    [P(300,760,390,620,.3,{r:24,frame:true}),P(780,760,390,620,.7,{r:24,frame:true}),P(540,1390,650,430,1.1,{r:28})],
    [T("SUNDAY",170,68,"#56382b",M,.1,"slide"),T("slowdown",300,150,"#8b5c43",S,.5,"zoom"),T("coffee • pages • quiet",1770,52,"#76503c",G,1.7,"fade"),E("☕",890,380,115,2.1),E("✦",150,1250,90,2.4)],
    "#eee0cf"], 8],
  ["Postcard From Somewhere", "Travel", () => [
    [P(540,920,820,1220,.3,{r:22,border:16})],
    [T("GREETINGS",170,70,"#ffffff",M,.1,"slide"),T("from",300,92,"#fff0c7",G,.5,"fade"),T("PARADISE",430,150,"#ffffff",I,.9,"zoom"),T("wish you were here",1630,72,"#ffffff",S,1.7,"slide"),T("24° 48' N  •  90° 24' E",1760,34,"#fff0c7",M,2.2,"fade"),E("✈️",900,570,110,2.5)],
    "#15566a"], 8],
  ["Fashion Lookbook", "Fashion", () => [
    [P(540,990,690,1200,.3,{r:12,border:12}),P(880,460,250,300,1.2,{r:18,frame:true})],
    [T("STYLE",150,100,"#ffffff",I,.1,"zoom"),T("NOTES",265,66,"#e7c9a5",M,.5,"slide"),T("THE EVERYDAY EDIT",1580,58,"#ffffff",A,1.5,"fade"),T("LESS, BUT BETTER.",1690,48,"#e7c9a5",M,2.1,"slide"),E("✦",160,520,95,2.5)],
    "#292727"], 8],
  ["Memory Film Strip", "Memories", () => [
    [P(270,700,340,470,.2,{frame:true,rot:-.06}),P(810,700,340,470,.6,{frame:true,rot:.06}),P(270,1280,340,470,1,{frame:true,rot:.05}),P(810,1280,340,470,1.4,{frame:true,rot:-.05})],
    [T("THE GOOD",160,70,"#664c3e",M,.1,"slide"),T("old days",300,145,"#9b7158",S,.5,"zoom"),T("a little collection of forever",1810,48,"#664c3e",G,1.8,"fade"),E("♡",540,470,100,2.2)],
    "#f3e8d9"], 8],
  ["Weekend Energy", "Lifestyle", () => [
    [P(540,900,780,1000,.3,{r:30,border:14})],
    [T("OFF DUTY",190,112,"#ffffff",I,.1,"pop"),T("ON VIBES",330,95,"#ffe19a",M,.5,"slide"),T("NO ALARMS. NO RUSH.",1550,56,"#ffffff",A,1.5,"fade"),T("just living a little",1665,88,"#ffe19a",S,2,"zoom"),E("☀️",160,510,115,2.4),E("🌼",920,1370,110,2.7)],
    "#315449"], 8],
  ["A Little Announcement", "Announcement", () => [
    [P(540,1040,700,760,.6,{r:34,border:16})],
    [T("SOMETHING",180,70,"#ffffff",M,.1,"slide"),T("GOOD",300,190,"#ffe18a",I,.5,"zoom"),T("IS COMING",480,90,"#ffffff",I,.9,"pop"),T("we can't wait to share it",1590,55,"#ffffff",G,1.7,"fade"),E("🎉",150,650,120,2.2),E("✨",920,650,100,2.5),E("✦",540,1780,80,2.8)],
    "#263c73"], 8],
  ["Made With Heart", "Small Business", () => [
    [P(300,800,400,620,.3,{r:24,frame:true}),P(780,800,400,620,.8,{r:24,frame:true})],
    [T("SMALL BRAND",170,70,"#fff1df",M,.1,"slide"),T("big heart.",320,160,"#f0c39b",S,.6,"zoom"),T("Every order means the world.",1510,58,"#fff1df",G,1.4,"fade"),T("THANK YOU FOR BEING HERE",1660,42,"#f0c39b",A,2,"slide"),E("♡",540,1200,130,2.4)],
    "#503126"], 8],
  ["48 Hour Flash", "Promotion", () => [
    [P(540,1050,650,700,.5,{r:26,border:16})],
    [T("48",170,230,"#ffffff",I,.1,"zoom"),T("HOUR",370,80,"#ffd166",M,.5,"slide"),T("FLASH SALE",480,110,"#ffffff",I,.9,"pop"),T("UP TO 40% OFF",1510,100,"#ffd166",I,1.5,"zoom"),T("DON'T MISS OUT",1680,48,"#ffffff",M,2.1,"slide"),E("⚡",150,650,120,2.4),E("⚡",930,650,120,2.7)],
    "#a5233e"], 8],
  ["Forever Starts Here", "Wedding", () => [
    [P(540,930,760,1050,.4,{r:380,border:18})],
    [T("two hearts",180,132,"#fff8ef",S,.1,"slide"),T("ONE STORY",350,72,"#f2d6b7",M,.6,"fade"),T("forever begins today",1580,72,"#fff8ef",G,1.5,"zoom"),T("SAVE THIS MOMENT",1710,42,"#f2d6b7",A,2.1,"slide"),E("🤍",170,520,100,2.5),E("✧",910,1400,100,2.8)],
    "#73565c"], 8],
  ["Keep Going", "Motivation", () => [
    [],
    [T("DON'T",430,100,"#a9c6ff",M,.1,"slide"),T("STOP",590,220,"#ffffff",I,.5,"zoom"),T("when it gets hard.",820,76,"#dce7ff",G,1.1,"fade"),T("KEEP SHOWING UP.",1120,70,"#8eafff",I,1.7,"pop"),T("YOUR FUTURE SELF IS WATCHING",1570,38,"#c9d8ff",M,2.3,"slide"),E("✦",160,330,95,2.7),E("✦",920,1380,130,3)],
    "linear-gradient(145deg, #101a39, #354c83)"], 8],
  ["Fresh From The Kitchen", "Food", () => [
    [P(540,940,800,960,.4,{r:30,border:16})],
    [T("FRESH",170,120,"#fff2d9",I,.1,"zoom"),T("& delicious",320,140,"#ffc982",S,.5,"slide"),T("TODAY'S LITTLE JOY",1570,55,"#fff2d9",M,1.5,"fade"),T("made to be shared",1680,65,"#ffc982",G,2,"zoom"),E("🍋",150,520,100,2.4),E("🍓",930,520,105,2.7)],
    "#633324"], 8],
  ["Training Log", "Fitness", () => [
    [P(540,960,700,1120,.3,{r:18,border:12}),P(880,480,230,300,1.2,{r:16,frame:true})],
    [T("DAY",150,65,"#d5ffe8",M,.1,"slide"),T("ONE",260,190,"#ffffff",I,.5,"zoom"),T("STRONGER THAN YESTERDAY",1550,52,"#d5ffe8",A,1.5,"fade"),T("REPEAT.",1670,95,"#ffffff",I,2.1,"pop"),E("⚡",160,540,115,2.5)],
    "#153f36"], 8],
  ["Chasing The Light", "Photography", () => [
    [P(300,900,400,760,.2,{r:24,frame:true}),P(780,900,400,760,.8,{r:24,frame:true})],
    [T("GOLDEN",170,95,"#fff0c5",I,.1,"zoom"),T("HOUR",285,110,"#f8c77b",M,.5,"slide"),T("somewhere between day and dream",1640,54,"#fff7e8",G,1.5,"fade"),E("☀️",540,500,135,2),E("✧",150,1390,90,2.4),E("✧",930,1390,90,2.7)],
    "#765039"], 8],
  ["Now Playing", "Music", () => [
    [P(540,900,720,850,.5,{r:36,border:18})],
    [T("PRESS",180,75,"#ffffff",M,.1,"slide"),T("PLAY",320,200,"#f7b6dd",I,.5,"zoom"),T("let the music say it",1550,68,"#ffffff",S,1.4,"fade"),T("VOLUME UP  •  FEEL MORE",1690,42,"#f7b6dd",M,2,"slide"),E("🎧",160,540,120,2.4),E("♫",920,1370,140,2.8)],
    "#38224e"], 8],
  ["Product Story", "Product", () => [
    [P(540,990,560,720,.5,{r:26,border:18}),P(190,1180,220,320,1.2,{r:18,frame:true}),P(890,1180,220,320,1.6,{r:18,frame:true})],
    [T("THE DETAIL",170,70,"#f7f2e9",M,.1,"slide"),T("you'll love",300,145,"#e7c58e",S,.5,"zoom"),T("THOUGHTFULLY MADE",1570,55,"#ffffff",A,1.8,"fade"),T("TAP TO DISCOVER",1700,42,"#e7c58e",M,2.3,"pop")],
    "#263b36"], 8],
  ["Ramadan Nights", "Seasonal", () => [
    [P(540,1100,650,720,.8,{r:350,border:16})],
    [T("A MONTH OF",170,68,"#fff2c8",M,.1,"slide"),T("peace",310,180,"#f5d58a",S,.5,"zoom"),T("RAMADAN KAREEM",520,70,"#ffffff",G,1,"fade"),T("May your home be filled with light",1600,48,"#fff2df",G,1.8,"slide"),E("🌙",540,820,145,2.2),E("✨",160,520,95,2.5),E("✨",920,520,95,2.8)],
    "#132f3a"], 8],
  ["Eid With Love", "Seasonal", () => [
    [P(300,900,390,650,.3,{r:22,frame:true}),P(780,900,390,650,.8,{r:22,frame:true})],
    [T("EID",170,170,"#fff0c4",I,.1,"zoom"),T("MUBARAK",360,85,"#f5d17e",M,.6,"slide"),T("May joy find its way to you",1580,58,"#ffffff",G,1.5,"fade"),T("LOVE • FAMILY • TOGETHERNESS",1710,38,"#fff0c4",A,2.1,"slide"),E("🌙",540,620,130,2.5),E("✨",160,1320,90,2.8),E("✨",920,1320,90,3)],
    "#17473f"], 8],
  ["Summer State Of Mind", "Travel", () => [
    [P(540,950,820,1080,.3,{r:26,border:16})],
    [T("SUN",170,130,"#ffffff",I,.1,"zoom"),T("SEA",300,130,"#fff0bd",I,.5,"slide"),T("REPEAT",430,130,"#ffffff",I,.9,"pop"),T("out of office, into the blue",1600,58,"#ffffff",G,1.7,"fade"),E("🌴",160,560,120,2.2),E("🌊",920,1400,120,2.6)],
    "#17627a"], 8],
  ["The Year In Frames", "Recap", () => [
    [P(270,680,340,460,.2,{frame:true,rot:-.05}),P(810,680,340,460,.6,{frame:true,rot:.05}),P(270,1270,340,460,1,{frame:true,rot:.05}),P(810,1270,340,460,1.4,{frame:true,rot:-.05})],
    [T("365 DAYS",155,78,"#fff1d6",M,.1,"slide"),T("of moments",300,150,"#ffd28a",S,.5,"zoom"),T("some we planned, some surprised us",1780,46,"#fff1d6",G,1.8,"fade"),E("♡",540,470,100,2.2),E("✦",150,1500,90,2.5),E("✦",930,1500,90,2.8)],
    "#29314f"], 8],
  ["Your Next Chapter", "Personal", () => [
    [P(540,930,720,920,.5,{r:30,border:16})],
    [T("THIS IS",180,75,"#ffffff",M,.1,"slide"),T("your sign",330,165,"#f4d49b",S,.5,"zoom"),T("TO BEGIN AGAIN",520,85,"#ffffff",I,1,"pop"),T("new page. new energy. new you.",1580,54,"#ffffff",G,1.7,"fade"),T("START WHERE YOU ARE",1710,42,"#f4d49b",M,2.2,"slide"),E("✦",160,590,100,2.5),E("✦",920,1380,100,2.8)],
    "#30314f"], 8],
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
