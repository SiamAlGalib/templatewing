# Membership system (Firebase) — drop into any HTML template

Features: email + Google login, password reset, email verification, Free / Pro / Premium tiers, pricing page,
account page, admin panel (approve payments, set plans, expiry dates), tier-locked content, secure Firestore rules.

## Setup (10 minutes)

1. **Firebase Console** → create/open your project.
   - Build → Authentication → Sign-in method → enable **Email/Password** and **Google**.
   - Authentication → Settings → Authorized domains → add your website domain.
   - Build → Firestore Database → create database.
   - Firestore → Rules → paste the contents of `firestore.rules` → Publish.
   - Firestore → Indexes: none needed.
2. Project settings → Your apps → Web app → copy the config into `membership-config.js`.
3. Edit `TIERS` (names, prices, perks) and `PAYMENT_METHODS` in `membership-config.js`.
4. Upload all files to your site (same folder as your template pages).
5. **Make yourself admin:** sign up on `login.html`, then in Firestore → `users` → your doc → change `role` from `member` to `admin`. (Done once, in the console, on purpose — nobody can grant themselves admin from the website.)

Note: the site must be served over http(s) (not opened as a file://) because it uses ES modules.

## Add it to your template pages

In the `<head>` of every page:

```html
<link rel="stylesheet" href="membership.css">
```

Before `</body>`:

```html
<script type="module">
  import { wireUI } from "./membership.js";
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

Match your template's colors by overriding the variables, e.g. `:root{--m-accent:#e11d48}`.

## IMPORTANT: real protection vs. hiding

`data-require-tier` only hides things in the browser. Anyone can still view-source a static page.
For files or content that must really be paid, store the link/data in the Firestore collection
`memberContent` (fields e.g. `title`, `url`, `minTier: "pro"`) — the rules only let eligible members read it.
Then load it with `getDocs(collection(db,"memberContent"))` for the logged-in member.

## How payments work (default)

Member picks plan → pays (bKash / PayPal / any link you set) → pastes transaction ID → you open `admin.html`,
verify, click **Approve 30d** or **365d** → their plan activates. When the expiry date passes, the member
automatically falls back to Free (checked on the site and in the rules).

To make this fully automatic later you'd add a payment provider webhook (Lemon Squeezy, Paddle, Stripe)
with a Cloud Function that sets `tier` — the rest of this system won't need to change.
