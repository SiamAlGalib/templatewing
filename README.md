<p align="center">
  <a href="https://www.templatewing.com/">
    <img alt="TemplateWing" src="https://capsule-render.vercel.app/api?type=waving&height=240&section=header&color=0:14102b,50:5b1f6e,100:ff4f9a&text=TemplateWing&fontColor=ffffff&fontSize=64&fontAlignY=38&desc=Story%20%26%20video%20templates%20you%20edit%20in%20your%20browser&descSize=20&descAlignY=60&animation=fadeIn" width="100%">
  </a>
</p>

<p align="center">
  <a href="https://www.templatewing.com/"><img alt="Live site" src="https://img.shields.io/badge/live%20site-templatewing.com-ff4f9a?style=for-the-badge&logo=googlechrome&logoColor=white"></a>
  <img alt="Static site" src="https://img.shields.io/badge/static-HTML%20%2B%20JS-7c83ff?style=for-the-badge&logo=javascript&logoColor=white">
  <img alt="Firebase" src="https://img.shields.io/badge/auth-Firebase-ffb703?style=for-the-badge&logo=firebase&logoColor=white">
  <img alt="Plans" src="https://img.shields.io/badge/plans-Free%20%7C%20Pro%20%7C%20Premium-8bd13b?style=for-the-badge">
</p>

<p align="center">
  <a href="#-what-is-templatewing">Overview</a> ·
  <a href="#-how-it-works">How it works</a> ·
  <a href="#-whats-inside">What's inside</a> ·
  <a href="#-adding-a-template">Add a template</a> ·
  <a href="#-membership-system-firebase">Membership</a>
</p>

---

## ✨ What is TemplateWing?

TemplateWing is a template site for **stories and short videos**. Visitors pick a design, change the photos, text, stickers and background right in the browser, then download a ready-to-post image or video.

It's a plain static site (HTML, CSS and JavaScript) with **Firebase** for login and memberships, so it's cheap to host and easy to change.

| | |
|---|---|
| 🎨 **Browser editor** | Photos, text, emoji stickers, calendar cards, layers and animations |
| 🖼️ **Tap-to-edit background** | Tap the empty background to replace the photo, pick a color or gradient, zoom and move it |
| 🎬 **Image and video export** | Download a picture or a short video, with a share button on phones |
| 💾 **Auto-saved drafts** | Work is kept on the device, with a one-click reset to the original template |
| 🔐 **Free, Pro and Premium** | Tier-locked templates with an admin panel to approve payments |

---

## 🚀 How it works

```text
 Gallery (index.html)  ──►  Editor (editor.html?t=name)  ──►  Download image / video
        ▲                              │
        │                              ▼
 templates/index.json        Login + plan check (Firebase)
 templates/meta.json         Locked templates need Pro or Premium
```

1. The gallery reads `templates/meta.json` and shows each template with its thumbnail.
2. Opening a template loads its `.json` file into the editor.
3. Locked templates check the member's plan before they open.

---

## 📁 What's inside

| Path | What it does |
|---|---|
| `index.html` | Template gallery (home page) |
| `editor.html` | The editor. `editor.html?t=<template-name>` opens a template |
| `templates/` | Template `.json` files, optional `.mp4` videos, thumbnails and previews |
| `scripts/update-templates.py` | Builds thumbnails, preview videos and `templates/meta.json` |
| `layers-tool.js` | Media panel, drag photos onto photo slots |
| `editor-extras.js` | Draft auto-save, reset button, share video |
| `bg-click.js` | Tap the background to change it |
| `editor-guard.js`, `locked-templates.js` | Plan checks for locked templates |
| `fluent-emoji.js`, `more-emoji.js`, `soft-emoji.js` | Sticker emoji sets |
| `js/membership.js`, `js/membership-config.js`, `assets/membership.css`, `login.html`, `pricing.html`, `account.html`, `admin.html` | Firebase membership, referrals and plan management |
| `terms.html`, `privacy.html`, `cookies.html`, `disclaimer.html` | Legal pages |
| `sitemap.xml`, `robots.txt` | Search engine files |
| `.github/workflows/` | Automatic jobs that run on GitHub |

---

## 🧩 Adding a template

1. Make the design in the editor and save it. You get a `.json` file (and an `.mp4` for video templates).
2. Put the files in `templates/`.
3. Add the `.json` file name to `templates/index.json`.
4. Run the update script:

```bash
python scripts/update-templates.py
```

> **Needs:** Python 3 and [`ffmpeg`](https://ffmpeg.org/) installed.

What the script does for every template listed in `index.json`:

| Step | Result |
|---|---|
| 🖼️ Thumbnail | `templates/thumbs/<name>.webp`, from the `.mp4`, or from the thumbnail inside the `.json` if there is no video |
| 🎞️ Preview video | `templates/previews/<name>.mp4`, a small silent version for the gallery |
| 📋 Gallery list | `templates/meta.json`, with each template's name and thumbnail |

Files that already exist are skipped, so running it again is quick.

---

## ⚙️ Automatic workflow

<!-- Fill this in from .github/workflows/<file>.yml -->
GitHub Actions config lives in `.github/workflows/`. *(Details coming soon.)*

---

## 🔐 Membership system (Firebase)

Features: email + Google login, password reset, email verification, Free / Pro / Premium tiers, referral links with 7-day logo-free rewards, pricing page, account page, admin panel (approve payments, set plans, expiry dates), tier-locked content, and Firestore rules.

<details>
<summary><b>Setup (10 minutes)</b></summary>

1. **Firebase Console** → create/open your project.
   - Build → Authentication → Sign-in method → enable **Email/Password** and **Google**.
   - Authentication → Settings → Authorized domains → add your website domain.
   - Build → Firestore Database → create database.
   - Firestore → Rules → paste the contents of `firebase/firestore.rules.example` → Publish.
   - Firestore → Indexes: none needed.
2. Project settings → Your apps → Web app → copy the config into `js/membership-config.js`.
3. Edit `TIERS` (names, prices, perks) and `PAYMENT_METHODS` in `js/membership-config.js`.
4. Referral attribution is stored on the new member's `users/{uid}.referredBy` field. The Firestore rules verify that this field matches the referral record before the referral can be counted.
5. `pricing.html` currently has `PAYMENTS_PAUSED = true`, so plan buttons activate the one-time free promotion instead of opening paid checkout. Keep this enabled until you replace the placeholder Gumroad/Payhip links and wallet/contact details in `js/membership-config.js` with real payment details.
6. Upload all files to your site, preserving the `js/`, `assets/`, and `firebase/` folders.
7. **Make yourself admin:** sign up on `login.html`, then in Firestore → `users` → your doc → change `role` from `member` to `admin`. (Done once, in the console, on purpose, so nobody can grant themselves admin from the website.)

> The site must be served over http(s), not opened as a `file://`, because it uses ES modules.

</details>

<details>
<summary><b>Add it to a template page</b></summary>

In the `<head>` of every page:

```html
<link rel="stylesheet" href="assets/membership.css">
```

Before `</body>`:

```html
<script type="module">
  import { wireUI } from "./js/membership.js";
  wireUI();
</script>
```

In your navbar:

```html
<a data-auth="login"  href="login.html">Log in</a>
<a data-auth="login"  href="login.html#signup">Sign up</a>
<a data-auth="account" href="account.html" hidden>Hi, <span data-member="name"></span></a>
<button data-auth="logout" hidden>Log out</button>
<a href="pricing.html">Pricing</a>
```

Lock a section by plan:

```html
<div>
  <div data-require-tier="pro" hidden> ...Pro-only content... </div>
  <div data-locked-msg class="m-lock">🔒 Pro members only. <a href="pricing.html">Upgrade</a></div>
</div>
```

Match your template's colors by overriding the variables, for example `:root{--m-accent:#e11d48}`.

</details>

> [!IMPORTANT]
> **Real protection vs. hiding.** `data-require-tier` only hides things in the browser. Anyone can still view the source of a static page. For files or content that must really be paid, store the link or data in the Firestore collection `memberContent` (fields such as `title`, `url`, `minTier: "pro"`). The rules only let eligible members read it. Then load it with `getDocs(collection(db,"memberContent"))` for the logged-in member.

### 💳 How payments work (default)

```text
Member picks a plan ─► pays (bKash / PayPal / any link) ─► pastes transaction ID
        ─► you open admin.html and verify ─► Approve 30d or 365d ─► plan is active
```

When the expiry date passes, the member automatically falls back to Free (checked on the site and in the rules).

To make this fully automatic later, add a payment provider webhook (Lemon Squeezy, Paddle, Stripe) with a Cloud Function that sets `tier`. The rest of this system won't need to change.

---

<p align="center">
  Made with 💗 for people who tell their stories.<br>
  <a href="https://www.templatewing.com/"><b>templatewing.com</b></a>
</p>

<img alt="" src="https://capsule-render.vercel.app/api?type=waving&height=120&section=footer&color=0:ff4f9a,50:5b1f6e,100:14102b" width="100%">
