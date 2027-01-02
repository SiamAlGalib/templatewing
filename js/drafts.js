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
  ["Coffee Journal", "Lifestyle", () => {
    const BR = "'TW Brush', cursive", H = "'TW Hand', cursive", C = "'TW Clean', cursive";
    const W1 = "#ffffff", TAN = "#f2c785";
    const tx = (t, x, y, z, c, f, rot, at, an) => T(t, y, z, c, f, at, an, { x, rot });
    const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, ...(o || {}) });
    return [
      // one full-screen photo: replace it with your own background
      [P(540,960,1080,1920,0,{r:0,anim:"fade",fill:"#75665a",veil:true})],
      [tx("Good",528,244,182,W1,BR,-.13,.3,"slide"),tx("Coffee",535,442,214,TAN,BR,-.13,.7,"zoom"),
       tx("Better Mood",764,526,44,W1,C,-.09,1.2,"fade"),
       tx("Take",888,1092,98,W1,H,-.14,1.8,"slide"),tx("a break",902,1170,94,W1,H,-.14,2,"slide"),
       tx("Good Vibes Only",540,1836,36,W1,C,0,2.6,"fade"),
       art("cup",826,256,170,1,{lw:6}),art("rays",275,272,80,1.1,{lw:10}),art("rays2",176,818,84,1.5,{lw:10}),
       art("swoosh",766,578,232,1.5,{color:TAN,lw:8,rot:-.24,ratio:.2}),
       art("swoosh",908,1236,196,2.2,{color:TAN,lw:8,rot:-.24,ratio:.2}),
       art("heart",938,1306,76,2.4,{lw:5}),art("pill",540,1836,934,2.6,{lw:3,ratio:.08})],
      "#3b2f28"];
  }, 8],
  ["Time To Travel", "Travel", () => {
    const BR = "'TW Brush', cursive", H = "'TW Hand', cursive", C = "'TW Clean', cursive";
    const W1 = "#ffffff", GOLD = "#ffd23f", NAVY = "#3a2f5c", PAPER = "#f6f1ee", PURPLE = "#6f2da8";
    const tx = (t, x, y, z, c, f, rot, at, an) => T(t, y, z, c, f, at, an, { x, rot });
    const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, anim: "fade", ...(o || {}) });
    const Q = Math.PI / 2;
    return [
      [P(540,960,1080,1920,0,{r:0,anim:"fade",fill:"#61759c",veil:true})],
      [...[[87,82,0],[996,82,Q],[996,1837,2*Q],[87,1837,-Q]].map(([x,y,rot]) => art("corner",x,y,100,.2,{rot,lw:8})),
       art("stamp",847,181,244,.5,{lw:5}), art("waves",1018,172,112,.7,{lw:5}),
       art("tag",218,835,326,1,{color:PAPER,ratio:.26,rot:-.05}), art("pin",104,841,46,1.1,{color:PURPLE}),
       tx("NEW YORK",248,830,36,NAVY,"Arial, sans-serif",-.05,1.2,"fade"),
       art("rays3",142,1058,100,1.6,{color:GOLD,lw:11}),
       tx("Time To",505,978,123,W1,H,-.13,1.5,"slide"),
       tx("Travel",545,1142,278,W1,BR,-.13,1.8,"zoom"),
       art("sweep",548,1274,420,2.3,{color:GOLD,lw:13,ratio:.22,rot:.04}),
       art("route",396,1353,640,2.6,{lw:4,ratio:.3}), art("plane",760,1401,96,2.9,{rot:.95,color:W1}),
       art("tag",358,1560,516,3,{color:PAPER,ratio:.175,rot:-.025}), art("pin",147,1564,46,3.1,{color:PURPLE}),
       tx("PARIS, THE CITY OF LOVE",390,1558,32,NAVY,"Arial, sans-serif",-.025,3.2,"fade"),
       art("swoosh",370,1630,265,3.4,{lw:5,rot:-.08,ratio:.15}),
       tx("Explore",852,1668,78,W1,H,-.15,3.6,"slide"), tx("The World",869,1742,74,W1,H,-.15,3.7,"slide"),
       art("swoosh",849,1812,150,3.9,{lw:5,rot:-.18,ratio:.2}), art("heart",964,1791,46,4,{lw:5})],
      "#3d5178"];
  }, 8],
  ["Fashion Lookbook", "Fashion", () => {
    const BR = "'TW Brush', cursive", H = "'TW Hand', cursive", C = "'TW Clean', cursive";
    const W1 = "#ffffff", GOLD = "#ffc814";
    const tx = (t, x, y, z, c, f, rot, at, an) => T(t, y, z, c, f, at, an, { x, rot });
    const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, anim: "fade", ...(o || {}) });
    const Q = Math.PI / 2;
    const frame = (kind, x1, y1, x2, y2, size, lw, at) => [[x1,y1,0],[x2,y1,Q],[x2,y2,2*Q],[x1,y2,-Q]]
      .map(([x, y, rot]) => art(kind, x, y, size, at, { rot, lw }));
    return [
      // the small thumbnail copies the main photo until it gets its own
      [P(540,960,1080,1920,0,{r:0,anim:"fade",fill:"#77716b",veil:true,role:"mid"}),
       P(154,1767,114,112,1.6,{r:14,border:3,anim:"fade",fill:"#a59d95",role:"left"})],
      [...frame("corner",110,104,974,1807,124,6,.2), ...frame("focus",325,749,757,1076,60,4,.6),
       art("flash",126,101,56,.4,{color:W1}), art("gear",968,101,60,.4,{lw:5}),
       art("zoompill",538,91,108,.4,{lw:3,ratio:.52}), tx("1×",538,93,32,W1,C,0,.4,"fade"),
       tx("Fashion",545,282,226,W1,BR,-.12,.8,"zoom"),
       art("sweep",577,399,623,1.3,{color:GOLD,lw:13,ratio:.22}),
       tx("L o o k b o o k",752,408,62,W1,C,-.07,1.5,"slide"),
       tx("Style",916,582,64,W1,H,-.14,2,"fade"), tx("Your Way",922,645,64,W1,H,-.14,2.1,"fade"),
       art("swoosh",955,678,134,2.3,{lw:4,rot:-.07,ratio:.2}), art("curve",914,775,110,2.5,{lw:6,ratio:1.4}),
       art("dot",539,1600,22,2.7,{color:GOLD}),
       tx("SLO-MO",169,1642,32,W1,C,0,2.7,"fade"), tx("VIDEO",365,1642,32,W1,C,0,2.7,"fade"),
       tx("PHOTO",539,1642,32,GOLD,C,0,2.7,"fade"), tx("PORTRAIT",746,1642,32,W1,C,0,2.7,"fade"),
       tx("PANO",919,1642,32,W1,C,0,2.7,"fade"),
       art("shutter",539,1774,166,2.9,{lw:6}), art("swap",925,1778,116,2.9,{lw:4})],
      "#2b2825"];
  }, 8],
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
  ["Fresh From The Kitchen", "Food", () => {
    const BR = "'TW Brush', cursive", H = "'TW Hand', cursive", C = "'TW Clean', cursive";
    const W1 = "#fbf7ee", GOLD = "#ffc21c", INK = "#221d19", CREAM = "#efe6d2";
    const tx = (t, x, y, z, c, f, rot, at, an) => T(t, y, z, c, f, at, an, { x, rot });
    const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, ...(o || {}) });
    const line = (x, y, w, at, rot) => art("swoosh", x, y, w, at, { color: GOLD, lw: 9, rot, ratio: .2 });
    const shot = (x, y, w, h, rot, at) => P(x, y, w, h, at, { r: 0, border: 15, mat: CREAM, rot, fill: "#6d625a" });
    return [
      [shot(255,518,462,656,-.147,.2), shot(752,1061,538,548,.155,.6), shot(304,1500,532,662,-.172,1)],
      [art("lamp",143,62,300,0),art("leaf",568,112,80,.4,{rot:.9}),art("basil",1040,70,250,.4),
       art("hat",757,121,140,.9,{color:GOLD,lw:8}),art("rays2",858,140,60,1,{color:GOLD,lw:6,rot:.9}),
       tx("Fresh",760,262,194,W1,BR,-.1,1.1,"zoom"),tx("from the",838,376,80,W1,H,-.1,1.4,"slide"),
       tx("Kitchen",813,508,154,GOLD,BR,-.1,1.7,"zoom"),line(872,586,270,2,-.16),
       tx("G O O D  F O O D  •  G O O D  M O O D",815,662,24,W1,C,-.01,2.2,"fade"),
       art("arrow",962,815,80,2.4,{lw:5,ratio:2}),art("rays",146,302,62,1.2,{lw:7,rot:.35}),
       art("basil",40,995,190,1.3),art("note",268,1012,336,1.8,{color:CREAM,ratio:.62}),
       tx("Cooked",238,978,55,INK,H,-.08,2,"fade"),tx("with Passion",248,1038,52,INK,H,-.08,2.1,"fade"),
       art("heartfill",388,1001,44,2.3,{color:INK}),line(272,1074,175,2.4,-.17),
       art("mill",1062,1385,140,.5,{ratio:2.1}),
       art("cloche",757,1450,132,2.5,{lw:5,rot:-.08}),art("rays2",962,1478,66,2.6,{color:GOLD,lw:7,rot:.35}),
       tx("Simply",820,1545,100,W1,H,-.09,2.8,"slide"),tx("Delicious",884,1620,88,W1,H,-.09,3,"slide"),
       line(884,1672,230,3.2,-.18),
       art("label",862,1778,352,3.4,{color:GOLD,rot:-.07,ratio:.3}),
       tx("Bon Appétit",832,1781,62,INK,H,-.07,3.5,"pop"),art("heart",996,1766,38,3.6,{color:INK,lw:5}),
       art("tomato",70,1850,250,.3),art("peppers",462,1888,220,.6,{ratio:.25}),art("basil",1040,1885,200,.5)],
      "chalk"];
  }, 8],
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


  ["Graduation Day", "Milestone", () => [
    [P(540,900,900,1120,.4,{r:0,border:20})],
    [T("THE NEXT",150,62,"#17324d",M,.1,"slide"),T("CHAPTER",275,160,"#c08b38",I,.5,"zoom"),T("starts now.",470,112,"#17324d",S,.9,"fade"),T("CLASS OF 2026",1580,64,"#17324d",M,1.6,"pop"),T("I DID IT.",1700,88,"#c08b38",I,2.2,"slide"),E("🎓",170,600,130,2.5)],
    "#f3ead8"], 8],
  ["New Job, New Chapter", "Career", () => [
    [P(540,1000,570,800,.3,{r:8,border:10}),P(540,460,760,330,1.1,{r:8,frame:true})],
    [T("SIGNED.",155,145,"#f4f0e8",I,.1,"zoom"),T("SEALED.",315,70,"#d6b77a",M,.5,"slide"),T("HI, NEW BEGINNING",1510,55,"#f4f0e8",A,1.5,"fade"),T("first day energy",1660,92,"#d6b77a",S,2.1,"pop"),E("✦",150,500,100,2.5)],
    "#202b36"], 8],
  ["Live From The Crowd", "Concert", () => [
    [P(540,930,980,1220,.2,{r:0,border:0})],
    [T("TONIGHT",145,90,"#fff4d7",I,.1,"zoom"),T("WAS LOUD.",275,110,"#ff5b75",I,.5,"pop"),T("SINGING EVERY WORD",1550,58,"#fff4d7",M,1.5,"slide"),T("still feel the bass",1690,80,"#ff9cac",S,2.1,"fade"),E("🎤",160,550,125,2.5),E("✦",920,500,90,2.8)],
    "linear-gradient(155deg, #171329, #52213f)"], 8],
  ["Meet My New Best Friend", "Pets", () => [
    [P(540,900,760,900,.3,{r:380,border:22})],
    [T("A LITTLE",155,70,"#624936",M,.1,"slide"),T("more love",280,165,"#bd795d",S,.5,"zoom"),T("JUST MOVED IN",1510,64,"#624936",I,1.5,"pop"),T("our newest family member",1670,48,"#87644c",G,2.1,"fade"),E("🐾",160,520,125,2.4),E("♡",920,1380,100,2.7)],
    "#f4e6d4"], 8],
  ["Currently Reading", "Books", () => [
    [P(540,1000,670,960,.4,{r:12,border:16})],
    [T("ON MY",170,64,"#e8dfc9",M,.1,"slide"),T("NIGHTSTAND",290,108,"#e8dfc9",I,.5,"zoom"),T("a story worth staying up for",1500,58,"#d5b88d",G,1.5,"fade"),T("BOOK NOTES  /  01",1680,42,"#e8dfc9",M,2.1,"slide"),E("📖",160,560,115,2.5)],
    "#29382f"], 8],
  ["Community Fundraiser", "Community", () => [
    [P(270,900,420,610,.3,{r:18,frame:true}),P(810,900,420,610,.9,{r:18,frame:true})],
    [T("TOGETHER",155,92,"#fff7e9",I,.1,"zoom"),T("we can help.",300,120,"#ffd18b",S,.5,"slide"),T("SMALL ACTS. REAL CHANGE.",1550,54,"#fff7e9",M,1.5,"fade"),T("Join the cause today",1680,64,"#ffd18b",G,2.1,"pop"),E("🤝",540,520,120,2.5)],
    "#28504a"], 8],
  ["You're Invited", "Event", () => [
    [P(540,1110,740,720,.6,{r:370,border:14})],
    [T("PLEASE",160,70,"#f6e9d2",M,.1,"slide"),T("JOIN US",290,160,"#e8bd79",S,.5,"zoom"),T("FOR AN EVENING",520,54,"#f6e9d2",A,1,"fade"),T("DATE  •  TIME  •  PLACE",1540,42,"#e8bd79",M,1.7,"slide"),T("YOU'RE ON THE LIST",1680,48,"#f6e9d2",I,2.2,"pop"),E("✉️",160,600,105,2.5)],
    "#493a56"], 8],
  ["Today's Menu", "Restaurant", () => [
    [P(540,930,900,700,.4,{r:0,border:8})],
    [T("THE",145,60,"#f4ead6",M,.1,"fade"),T("SPECIAL",250,145,"#e3b76c",G,.5,"zoom"),T("TODAY",420,75,"#f4ead6",I,.9,"slide"),T("FRESHLY PREPARED",1510,52,"#e3b76c",M,1.5,"fade"),T("Come hungry.",1650,82,"#f4ead6",S,2.1,"pop"),E("🍽️",160,550,115,2.5)],
    "#3d2924"], 8],
  ["Behind The Scenes", "Creator", () => {
    const B = "'TW Sans Bold', sans-serif", S = "'TW Sans', sans-serif", I = "'TW Elegant', serif";
    const W1 = "#ffffff";
    const tx = (t, x, y, z, f, at, an) => T(t, y, z, W1, f, at, an, { x });
    return [
      // one full-screen photo from your own shoot
      [P(540,960,1080,1920,0,{r:0,anim:"fade",fill:"#2f5f52"})],
      [tx("Project 2025",535,800,26,S,.4,"fade"),
       { ...tx("Béhin",505,944,136,B,.8,"slide"), track: -5 }, tx("d",710,948,180,I,1,"fade"),
       tx("the",316,1054,152,I,1.3,"fade"), { ...tx("scenes",612,1050,126,B,1.5,"slide"), track: -5 },
       tx("Product By TemplateWing",535,1162,26,S,2,"fade")],
      "#183029"];
  }, 8],
  ["Before / After Reveal", "Transformation", () => [
    [P(270,990,500,1040,.3,{r:0,border:12}),P(810,990,500,1040,.8,{r:0,border:12})],
    [T("BEFORE",155,78,"#f7eee5",I,.1,"slide"),T("→",540,150,"#f1bd65",I,.6,"pop"),T("AFTER",925,78,"#f7eee5",I,1,"zoom"),T("the difference is in the details",1740,48,"#f7eee5",G,2,"fade"),E("✦",540,450,95,2.5)],
    "#283b46"], 8],
  ["A Little Thank You Giveaway", "Giveaway", () => [
    [P(540,990,640,760,.4,{r:28,border:20})],
    [T("GIFT",160,160,"#fff7ed",I,.1,"zoom"),T("TIME!",340,120,"#ffd36d",I,.5,"pop"),T("because you make this community",1500,52,"#fff7ed",G,1.5,"fade"),T("ENTER • SHARE • SMILE",1660,50,"#ffd36d",M,2.1,"slide"),E("🎁",160,590,130,2.4),E("✨",920,570,100,2.7)],
    "linear-gradient(135deg, #4b235b, #a63e69)"], 8],
  ["Your Turn To Choose", "Engagement", () => [
    [P(270,850,420,570,.3,{r:24,frame:true}),P(810,850,420,570,.8,{r:24,frame:true})],
    [T("HELP ME",155,76,"#253c50",M,.1,"slide"),T("decide!",285,150,"#d47c58",S,.5,"zoom"),T("A  OR  B?",550,105,"#253c50",I,1,"pop"),T("vote in the comments",1590,60,"#253c50",G,1.7,"fade"),E("👇",540,1770,100,2.3)],
    "#e9e3d6"], 8],
  ["A Question For You", "Conversation", () => [
    [],
    [T("LET'S",300,85,"#e8f4f0",M,.1,"slide"),T("TALK.",440,220,"#ffffff",I,.5,"zoom"),T("What's one thing you wish",850,70,"#a9d6c9",G,1.1,"fade"),T("you knew five years ago?",970,72,"#a9d6c9",G,1.5,"slide"),T("DROP YOUR ANSWER ↓",1440,55,"#ffffff",M,2.1,"pop"),E("💬",540,1650,135,2.5)],
    "linear-gradient(150deg, #123b42, #276b65)"], 8],
  ["Keys To Our New Place", "New Home", () => [
    [P(540,960,880,1040,.4,{r:18,border:18})],
    [T("NEW",155,105,"#fff8ed",I,.1,"zoom"),T("ADDRESS.",285,105,"#e9c18a",I,.5,"slide"),T("same people, new walls",1510,60,"#fff8ed",S,1.5,"fade"),T("HOME SWEET HOME",1680,52,"#e9c18a",M,2.1,"pop"),E("🔑",160,550,115,2.5),E("🏡",920,1370,110,2.8)],
    "#465346"], 8],
  ["Our Tiny Big News", "Family", () => [
    [P(540,1040,580,760,.5,{r:300,border:20})],
    [T("A NEW",160,76,"#fff3e9",M,.1,"slide"),T("little love",300,175,"#e7b2a6",S,.5,"zoom"),T("JOINING OUR STORY",1530,58,"#fff3e9",A,1.5,"fade"),T("coming soon",1680,90,"#e7b2a6",S,2.1,"pop"),E("🧸",160,560,115,2.5),E("♡",920,1370,100,2.8)],
    "#6a4a55"], 8],
  ["Weekend Route Map", "Local Adventure", () => [
    [P(540,850,820,600,.3,{r:10,border:12}),P(300,1430,360,420,.9,{r:8,frame:true}),P(780,1430,360,420,1.3,{r:8,frame:true})],
    [T("THE PLAN",155,72,"#233d50",M,.1,"slide"),T("WANDER.",280,125,"#d16c4d",I,.5,"zoom"),T("STOP 01  /  COFFEE",1510,44,"#233d50",M,1.5,"fade"),T("STOP 02  /  VIEWPOINT",1600,44,"#233d50",M,1.9,"slide"),T("NO RUSH, JUST ROAM",1740,42,"#d16c4d",I,2.3,"pop"),E("📍",160,520,110,2.6)],
    "#e9e1ce"], 8],
  ["New Work, Just Finished", "Art", () => [
    [P(540,950,900,1100,.4,{r:0,border:18})],
    [T("FRESH",155,75,"#f7f2e9",M,.1,"slide"),T("OFF THE CANVAS",280,105,"#e6a77e",I,.5,"zoom"),T("a piece of me, made visible",1510,60,"#f7f2e9",G,1.5,"fade"),T("AVAILABLE NOW",1680,52,"#e6a77e",M,2.1,"pop"),E("🎨",160,540,115,2.5)],
    "#292d38"], 8],
  ["A Day Of Giving Back", "Volunteering", () => [
    [P(270,940,420,620,.3,{r:24,frame:true}),P(810,940,420,620,.9,{r:24,frame:true})],
    [T("SHOW UP",155,95,"#fff7e8",I,.1,"zoom"),T("for someone.",290,112,"#f1c78d",S,.5,"slide"),T("TIME IS A GIFT",1510,58,"#fff7e8",M,1.5,"fade"),T("LEND A HAND",1670,70,"#f1c78d",I,2.1,"pop"),E("💛",540,520,120,2.5)],
    "#3b5142"], 8],
  ["First Rain Of The Season", "Weather", () => [
    [P(540,950,800,1040,.4,{r:26,border:14})],
    [T("RAIN",155,145,"#e8f2fa",I,.1,"zoom"),T("CHECK.",325,85,"#9cc5df",M,.5,"slide"),T("windows open, worries out",1510,64,"#e8f2fa",G,1.5,"fade"),T("a softer kind of day",1680,80,"#9cc5df",S,2.1,"pop"),E("🌧️",160,550,120,2.5),E("☔",920,1370,110,2.8)],
    "#35495a"], 8],
  ["Small Win Of The Day", "Personal Update", () => [
    [P(540,1000,500,620,.4,{r:22,border:16})],
    [T("TODAY I",170,70,"#27384a",M,.1,"slide"),T("DID THE THING.",300,115,"#e27c59",I,.5,"zoom"),T("it may look small to you",1500,55,"#27384a",G,1.5,"fade"),T("but it means a lot to me.",1640,60,"#27384a",G,2,"slide"),E("🌱",160,570,110,2.4),E("✦",920,1300,95,2.7)],
    "#eee6d9"], 8],
  ["Launch Day Is Here", "Product Launch", () => [
    [P(540,1020,720,900,.4,{r:20,border:18})],
    [T("IT'S",155,78,"#f9f4ea",M,.1,"slide"),T("LIVE!",290,205,"#b9e5d0",I,.5,"zoom"),T("MADE IT OUT OF THE LAB",1510,50,"#f9f4ea",M,1.5,"fade"),T("come take a look",1660,82,"#b9e5d0",S,2.1,"pop"),E("🚀",160,560,125,2.5),E("✦",920,1360,100,2.8)],
    "#193b36"], 8],


  ["Garden In Progress", "Gardening", () => [
    [P(540,980,820,1020,.4,{r:28,border:16}),P(190,1430,250,330,1.1,{r:18,frame:true})],
    [T("GROW",155,130,"#f6f3df",I,.1,"zoom"),T("SOMETHING GOOD",310,58,"#c7e5a2",M,.5,"slide"),T("one leaf at a time",1510,72,"#f6f3df",S,1.5,"fade"),T("ROOTED IN PATIENCE",1680,42,"#c7e5a2",M,2.1,"pop"),E("🌱",920,520,115,2.5)],
    "#294b3a"], 8],
  ["Game Night Loading", "Gaming", () => [
    [P(540,940,860,940,.3,{r:22,border:18})],
    [T("PLAYER",155,82,"#f3f1ff",M,.1,"slide"),T("TWO",290,190,"#a99bff",I,.5,"zoom"),T("READY?",510,90,"#f3f1ff",I,.9,"pop"),T("ONE MORE ROUND",1510,54,"#a99bff",M,1.6,"fade"),T("GAME ON",1680,90,"#f3f1ff",I,2.2,"slide"),E("🎮",160,560,125,2.5)],
    "linear-gradient(145deg, #17152f, #40316e)"], 8],
  ["Match Day Ritual", "Sports", () => [
    [P(540,960,900,1120,.3,{r:8,border:12})],
    [T("IT'S",155,90,"#ffffff",M,.1,"slide"),T("MATCH DAY",285,160,"#f4d35e",I,.5,"zoom"),T("90 MINUTES. ALL HEART.",1510,52,"#ffffff",M,1.5,"fade"),T("LET'S GO!",1680,100,"#f4d35e",I,2.1,"pop"),E("🏆",160,550,120,2.5)],
    "#183b35"], 8],
  ["Under A Million Stars", "Astronomy", () => [
    [P(540,980,860,1080,.4,{r:18,border:14})],
    [T("LOOK UP",155,100,"#e8e9ff",I,.1,"zoom"),T("AND WONDER",300,70,"#b8c4ff",M,.5,"slide"),T("a little closer to infinity",1510,62,"#e8e9ff",G,1.5,"fade"),T("TONIGHT'S SKY",1680,48,"#b8c4ff",M,2.1,"pop"),E("🌌",160,550,125,2.5),E("✦",920,1370,100,2.8)],
    "#101a3b"], 8],
  ["Made By Hand", "DIY Craft", () => [
    [P(270,900,420,620,.3,{r:18,frame:true}),P(810,900,420,620,.9,{r:18,frame:true})],
    [T("CUT",155,110,"#fff2df",I,.1,"zoom"),T(". FOLD. CREATE.",285,65,"#f2bd8d",M,.5,"slide"),T("a little patience, a lot of joy",1510,60,"#fff2df",G,1.5,"fade"),T("HANDMADE HAPPINESS",1680,46,"#f2bd8d",M,2.1,"pop"),E("✂️",160,550,115,2.5)],
    "#594238"], 8],
  ["Desk Setup Tour", "Technology", () => [
    [P(540,980,900,920,.3,{r:16,border:16}),P(850,490,300,300,1.1,{r:16,frame:true})],
    [T("MY",155,80,"#e9f5ff",M,.1,"slide"),T("COMMAND CENTER",285,100,"#7ed4e8",I,.5,"zoom"),T("where ideas get done",1510,60,"#e9f5ff",G,1.5,"fade"),T("SETUP TOUR  /  01",1680,44,"#7ed4e8",M,2.1,"pop"),E("💻",160,550,115,2.5)],
    "#1c303d"], 8],
  ["Money Reset Monday", "Personal Finance", () => [
    [P(540,1010,660,780,.4,{r:24,border:18})],
    [T("A FRESH",155,75,"#f5f1e7",M,.1,"slide"),T("START",290,175,"#a8d5bd",I,.5,"zoom"),T("plan it. track it. breathe.",1510,62,"#f5f1e7",G,1.5,"fade"),T("SMALL STEPS ADD UP",1680,46,"#a8d5bd",M,2.1,"pop"),E("🪙",160,550,115,2.5)],
    "#263e37"], 8],
  ["Study Mode Activated", "Study", () => [
    [P(540,980,760,930,.4,{r:12,border:14}),P(190,1430,250,300,1.1,{r:12,frame:true})],
    [T("FOCUS",155,110,"#f5f0df",I,.1,"zoom"),T("ON.",300,150,"#e9bd72",I,.5,"pop"),T("one page at a time",1510,62,"#f5f0df",G,1.5,"fade"),T("DEEP WORK SESSION",1680,44,"#e9bd72",M,2.1,"slide"),E("📚",920,550,120,2.5)],
    "#34485b"], 8],
  ["One More Word", "Language Learning", () => [
    [P(540,980,650,850,.4,{r:22,border:16})],
    [T("DAY",155,90,"#fff6e8",M,.1,"slide"),T("STREAK",285,170,"#f2c17b",I,.5,"zoom"),T("new words, new worlds",1510,62,"#fff6e8",G,1.5,"fade"),T("PRACTICE MAKES PROGRESS",1680,42,"#f2c17b",M,2.1,"pop"),E("🌍",160,550,120,2.5)],
    "#3b3b65"], 8],
  ["My Evening Ritual", "Skincare", () => [
    [P(540,970,760,940,.4,{r:30,border:18}),P(880,470,220,270,1.1,{r:20,frame:true})],
    [T("SLOW",155,90,"#fff5ec",M,.1,"slide"),T("DOWN",290,155,"#e7b4a5",S,.5,"zoom"),T("a moment just for me",1510,62,"#fff5ec",G,1.5,"fade"),T("CLEANSE • CARE • REST",1680,42,"#e7b4a5",M,2.1,"pop"),E("🫧",160,550,120,2.5)],
    "#67505a"], 8],
  ["Dance Floor Diaries", "Dance", () => [
    [P(540,970,850,1120,.3,{r:8,border:12})],
    [T("FEEL",155,110,"#fff4e9",I,.1,"zoom"),T("THE BEAT",300,95,"#ff9cbb",I,.5,"slide"),T("no perfect steps, just movement",1510,58,"#fff4e9",G,1.5,"fade"),T("MOVE LIKE YOU",1680,52,"#ff9cbb",M,2.1,"pop"),E("💃",160,550,125,2.5)],
    "#48263e"], 8],
  ["Curtain Call Tonight", "Theatre", () => [
    [P(540,970,880,1080,.4,{r:12,border:14})],
    [T("LIGHTS",155,100,"#fff0d1",M,.1,"slide"),T(". CAMERA. MAGIC.",290,70,"#d7a75d",I,.5,"zoom"),T("a night beyond the ordinary",1510,62,"#fff0d1",G,1.5,"fade"),T("TAKE YOUR SEAT",1680,48,"#d7a75d",M,2.1,"pop"),E("🎭",160,550,125,2.5)],
    "#3e2430"], 8],
  ["Weekend Car Meet", "Automotive", () => [
    [P(540,980,920,980,.3,{r:10,border:12})],
    [T("BUILT",155,100,"#f2f0e9",I,.1,"zoom"),T("NOT BOUGHT?",290,78,"#ef9b65",M,.5,"slide"),T("details tell the story",1510,62,"#f2f0e9",G,1.5,"fade"),T("PARKED WITH PRIDE",1680,46,"#ef9b65",M,2.1,"pop"),E("🏁",160,550,120,2.5)],
    "#30343b"], 8],
  ["Room Refresh Reveal", "Interior Design", () => [
    [P(540,960,920,1080,.3,{r:12,border:14}),P(190,1450,250,300,1.1,{r:12,frame:true})],
    [T("A SPACE",155,80,"#f7f0e4",M,.1,"slide"),T("TO EXHALE",290,145,"#c7a887",I,.5,"zoom"),T("small changes, softer corners",1510,58,"#f7f0e4",G,1.5,"fade"),T("ROOM RESET  /  01",1680,44,"#c7a887",M,2.1,"pop"),E("🪴",920,550,115,2.5)],
    "#4b5148"], 8],
  ["A World Beneath The Water", "Aquarium", () => [
    [P(540,970,880,1100,.4,{r:26,border:16})],
    [T("BLUE",155,120,"#e5fbff",I,.1,"zoom"),T("PLANET",300,90,"#83d8e7",M,.5,"slide"),T("quiet life in another world",1510,62,"#e5fbff",G,1.5,"fade"),T("LOOK CLOSER",1680,48,"#83d8e7",M,2.1,"pop"),E("🐠",160,550,125,2.5),E("🫧",920,1370,105,2.8)],
    "#12485a"], 8],
  ["Trail Above The Clouds", "Hiking", () => [
    [P(540,970,900,1120,.3,{r:18,border:14})],
    [T("EARN",155,100,"#fff8e9",M,.1,"slide"),T("THE VIEW",290,150,"#f1c77c",I,.5,"zoom"),T("one step, then another",1510,62,"#fff8e9",G,1.5,"fade"),T("SUMMIT STATE OF MIND",1680,44,"#f1c77c",M,2.1,"pop"),E("🥾",160,550,120,2.5)],
    "#425b4e"], 8],
  ["Campfire After Dark", "Camping", () => [
    [P(540,970,860,1000,.4,{r:26,border:16})],
    [T("NO SIGNAL",155,92,"#fff0d4",M,.1,"slide"),T(". ALL STORIES.",290,100,"#f0b66c",I,.5,"zoom"),T("the best nights glow softly",1510,62,"#fff0d4",G,1.5,"fade"),T("CAMP MODE",1680,50,"#f0b66c",M,2.1,"pop"),E("🔥",160,550,125,2.5),E("🌲",920,1370,115,2.8)],
    "#3c302b"], 8],
  ["Thrifted And Loved", "Thrift Shopping", () => [
    [P(270,920,420,620,.3,{r:18,frame:true}),P(810,920,420,620,.9,{r:18,frame:true})],
    [T("FOUND",155,100,"#f8f0df",I,.1,"zoom"),T("MY NEXT FAVE",290,75,"#d5b17b",M,.5,"slide"),T("pre-loved, re-loved",1510,62,"#f8f0df",S,1.5,"fade"),T("GOOD FINDS ONLY",1680,44,"#d5b17b",M,2.1,"pop"),E("🛍️",160,550,120,2.5)],
    "#57483b"], 8],
  ["Tabletop Champions", "Board Games", () => [
    [P(540,980,900,940,.3,{r:18,border:14})],
    [T("ROLL",155,110,"#fff3dd",I,.1,"zoom"),T("THE DICE",290,100,"#e6b96f",I,.5,"slide"),T("friendly rivalry starts here",1510,62,"#fff3dd",G,1.5,"fade"),T("YOUR MOVE",1680,52,"#e6b96f",M,2.1,"pop"),E("🎲",160,550,120,2.5)],
    "#46344e"], 8],
  ["Mic Check, New Episode", "Podcast", () => [
    [P(540,980,760,920,.4,{r:26,border:18}),P(880,480,240,270,1.1,{r:18,frame:true})],
    [T("NEW",155,110,"#f4f0e8",M,.1,"slide"),T("EPISODE",290,145,"#e6a66e",I,.5,"zoom"),T("press play and join the conversation",1510,58,"#f4f0e8",G,1.5,"fade"),T("NOW STREAMING",1680,48,"#e6a66e",M,2.1,"pop"),E("🎙️",160,550,120,2.5)],
    "#2d3546"], 8],

];

// 100 additional, unpublished concepts: new subjects and distinct layout presets.
const FRESH_CONCEPTS = [["Birdwatching Field Notes","Birdwatching","WHO'S THAT IN THE TREES?","A quiet morning, a rare little visitor.","🐦","#263f35","#e5c77c","#f7f0df"],["Pottery Studio Day","Pottery","FROM CLAY TO CHARACTER","A little patience on the wheel.","🏺","#744b3b","#e9b88a","#fff1df"],["The Art Of Calligraphy","Calligraphy","LET THE LETTERS FLOW","Ink, rhythm and a steady hand.","🖋️","#24334a","#d9b77b","#f8f1e5"],["Paper Fold Magic","Origami","ONE SHEET. MANY POSSIBILITIES.","Turning simple paper into wonder.","🦢","#344b65","#f1c7a4","#f4f5ef"],["Sewing Room Stories","Sewing","MADE STITCH BY STITCH","Little details make the whole piece.","🧵","#6b3d50","#e7b6a0","#fff0e8"],["A Cozy Knit In Progress","Knitting","LOOP BY LOOP","A slow craft for a softer day.","🧶","#4d536c","#e7b9a7","#fff1e9"],["Woodshop Weekend","Woodworking","MEASURE. CUT. MAKE.","Sawdust today, something lasting tomorrow.","🪵","#594431","#d9a96e","#f6eddf"],["Candle Pouring Session","Candle Making","A LITTLE LIGHT, MADE BY ME","Warm wax, careful hands, calm evenings.","🕯️","#4a3c52","#e8c58e","#fff2df"],["Soap Lab Experiments","Soap Making","CLEAN MADE CREATIVE","A fresh batch with a handmade touch.","🧼","#365a5c","#b6ddd2","#f4fbf5"],["A Scent Of My Own","Perfume Making","NOTES THAT FEEL LIKE YOU","Building a fragrance, one layer at a time.","🌸","#513b55","#e7b6c8","#fff0f4"],["Flowers In A Vase","Floral Design","ARRANGED WITH INTENTION","Finding the balance in every stem.","💐","#5a3d4d","#e8b8b0","#fff1e9"],["Bee Kind, Save Bees","Beekeeping","TINY WINGS. BIG PURPOSE.","Protecting the pollinators we depend on.","🐝","#4b4028","#f0c85e","#fff6dc"],["A Lower-Waste Day","Sustainable Living","LESS WASTE, MORE CARE","Small swaps can become lasting habits.","♻️","#315548","#b8d7a2","#f3f4e8"],["Repair Before Replace","Repair Culture","GIVE IT ANOTHER LIFE","Fixing what still has a story to tell.","🛠️","#3c4b51","#e4a66d","#f4eee4"],["Upcycled Treasure","Upcycling","OLD THINGS, NEW PURPOSE","A second life with a fresh point of view.","🪡","#594a3b","#c6b17b","#f6efdf"],["Ocean Cleanup Crew","Ocean Conservation","KEEP THE BLUE BEAUTIFUL","A cleaner shoreline starts with us.","🌊","#164a60","#83d2df","#effaff"],["Coral Reef Awareness","Coral Conservation","REEFS ARE FULL OF LIFE","Protect the color beneath the waves.","🪸","#174e59","#f1a18d","#f3fbfa"],["Wildlife Rescue Update","Wildlife Rescue","CARE MAKES A DIFFERENCE","Helping wild neighbors get a second chance.","🦊","#4b4537","#d5b47a","#f8f0df"],["Animal Shelter Open Day","Animal Shelter","MEET YOUR FUTURE SIDEKICK","A home can change two lives.","🐕","#6a4938","#e4b78e","#fff1e4"],["A Day At The Planetarium","Planetarium","A UNIVERSE ABOVE US","A little perspective from the stars.","🪐","#20294d","#a8b9ed","#f1f2ff"],["Fossil Find Of The Day","Paleontology","A WINDOW INTO ANCIENT LIFE","Millions of years in the making.","🦴","#57483a","#d6b37b","#f7edda"],["Dinosaur Discovery","Dinosaurs","THE GIANTS THAT WALKED HERE","Learning from a world long gone.","🦕","#35534b","#a9cf9d","#f2f5df"],["Rock Collection Reveal","Geology","EARTH'S LITTLE MASTERPIECES","Every stone has a story beneath the surface.","💎","#4b3e62","#c5a9df","#f6effb"],["Volcano Watch","Volcano Science","THE POWER BENEATH OUR FEET","A closer look at Earth's restless side.","🌋","#4b2c2b","#ed8b65","#fff0df"],["Cloud Spotting Club","Cloud Appreciation","TODAY'S CLOUD SHAPES","Look up. The sky is never the same.","☁️","#42627a","#d4e6f2","#f7fbff"],["Northern Lights Watch","Aurora Watching","THE SKY PUT ON A SHOW","A night painted in moving color.","🌌","#193b4b","#7bd4c1","#edf9f7"],["A Tiny Science Experiment","Science Experiment","WHAT HAPPENS IF...?","Curiosity is where discovery begins.","🧪","#264c59","#8ed5d0","#f1fbf8"],["Science Fair Project","Science Fair","IDEA TO EXPERIMENT","Sharing the question behind the result.","🔬","#3b4262","#e2c16f","#f7f3e8"],["Robotics Build Log","Robotics","BUILD. TEST. IMPROVE.","A machine made one clever step at a time.","🤖","#243b4c","#7ed0d2","#eef8fa"],["My First 3D Print","3D Printing","FROM SCREEN TO OBJECT","A digital idea takes physical shape.","🧩","#4a4564","#b9a7e8","#f5f1ff"],["Coding Challenge Complete","Coding","BUGS MET THEIR MATCH","One more problem solved with patience.","⌨️","#172d35","#72d6b2","#effaf4"],["Cyber Safety Reminder","Cybersecurity","PAUSE BEFORE YOU CLICK","Protect your data with smart habits.","🔐","#26384f","#8cb7e8","#f1f6ff"],["Data Story Of The Week","Data Science","NUMBERS TELL STORIES","Finding the pattern behind the facts.","📊","#33435b","#e4b66e","#f8f3e8"],["My First App Prototype","App Development","AN IDEA YOU CAN TAP","Sketching the next useful little thing.","📱","#3b3c5d","#a8b4f0","#f2f3ff"],["Hackathon Team Reveal","Hackathon","MAKING IT IN A DAY","Big ideas, short deadlines, great people.","💡","#3c2d58","#f0bd6e","#fff3e2"],["Open Source Contributor","Open Source","BUILT IN THE OPEN","A small contribution joins a bigger effort.","🌐","#244b48","#8bd0b4","#effaf5"],["Architecture Sketchbook","Architecture","LINES BECOME PLACES","Exploring form, space and light.","📐","#4a4b50","#d4b995","#f7f1e8"],["Bridge Design Study","Civil Engineering","CONNECTING TWO SIDES","A closer look at structure and strength.","🌉","#354b60","#e5b77a","#f4f5f1"],["Aviation Museum Visit","Aviation","BUILT TO TAKE FLIGHT","Stories of invention above the clouds.","✈️","#34516a","#d5b879","#f5f3e9"],["Pilot Training Milestone","Pilot Training","CLEAR FOR THE NEXT STEP","Learning the skies one lesson at a time.","🛩️","#24445b","#8fc5d9","#eff8fb"],["Model Train Layout","Model Railways","A WORLD IN MINIATURE","Tiny stations, big imagination.","🚂","#55413c","#d9ae7b","#f6eddf"],["Remote Control Flight Day","RC Aviation","READY FOR TAKEOFF","A perfect day to test the controls.","🛸","#344b61","#f0c17a","#f7f4ea"],["Drone Photography View","Drone Photography","A DIFFERENT POINT OF VIEW","Finding patterns from above.","🚁","#28475a","#9acbd2","#eff8f9"],["Sailing Log","Sailing","WIND IN THE SAILS","Reading the water and trusting the breeze.","⛵","#17465a","#e7c77e","#f1f7f5"],["Kayak River Route","Kayaking","PADDLE INTO THE QUIET","A new bend around every corner.","🛶","#24515b","#8dd2c8","#eff9f5"],["Scuba Diving Log","Scuba Diving","BELOW THE SURFACE","A whole other world waits underneath.","🤿","#124a68","#70cbe0","#eafaff"],["Surf Forecast Day","Surfing","WAIT FOR THE RIGHT WAVE","Patience, timing, then pure flow.","🏄","#174d69","#f4c27b","#f3fbff"],["Skatepark Session","Skateboarding","LAND IT YOUR WAY","Practice makes the next try possible.","🛹","#34364a","#f08c70","#f7f0e9"],["Bouldering Problem Solved","Bouldering","FIND YOUR NEXT HOLD","One route, many ways to rise.","🧗","#4b3e37","#d7a46f","#f7eee2"],["Fishing At First Light","Fishing","THE QUIET BEFORE THE BITE","Early water, patient hands.","🎣","#314b4a","#d7c17b","#f4f3e5"],["Horse Riding Lesson","Equestrian","LEARNING THE RHYTHM","Trust grows with every ride.","🐎","#554034","#d8aa78","#f8eee1"],["A Day At The Dog Park","Dog Park","BEST DAY, FOUR PAWS","New friends and open space.","🐾","#4d5a42","#e2bd83","#f6f1e5"],["Chess Puzzle Streak","Chess","THINK THREE MOVES AHEAD","A quiet battle of ideas.","♟️","#31313a","#d4b47a","#f4eee3"],["Magic Trick Practice","Magic","NOW YOU SEE IT","Practice makes the impossible feel easy.","🎩","#342a4b","#d9b6ed","#f8f0ff"],["Juggling Practice","Juggling","KEEP IT IN THE AIR","Coordination, timing and another try.","🤹","#4d3450","#f0a8a0","#fff0ee"],["Escape Room Team","Escape Room","CAN YOU SOLVE THE CLUES?","One room, one clock, one team.","🗝️","#303b4b","#e7b86e","#f8f1e5"],["Trivia Night Scoreboard","Trivia","DID YOU KNOW THAT?","A little knowledge, a lot of fun.","❓","#44335a","#e8c56e","#faf3e3"],["Improv Workshop","Improv","YES, AND...","Make room for the unexpected.","🎭","#573344","#f2ad83","#fff0e8"],["Stand-Up Open Mic","Stand-Up Comedy","TESTING NEW MATERIAL","A mic, a moment and a brave first laugh.","🎙️","#34313a","#e6b66f","#f8f0e2"],["Poetry Open Mic","Poetry","WORDS OUT LOUD","A few lines can fill a whole room.","📝","#443b54","#d6b6df","#f8f0fa"],["Short Story First Draft","Creative Writing","ONCE UPON THIS PAGE","A new world starts with one sentence.","✍️","#4a3b35","#d8ae82","#f7eee5"],["Zine Making Session","Zine Making","PRINT YOUR OWN LITTLE WORLD","Cut, paste, fold and share.","📎","#4a3c56","#e5b17f","#fff2e4"],["Comic Strip In Progress","Comic Art","PANEL BY PANEL","A little story with big expression.","💬","#3c3b57","#e9c36f","#f9f4e6"],["Stop Motion Test","Stop Motion","ONE FRAME AT A TIME","Tiny movements make movie magic.","🎞️","#33364a","#e7a77e","#f8f0e8"],["Film Camera Roll","Analog Film","WAITING FOR THE DEVELOPED","A little mystery in every frame.","📷","#4c3c32","#d4ae7a","#f6ecdd"],["Darkroom Print Reveal","Darkroom Photography","LIGHT LEAVES AN IMAGE","Watching a photograph appear.","🖤","#272a32","#c5b4a0","#f2eee7"],["Museum Object Of The Day","Museum Studies","LOOK CLOSER AT HISTORY","One object, countless human stories.","🏛️","#4a4035","#d5b47c","#f7f0e2"],["Ancient History Timeline","Ancient History","THEN, NOW, AND WHAT REMAINS","Connecting the dots across centuries.","🏺","#554239","#d8b27b","#f7eee0"],["Local Heritage Spotlight","Cultural Heritage","KEEP THE STORY ALIVE","Celebrating the places and practices we inherit.","🪔","#573b32","#e3b67d","#fff0df"],["Sign Language Learning","Sign Language","WORDS BEYOND SOUND","Learning to communicate in a new way.","🤟","#304c55","#9bd1c7","#f1faf7"],["Language Exchange Meetup","Language Exchange","SAY HELLO IN A NEW WAY","Different words, shared understanding.","🗣️","#4a4262","#e5bb84","#f8f2e8"],["Public Speaking Practice","Public Speaking","FIND YOUR VOICE","Confidence grows one speech at a time.","🎤","#243e5b","#e8b86d","#f7f2e7"],["Debate Club Match","Debate","MAKE YOUR CASE","Listen closely. Think clearly. Respond well.","⚖️","#3b3b4c","#d9b88a","#f6f0e7"],["Model United Nations","Model UN","DIPLOMACY IN ACTION","Research, negotiate and find common ground.","🌍","#24465c","#a7c9d7","#f2f8f8"],["Community Garden Harvest","Community Gardening","GROWN TOGETHER","A shared patch, a shared reward.","🥕","#3e573c","#e9bf7d","#f6f2e3"],["Neighborhood Cleanup Map","Neighborhood Cleanup","OUR BLOCK, OUR CARE","A cleaner street starts with a few hands.","🧹","#3a514c","#c9d49b","#f5f5e8"],["Blood Donation Awareness","Blood Donation","GIVE A LITTLE. HELP A LOT.","Learn how donation supports local care.","🩸","#682f3b","#e7a4a6","#fff0ef"],["First Aid Skills Workshop","First Aid","KNOW WHAT TO DO","Preparedness can make a difference.","🩹","#34534f","#e7c17b","#f5f7ed"],["Emergency Preparedness Kit","Preparedness","READY BEFORE YOU NEED IT","A simple checklist for peace of mind.","🎒","#3e4d5b","#e1b77a","#f7f1e5"],["Mental Wellness Check-In","Wellness Check-In","TAKE A MOMENT TO CHECK IN","Rest, reach out and be kind to yourself.","💜","#4b4264","#c6b8e6","#f7f3fc"],["Meditation Minute","Meditation","A PAUSE IN THE DAY","Breathe in. Let the noise settle.","🧘","#3c5a55","#b9d6c6","#f2f7ef"],["Yoga Flow Notes","Yoga","MOVE WITH YOUR BREATH","A gentle sequence for a mindful reset.","🪷","#59435d","#e5b7c9","#fbf0f6"],["Breathwork Practice","Breathwork","INHALE SPACE. EXHALE TENSION.","A few mindful breaths, one moment at a time.","🌬️","#35556b","#b5d6e5","#f1f8fb"],["Sleep Ritual Reset","Sleep Hygiene","MAKE ROOM FOR REST","A calmer evening starts with small choices.","🌙","#303b5a","#aab9df","#f1f3fc"],["Screen-Free Sunday","Digital Detox","LOG OFF TO TUNE IN","More presence, fewer pings.","📵","#465444","#d6c48a","#f7f3e6"],["Mindful Morning Pages","Morning Pages","LET THE THOUGHTS LAND","A blank page, no pressure to be perfect.","📓","#5a493f","#d8b68b","#f7efe4"],["Gratitude Jar Update","Gratitude Practice","LITTLE THINGS, KEPT CLOSE","Collecting moments worth remembering.","🫙","#4e5841","#e8c88d","#f8f4e6"],["A Day Without Plastic","Plastic-Free Living","CHOOSE REUSABLE","One thoughtful choice at a time.","🥤","#2d5551","#a7d6bd","#f1faf3"],["Solar Energy Explained","Renewable Energy","POWER FROM THE SUN","A brighter idea for a cleaner future.","☀️","#4c4a36","#f0c96c","#fff7df"],["Home Energy Audit","Energy Saving","FIND THE ENERGY LEAKS","Simple ways to use power thoughtfully.","💡","#344b50","#e4c278","#f6f5e8"],["Rainwater Harvesting","Water Conservation","SAVE THE RAIN","Every drop deserves a second thought.","💧","#31536a","#9bd4e8","#f0f9fd"],["Composting Diary","Composting","FROM SCRAPS TO SOIL","Let nature do its quiet work.","🍂","#514634","#c7b77a","#f6f0df"],["Native Plant Spotlight","Native Plants","ROOTED RIGHT HERE","Make space for local biodiversity.","🌾","#3c5846","#c5d59a","#f4f5e7"],["Pollinator Balcony","Pollinator Garden","A SMALL SPACE FOR WINGS","Welcoming bees and butterflies home.","🦋","#4a4b3e","#e6bd80","#f8f3e4"],["Seed Saving Journal","Seed Saving","SAVE TODAY'S SEEDS","A little promise for the next growing season.","🌻","#5a4a32","#e5c16d","#fff6df"],["Night Sky Sketchbook","Astrophotography Sketching","DRAW WHAT THE DARK REVEALS","A study of shapes, shadows and distant light.","✏️","#202a45","#b6c2e7","#f1f3ff"],["Meteor Shower Watch","Meteor Watching","MAKE A WISH, THEN LOOK UP","A night to remember above the rooftops.","☄️","#202844","#e7b9d7","#f8f0fb"],["Telescope First Look","Telescope Hobby","BRING THE DISTANT CLOSER","A first look through a new lens.","🔭","#26344d","#9eb9df","#f1f5fc"],["Geocache Found","Geocaching","COORDINATES LED US HERE","A hidden surprise at the end of the trail.","📍","#3e554c","#e6c27b","#f6f4e7"],["Orienteering Challenge","Orienteering","MAP. COMPASS. MOVE.","Finding the route without the usual shortcuts.","🧭","#4a4936","#d5b47c","#f7f1e4"]];

function buildFreshConcept(d, i) {
  const [name, category, headline, subline, emoji, bg, accent, ink] = d;
  const preset = i % 20;
  const photoLayouts = [
    [[P(540,980,820,1040,.35,{r:28,border:16})]],
    [[P(270,850,400,620,.25,{r:18,frame:true}),P(810,850,400,620,.8,{r:18,frame:true})]],
    [[P(540,1050,660,760,.45,{r:8,border:12}),P(880,500,250,300,1.1,{r:14,frame:true})]],
    [[P(270,720,340,480,.2,{frame:true,rot:-.04}),P(810,720,340,480,.55,{frame:true,rot:.04}),P(540,1370,700,430,1.05,{r:16})]],
    [[P(540,960,900,1160,.3,{r:360,border:16})]],
    [[P(540,900,760,760,.25,{r:22,border:16}),P(270,1450,340,300,.9,{r:14,frame:true}),P(810,1450,340,300,1.3,{r:14,frame:true})]],
    [[P(270,980,430,950,.25,{r:12,border:12}),P(810,980,430,950,.8,{r:12,border:12})]],
    [[P(540,980,700,1120,.4,{r:20,border:18})]],
    [[P(270,800,400,600,.2,{r:26,frame:true}),P(810,800,400,600,.7,{r:26,frame:true})]],
    [[P(540,1000,900,900,.35,{r:0,border:14})]],
    [[]],
    [[P(540,900,700,1000,.35,{r:28,border:18}),P(540,1450,900,300,1.1,{r:14})]],
    [[P(270,920,380,700,.2,{r:18,frame:true}),P(810,920,380,700,.75,{r:18,frame:true})]],
    [[P(540,1020,820,920,.3,{r:24,border:16})]],
    [[P(540,940,780,1120,.3,{r:10,border:12})]],
    [[P(270,850,420,620,.2,{r:12,border:12}),P(810,850,420,620,.65,{r:12,border:12}),P(540,1470,760,350,1.1,{r:14})]],
    [[P(540,950,620,840,.35,{r:300,border:18})]],
    [[P(270,960,420,820,.25,{r:20,frame:true}),P(810,960,420,820,.8,{r:20,frame:true})]],
    [[P(540,980,900,1020,.35,{r:30,border:20})]],
    [[P(540,930,720,880,.3,{r:0,border:0})]]
  ];
  const photos = photoLayouts[preset][0];
  const layers = [
    [T(headline,150,Math.min(112,headline.length>25?64:88),ink,preset%3===0?I:(preset%3===1?M:G),.1,["slide","zoom","pop","fade"][preset%4]),
     T(subline,1660,Math.min(66,subline.length>34?42:56),accent,preset%2?G:S,1.35,["fade","slide","zoom","pop"][(preset+1)%4]),
     T(category.toUpperCase(),1780,34,ink,M,2.0,"slide"),
     E(emoji, preset%2?870:170, preset%3===0?500:1320, preset%4===0?145:110,2.35)]
  ];
  const decorations = [
    E("✦",150,530,70,2.55), E("✧",930,520,82,2.7), E("◌",900,1500,85,2.85),
    E("✳",170,1450,82,2.95), E("〰",850,350,100,3.05)
  ];
  layers[0].push(...decorations.slice(0,preset%5));
  const backgrounds = [
    `linear-gradient(145deg, ${bg}, ${accent})`, bg, `radial-gradient(circle at 80% 15%, ${accent}, ${bg} 62%)`,
    `linear-gradient(25deg, ${bg} 0%, ${ink} 100%)`
  ];
  return [photos, layers[0], backgrounds[preset%4]];
}

DRAFTS.push(["Meme Check-In", "Funny & Memes", () => {
  const F = "'TW Fun', cursive", H = "'TW Hand', cursive";
  const W1 = "#ffffff", GOLD = "#ffd43b", INK = "#221d1c", PAPER = "#f4f0ec";
  const tx = (t, x, y, z, c, f, rot, at, an) => T(t, y, z, c, f, at, an, { x, rot });
  const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, anim: "fade", ...(o || {}) });
  const mood = ([emoji, label, x, y, w, rot, ex, ey, lx, ly], i) => {
    const at = 2 + i * .25;
    return [art("tag", x, y, w, at, { color: PAPER, ratio: 96 / w, rad: .34, rot, anim: "slide" }),
      { ...E(emoji, ex, ey, 60, at + .1), anim: "slide" }, tx(label, lx, ly, 57, INK, H, rot, at + .1, "slide")];
  };
  return [
    // the cat comes with the layout; visitors can swap in their own picture
    [P(540,960,1080,1920,0,{r:0,anim:"none",src:"assets/drafts/meme-cat.jpg",keep:true,fill:"#6b625c"})],
    [art("crown",482,112,142,.2,{color:GOLD,lw:9}),
     art("rays3",155,276,100,.6,{color:GOLD,lw:10}), art("rays3",884,224,100,.6,{color:GOLD,lw:10,rot:1.5}),
     tx("Meme",513,278,196,W1,F,-.08,.4,"zoom"), tx("Check-In",537,436,214,GOLD,F,-.08,.7,"zoom"),
     art("sweep",609,519,440,1.1,{color:GOLD,lw:11,ratio:.22,rot:.05}),
     tx("How are you today?",572,604,88,W1,H,-.11,1.4,"fade"),
     art("swoosh",651,649,200,1.6,{lw:5,rot:-.1,ratio:.15}),
     tx("?!",128,722,100,W1,F,-.12,1.8,"pop"), art("curl",709,1062,36,2.6,{lw:5,ratio:3}),
     ...[["😎","Cool",889,861,246,-.035,826,861,927,861],
         ["😁","Happy",901,987,264,-.035,829,990,943,985],
         ["😴","Sleepy",894,1109,268,-.05,817,1119,935,1108],
         ["😣","Stressed",903,1235,292,-.07,815,1243,941,1228],
         ["🥱","Bored",892,1364,264,-.07,821,1368,933,1362],
         ["❤️","In Love",895,1489,276,-.05,815,1492,933,1483]].map(mood).flat(),
     art("ticks",999,1575,52,3.6,{color:GOLD,lw:9}),
     art("oval",542,1708,676,3.8,{lw:5,ratio:.3,rot:-.015}),
     tx("Drop your mood!",499,1708,78,W1,H,-.05,4,"pop"), { ...E("👇",778,1690,72,4.2), anim: "pop" }],
    "#6b625c"];
}, 8]);


DRAFTS.push(["Leg Day", "Fitness", () => {
  const F = "'TW Heavy', sans-serif", N = "'TW Tall', sans-serif", C = "'TW Clean', sans-serif";
  const W1 = "#ffffff";
  const tx = (t, x, y, z, f, at, an) => T(t, y, z, W1, f, at, an, { x });
  const art = (kind, x, y, size, at, o) => ({ ...E("", x, y, size, at), art: kind, anim: "fade", ...(o || {}) });
  return [
    // no picture comes with this one: the visitor adds their own
    [P(540,960,1080,1920,0,{r:0,anim:"fade",fill:"#1c1c1e"})],
    [tx("Leg",405,616,160,F,.4,"slide"), tx("Day",700,750,190,F,.8,"slide"),
     art("tiles",730,597,210,1.2,{ratio:.36}),
     tx("7",704,602,62,N,1.4,"pop"), tx("4",758,602,62,N,1.5,"pop"), tx("6",811,602,62,N,1.6,"pop"),
     art("bar",752,643,366,1.7,{ratio:.014}),
     tx("<<<<<<<<<<",350,707,40,F,2,"fade"),
     art("cover",522,1570,108,2.4,{ratio:1.1}), art("eq",488,1650,18,2.5),
     tx("Song name",552,1644,16,C,2.5,"fade"), tx("Artist name",552,1664,15,C,2.5,"fade"),
     tx("Your Song",540,1702,22,C,2.6,"fade"), tx("Artist",540,1728,19,C,2.6,"fade")],
    "#1c1c1e"];
}, 8]);


DRAFTS.push(["Top 3 Winners Announcement", "Winner Announcement", () => [
  [P(540,930,820,1080,.35,{r:24,border:16})],
  [T("THE RESULTS ARE IN",145,95,"#fff7e9",M,.1,"slide"),T("TOP 3 WINNERS",285,155,"#ffd36f",I,.5,"zoom"),E("🏆",850,330,190,1.1),E("🥇",360,770,145,1.4),E("🥈",850,850,130,1.7),E("🥉",1340,920,120,2),T("1ST PLACE",530,85,"#ffd36f",M,2.2,"pop"),T("2ND PLACE",1010,85,"#e5e7eb",M,2.4,"fade"),T("3RD PLACE",1490,85,"#e9a875",M,2.6,"fade"),T("CONGRATULATIONS!",1690,72,"#fff7e9",G,3,"zoom"),T("YOU MADE IT HAPPEN",1850,52,"#ffd36f",I,3.4,"fade")],
  "#21183d"], 8]);


DRAFTS.push(...FRESH_CONCEPTS.map((d, i) => [d[0], d[1], () => buildFreshConcept(d, i), 8]));

// Put the ten requested high-frequency social-story themes first. Keep every
// uniquely named concept after them, and discard exact duplicate draft titles.
const PRIORITY_DRAFTS = [
  "Coffee Journal",
  "Fresh From The Kitchen",
  "Fashion Lookbook",
  "Time To Travel",
  "Meme Check-In",
  "Training Log",
  "Leg Day",
  "Behind The Scenes",
  "Your Turn To Choose",
  "Keep Going",
  "48 Hour Flash",
  "Top 3 Winners Announcement"
];
const uniqueDrafts = [];
const seenDraftTitles = new Set();
for (const draft of DRAFTS) {
  const key = String(draft[0] || "").trim().toLowerCase().replace(/\s+/g, " ");
  if (!key || seenDraftTitles.has(key)) continue;
  seenDraftTitles.add(key);
  uniqueDrafts.push(draft);
}
const draftByTitle = new Map(uniqueDrafts.map(draft => [draft[0], draft]));
const priorityDrafts = PRIORITY_DRAFTS.map(title => draftByTitle.get(title)).filter(Boolean);
const priorityTitles = new Set(priorityDrafts.map(draft => draft[0]));
DRAFTS.splice(0, DRAFTS.length, ...priorityDrafts,
  ...uniqueDrafts.filter(draft => !priorityTitles.has(draft[0])));


// Redesigns of admin drafts: same names and place in the list, new artwork.
{
  const BR="'TW Brush', cursive", H="'TW Hand', cursive", HV="'TW Heavy', sans-serif", TL="'TW Tall', sans-serif",
    EL="'TW Elegant', serif", C="'TW Clean', sans-serif", W="#ffffff";
  const t=(s,x,y,z,c,f,at,an,rot)=>T(s,y,z,c,f,at,an||"fade",{x,rot:rot||0});
  const a=(art,x,y,size,at,o)=>({...E("",x,y,size,at),art,anim:"fade",...(o||{})});
  const ph=(x,y,w,h,at,o)=>P(x,y,w,h,at,{r:0,border:0,...(o||{})});
  const print=(x,y,w,h,rot,at,mat)=>ph(x,y,w,h,at,{rot,border:22,mat:mat||"#fbf8f1"});
  const tag=(x,y,w,h,c,at,rot)=>a("tag",x,y,w,at,{color:c,ratio:h/w,rot:rot||0});
  const corners=(c,at)=>[[70,70,0],[1010,70,Math.PI/2],[1010,1850,Math.PI],[70,1850,-Math.PI/2]]
    .map(([x,y,rot])=>a("corner",x,y,90,at,{rot,color:c,lw:7}));
  const NEW={
    // gym scoreboard: tall numerals, lime slab
    "Training Log":()=>[[ph(540,1060,940,1060,.3,{r:24})],
      [t("DAY",210,190,110,"#c8ff3d",TL,.2,"slide"),t("01",540,250,340,W,TL,.5,"zoom"),
       tag(830,330,300,84,"#c8ff3d",1,-.08),t("LOGGED",830,330,52,"#0e0f0c",HV,1.1,"pop",-.08),
       a("bar",540,1650,940,1.4,{ratio:.006,color:"#c8ff3d"}),
       t("SETS",230,1720,40,"#9a9d92",C,1.6),t("REPS",540,1720,40,"#9a9d92",C,1.7),t("KG",850,1720,40,"#9a9d92",C,1.8),
       t("5",230,1810,120,W,TL,1.9,"pop"),t("12",540,1810,120,W,TL,2,"pop"),t("60",850,1810,120,W,TL,2.1,"pop")],"#0e0f0c"],
    // split poll: two tilted choices
    "Your Turn To Choose":()=>[[print(300,800,440,640,-.07,.3),print(780,1140,440,640,.07,.7)],
      [t("Your turn",540,190,170,"#1b1f3b",BR,.2,"zoom",-.06),t("to choose",600,340,120,"#e4462f",H,.6,"slide",-.06),
       a("sweep",610,415,420,1,{color:"#e4462f",lw:12,ratio:.18}),
       tag(260,1240,240,100,"#1b1f3b",1.4,-.07),t("THIS",260,1240,60,W,HV,1.5,"pop",-.07),
       tag(820,690,240,100,"#e4462f",1.7,.07),t("THAT?",820,690,60,W,HV,1.8,"pop",.07),
       t("Comment A or B",540,1740,80,"#1b1f3b",H,2.3,"pop"),E("👇",540,1840,80,2.6)],"#ffd84d"],
    // sunrise poster
    "Keep Going":()=>[[],
      [a("rays3",540,390,240,.2,{color:"#fff1c9",lw:12,rot:-.8}),
       t("keep",440,640,230,"#fff1c9",H,.4,"slide",-.1),t("GOING",540,900,340,W,TL,.8,"zoom"),
       a("sweep",550,1070,760,1.3,{color:"#fff1c9",lw:16,ratio:.14,rot:-.04}),
       t("small steps still count",540,1240,64,W,EL,1.7),
       a("route",540,1540,820,2.1,{color:"#fff1c9",lw:6,ratio:.28}),
       t("you are closer than yesterday",540,1790,44,W,C,2.6)],"linear-gradient(180deg, #2b1c5c, #c8416b)"],
    // loud countdown ticket
    "48 Hour Flash":()=>[[ph(540,1120,840,780,.5,{r:30,border:16,mat:"#111111"})],
      [t("48",360,320,420,"#111111",TL,.1,"zoom"),t("HOUR",780,245,120,"#111111",HV,.5,"slide",-.06),
       t("flash sale",760,400,120,W,BR,.9,"pop",-.08),a("flash",960,140,130,1.1,{color:W}),
       tag(850,760,300,150,"#ffe11a",1.6,.14),t("40% OFF",850,760,66,"#111111",HV,1.7,"pop",.14),
       tag(540,1660,900,170,"#111111",2),t("ENDS SUNDAY NIGHT",540,1660,70,"#ffe11a",TL,2.1,"slide"),
       t("Tap the link to shop",540,1830,56,W,H,2.5)],"#ff4a1f"],
    // podium: a photo for each winner
    "Top 3 Winners Announcement":()=>[[ph(540,760,500,600,.8,{r:250,border:16,mat:"#f6c85f"}),
        ph(220,1180,300,360,1.4,{r:150,border:12,mat:"#d8dde6"}),ph(860,1180,300,360,2,{r:150,border:12,mat:"#d99a6c"})],
      [t("THE WINNERS",540,170,130,W,TL,.1,"slide"),t("top three",540,300,130,"#f6c85f",BR,.4,"zoom",-.06),
       a("crown",540,420,150,1,{color:"#f6c85f",lw:10}),
       tag(540,1110,220,90,"#f6c85f",1.1),t("1ST",540,1110,62,"#1a1440",HV,1.2,"pop"),
       t("2ND  Name",220,1430,48,"#d8dde6",C,1.7),t("3RD  Name",860,1430,48,"#d99a6c",C,2.3),
       t("1ST  Name",540,1550,70,"#f6c85f",C,2.5,"pop"),
       t("Congratulations!",540,1750,110,W,H,2.9,"zoom"),...corners("#f6c85f",.2)],
      "linear-gradient(170deg, #1a1440, #3b1d5e)"],
    // magazine cover
    "Birthday Editorial":()=>[[ph(540,960,1080,1920,0,{veil:true,fill:"#8d5a62",anim:"fade"})],
      [t("BIRTHDAY",540,230,270,"#fff3e4",TL,.2,"slide"),t("THE SPECIAL ISSUE",540,400,34,"#fff3e4",C,.6),
       t("one more",390,1380,110,"#ffd1c1",EL,1.2,"fade",-.05),t("trip around",520,1500,110,"#fff3e4",EL,1.4,"fade",-.05),
       t("the sun",640,1620,150,"#ffd1c1",BR,1.7,"zoom",-.08),a("heart",920,1570,70,2.1,{lw:6}),
       a("bar",540,1740,900,2.2,{ratio:.003,color:"#fff3e4"}),t("Name  /  Age  /  Date",540,1810,44,"#fff3e4",C,2.4),
       ...corners("#fff3e4",.4)],"#4a2530"],
    // real film strip
    "Memory Film Strip":()=>[[430,900,1370].map((y,i)=>ph(540,y,660,420,.4+i*.5,{border:8,mat:"#111111",anim:"slide"})),
      [...[230,850].flatMap(x=>Array.from({length:14},(_,i)=>tag(x===230?130:950,240+i*105,40,56,"#f4ead8",.2))),
       t("the good old days",540,120,110,"#f4ead8",H,.2),t("roll 01  ·  frame 03",540,1650,40,"#e9a23b",C,2),
       t("memories",540,1780,190,"#f4ead8",BR,2.3,"zoom",-.06),a("heart",900,1700,70,2.7,{color:"#e9a23b",lw:6})],"#171412"],
  };
  DRAFTS.forEach(d=>{if(NEW[d[0]]){const f=NEW[d[0]];d[2]=f;d[3]=8;}});
}

// Photo-first designs in the style of the published templates: real pictures,
// framed collages, soft effects, and pieces that arrive one by one.
// The sample pictures in assets/samples are meant to be replaced.
{
  const BR="'TW Brush', cursive", H="'TW Hand', cursive", HV="'TW Heavy', sans-serif", TL="'TW Tall', sans-serif",
    EL="'TW Elegant', serif", C="'TW Clean', sans-serif", W="#ffffff", GOLD="#ffd27a";
  const t=(s,x,y,z,c,f,at,an,o)=>T(s,y,z,c,f,at,an||"fade",{x,...(o||{})});
  const fx=(o,x,y,size,at,anim,rot)=>({...E("",x,y,size,at,rot||0),anim:anim||"pop",...o});
  const ph=(pic,x,y,w,h,at,o)=>P(x,y,w,h,at,{src:"assets/samples/"+pic+".jpg",r:0,border:0,...(o||{})});
  const full=(pic,o)=>ph(pic,540,960,1080,1920,0,{anim:"fade",veil:true,...(o||{})});
  const polaroid=(pic,x,y,w,h,rot,at)=>ph(pic,x,y,w,h,at,{rot,frame:true,anim:"pop"});
  const round=(pic,x,y,d,at,o)=>ph(pic,x,y,d,d,at,{r:d/2,anim:"pop",...(o||{})});
  const card=(pic,x,y,w,h,at,rot)=>ph(pic,x,y,w,h,at,{r:30,border:10,rot:rot||0,anim:"pop"});
  const shade=(y,h,flip)=>fx({scrim:true,sw:1080,sh:h,flip},540,y,120,0,"none");
  const dim=(x,y,size)=>fx({shade:true},x,y,size,0,"none");
  const sparks=(list,at)=>list.map(([x,y,z],i)=>fx({spark:true},x,y,z,at+i*.2,"fade"));
  const hearts=(list,at)=>list.map(([x,y,z,r],i)=>fx({sheart:true},x,y,z,at+i*.25,"pop",r));
  const wings=(list,at)=>list.map(([x,y,z,r],i)=>fx({wbf:true},x,y,z,at+i*.3,"fade",r));
  const emo=(e,x,y,size,at,rot)=>({...E(e,x,y,size,at,rot||0),anim:"pop"});
  const ed=(kind,x,y,size,at,o)=>fx({ed:1,kind,...(o||{})},x,y,size,at);

  const PHOTO={
    "Weekend Energy":()=>[[ph("boat",270,480,534,954,.3,{anim:"pop"}),ph("club",810,480,534,954,.6,{anim:"pop"}),
        ph("hikers",270,1440,534,954,.9,{anim:"pop"}),ph("shades",810,1440,534,954,1.2,{anim:"pop"})],
      [dim(540,960,1300),
       t("Weekend",540,880,240,W,BR,1.6,"zoom",{rot:-.07}),t("E N E R G Y",540,1070,92,GOLD,TL,2,"slide"),
       t("no alarms, just us",540,1180,62,W,H,2.5),
       emo("😎",900,700,150,2.8,.2),emo("☀️",170,1230,140,3,-.2),...sparks([[150,700,90],[950,1180,70],[540,90,60]],3.2)],"#14100e"],
    "A Little Announcement":()=>[[full("hands"),round("baby",540,1000,640,.9,{halo:true,border:16})],
      [shade(230,560),shade(1690,560,true),
       t("psst...",540,150,80,GOLD,H,.2),t("A Little",540,300,190,W,BR,.5,"zoom"),t("announcement",540,470,110,W,EL,1,"slide"),
       t("someone tiny is on the way",540,1560,66,W,EL,2),t("arriving 2027",540,1690,56,"#3a2430",C,2.5,"pop",{hl:true}),
       ...wings([[880,690,170,.2],[180,1300,140,-.3]],2.8),...sparks([[170,640,90],[930,1320,80],[860,1830,60],[230,1790,70]],1.6)],"#241a18"],
    "Made With Heart":()=>[[full("plating"),polaroid("chef",300,690,420,520,-.08,.5),polaroid("coffee",790,880,420,520,.07,.9),
        polaroid("bottles",420,1330,520,380,-.03,1.3)],
      [shade(220,520),shade(1700,520,true),
       t("Made with",540,150,96,W,EL,.1,"slide"),t("Heart",540,300,220,"#ff8fa8",BR,.4,"zoom",{rot:-.06}),
       t("small business, big love",540,1680,64,W,H,2),t("thank you for your order",540,1800,46,W,C,2.4),
       ...hearts([[120,380,130,-.2],[960,470,160,.2],[940,1330,120,.15],[110,1090,100,-.15],[880,1620,90,.1]],1.8)],"#1d1410"],
    "Forever Starts Here":()=>[[full("bride"),polaroid("rings",270,1290,380,470,-.09,1),polaroid("couple",800,1360,420,330,.08,1.5)],
      [shade(250,600),shade(1700,520,true),
       t("Forever",540,230,250,W,BR,.3,"zoom",{rot:-.05}),t("starts here",640,420,100,GOLD,EL,.9,"slide"),
       t("Name  &  Name",540,1710,80,W,EL,2.2),t("00 . 00 . 2027",540,1830,48,GOLD,C,2.6),
       ...wings([[900,640,160,.2]],3),...sparks([[110,520,90],[960,240,70],[180,880,60],[940,1060,100],[560,1550,70]],1.4)],"#1a1a12"],
    "Chasing The Light":()=>[[full("village"),round("sunman",540,800,560,.5,{halo:true,border:16}),
        card("church",200,1410,300,420,1,-.05),card("valley",540,1450,300,420,1.4),card("lake",880,1410,300,420,1.8,.05)],
      [shade(220,520),shade(1740,420,true),
       t("Chasing",540,170,190,W,BR,.2,"zoom",{rot:-.05}),t("the light",620,340,100,GOLD,EL,.7,"slide"),
       t("golden hour, everywhere we go",540,1790,58,W,H,2.4),
       fx({glow:true},920,560,260,0,"none"),fx({glow:true},110,1120,220,0,"none"),
       ...sparks([[170,560,110],[920,1080,80],[880,200,60],[130,300,70]],1.2)],"#2a1a12"],
    "Now Playing":()=>[[full("arena"),{...E("",760,760,640,.4),art:"disc",anim:"slide"},card("records",470,760,700,700,.7)],
      [shade(230,560),shade(1580,800,true),
       t("NOW PLAYING",540,190,52,GOLD,C,.2),t("our song",540,300,130,W,BR,.5,"zoom",{rot:-.05}),
       t("Song Title",540,1270,100,W,HV,1.2,"slide"),t("artist name",540,1380,66,W,EL,1.5),
       {...E("",540,1510,840,1.8),art:"bar",ratio:.008,color:"#8a8494",anim:"fade"},
       {...E("",360,1510,480,2),art:"bar",ratio:.016,color:"#ff6f91",anim:"fade"},
       {...E("",600,1510,34,2),art:"dot",color:"#ffffff",anim:"fade"},
       {...E("",300,1680,90,2.2,Math.PI),art:"skip",anim:"pop"},{...E("",540,1680,180,2.3),art:"play",anim:"pop"},
       {...E("",780,1680,90,2.4),art:"skip",anim:"pop"},
       emo("🎧",900,1110,150,2.6,.2),emo("🎵",140,480,110,2.9,-.2),emo("🎶",950,420,120,3.1,.2)],"#120e1a"],
    "Product Story":()=>[[full("spray"),round("bottles",260,1330,400,1,{border:16}),card("flatlay",800,1260,360,500,1.5,.06)],
      [shade(220,520),shade(1710,500,true),
       t("N E W  I N",540,130,50,W,C,.2),t("The Detail",540,270,170,W,EL,.5,"slide"),
       t("soft finish",270,1600,52,"#2b241d",C,2,"pop",{hl:true}),t("made to last",790,1580,52,"#2b241d",C,2.4,"pop",{hl:true}),
       t("Product Name   $ 00",540,1715,60,W,HV,2.7),t("SHOP NOW",540,1830,60,"#c2185b",HV,3,"pop",{hl:true}),
       ...sparks([[110,520,90],[960,760,110],[940,130,60],[530,1060,70]],1.2)],"#2b241d"],
    "Ramadan Nights":()=>[[full("mosque"),
        ph("iftar",210,1240,280,560,.8,{r:140,border:8,mat:"#f0c55a",anim:"pop"}),
        ph("prayer",540,1180,300,620,1.1,{r:150,border:8,mat:"#f0c55a",anim:"pop"}),
        ph("greet",870,1240,280,560,1.4,{r:140,border:8,mat:"#f0c55a",anim:"pop"})],
      [shade(330,760),shade(1730,440,true),
       ed("lantern",140,330,180,.2,{chain:360}),ed("lantern",945,290,160,.4,{chain:320}),ed("moon",540,190,120,.6),
       ed("star",330,200,60,.9),ed("star",760,170,50,1.1),ed("star",290,760,40,1.3),ed("star",820,720,46,1.5),
       t("Ramadan",540,470,230,"#f0c55a",BR,1,"zoom",{rot:-.05}),t("K A R E E M",540,630,80,W,TL,1.5,"slide"),
       t("may your nights be full of light",540,1700,62,W,EL,2.2),t("from our home to yours",540,1820,44,"#f0c55a",C,2.6),
       ...sparks([[100,900,60],[990,880,70]],2.4)],"#0d1230"],
    "Eid With Love":()=>[[full("bayram"),round("eidfamily",540,920,680,.6,{halo:true,border:16}),
        card("prayer",250,1500,360,440,1.2,-.06),card("greet",800,1520,440,330,1.6,.06)],
      [shade(260,620),shade(1750,400,true),
       fx({fw:true},180,330,300,.4,"fade"),fx({fw:true},900,280,260,1,"fade"),
       t("Eid",540,200,280,"#f0c55a",BR,.3,"zoom",{rot:-.06}),t("M U B A R A K",540,420,90,W,TL,.9,"slide"),
       t("with all our love",540,1800,80,W,H,2.2),
       ed("star",140,620,60,1.4),ed("star",950,650,50,1.7),...sparks([[130,1180,80],[960,1200,90]],2)],"#10261f"],
    "Summer State Of Mind":()=>[[full("armsopen"),polaroid("alps",220,1420,300,390,-.1,1),polaroid("beach",540,1500,300,390,.02,1.4),
        polaroid("lake",860,1420,300,390,.1,1.8)],
      [shade(270,640),shade(1760,380,true),
       t("SUMMER",540,240,300,W,TL,.2,"slide"),t("state of mind",580,440,130,GOLD,BR,.8,"zoom",{rot:-.06}),
       t("salt  ·  sun  ·  repeat",540,1830,58,W,HV,2.6),
       emo("🌴",120,640,190,2,-.2),emo("☀️",930,620,170,2.3,.2),emo("🐚",950,1140,110,2.6,.2),
       ...wings([[200,1100,140,-.3]],2.8),...sparks([[880,140,70],[150,200,60]],1.4)],"#12313a"],
    "The Year In Frames":()=>{
      const M=[["JAN","hug"],["FEB","rings"],["MAR","snow"],["APR","bayram"],["MAY","alps"],["JUN","grads"],
        ["JUL","boat"],["AUG","armsopen"],["SEP","coffee"],["OCT","leaves"],["NOV","records"],["DEC","xmas"]];
      const x=i=>200+(i%3)*340, y=i=>610+Math.floor(i/3)*330, at=i=>.8+i*.22;
      return [[full("arena",{veil:false}),fx({scrim:true,sw:1080,sh:1920},540,960,120,0,"none"),dim(540,1000,2300),...M.map(([,pic],i)=>polaroid(pic,x(i),y(i),270,220,[-.05,.03,.05][i%3],at(i)))],
        [t("2026",400,210,300,"#ffb84d",TL,.1,"slide"),t("in frames",730,320,120,W,BR,.4,"zoom",{rot:-.07}),
         ...M.map(([m],i)=>t(m,x(i),y(i)+150,38,"#1d2440",HV,at(i))),
         t("12 months, 12 little stories",540,1850,62,W,H,3.6),
         ...sparks([[960,120,90],[90,420,70],[990,1760,80]],2)],"#1d2440"];
    }
  };
  DRAFTS.forEach(d=>{if(PHOTO[d[0]]){const f=PHOTO[d[0]];d[2]=f;d[3]=8;}});
}

let current = null;
// These live in the Layout panel instead of the Drafts list.
const IN_LAYOUT = ["Fresh From The Kitchen", "Coffee Journal", "Behind The Scenes", "Leg Day",
  "Fashion Lookbook", "Time To Travel", "Meme Check-In",
  "48 Hour Flash", "Birthday Editorial", "Keep Going", "Top 3 Winners Announcement",
  "Training Log", "Your Turn To Choose",
  "A Little Announcement", "Chasing The Light", "Forever Starts Here", "Made With Heart", "Now Playing", "Product Story", "Summer State Of Mind", "The Year In Frames", "Weekend Energy"];
function openDraft(i) {
  current = DRAFTS[i];
  setMode("video");
  if (current[3]) dur = current[3];
  const [photos, rest, bg] = current[2]();
  // Start clean so pictures from the previous draft do not carry over.
  st.layers = st.layers.filter(l => l.music);
  delete st.bgImg; st.bgFrame = false;
  nlBuild(photos, rest, bg, current[0] + " draft opened");
  // load pictures that come with a layout
  st.layers.forEach(l => {
    if (l.type !== "photo" || !l.src || imgs[l.id]) return;
    const i = new Image();
    i.onload = () => draw();
    i.src = l.src;
    imgs[l.id] = i;
  });
}

function addButton() {
  if (!DRAFTS.length || document.getElementById("draftsBtn")) return;
  const b = document.createElement("button");
  b.id = "draftsBtn";
  b.innerHTML = "<b>&#128221;</b><span>Drafts</span>";
  b.onclick = () => {
    openSheet('<h3>Drafts (only you can see this)</h3>' +
      DRAFTS.map((d, i) => IN_LAYOUT.includes(d[0]) ? "" : `<button class="wide" data-draft="${i}">${d[0]}</button>`).join(""));
    document.querySelectorAll("[data-draft]").forEach(x => x.onclick = () => openDraft(+x.dataset.draft));
  };
  document.getElementById("rail").appendChild(b);

  // The same designs also sit at the top of the Layout panel, for the admin only.
  const layout = window.openLayout;
  window.openLayout = () => {
    layout();
    const picks = IN_LAYOUT
      .map(name => DRAFTS.findIndex(d => d[0] === name)).filter(i => i >= 0);
    document.querySelector("#card .lays").insertAdjacentHTML("afterend",
      picks.map(i => `<button class="wide dark" data-pick="${i}">${DRAFTS[i][0]}</button>`).join(""));
    document.querySelectorAll("[data-pick]").forEach(x => x.onclick = () => openDraft(+x.dataset.pick));
  };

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
