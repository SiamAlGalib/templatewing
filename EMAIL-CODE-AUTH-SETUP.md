# TemplateWing password + six-digit email OTP authentication (Firebase Spark)

This implementation keeps Firebase on the **Spark** plan. It uses:
- Firebase Authentication for password accounts, sign-in and password reset.
- A Cloudflare Worker for OTP generation, verification and secure Firebase Admin account creation.
- Cloudflare D1 for temporary OTP hashes and request limits.
- Resend for transactional email delivery.

Firebase Cloud Functions are deliberately not used because they require the Firebase Blaze plan.

## Sign-up and login behavior

### New account
1. Visitor enters name, email and password.
2. The browser asks the Cloudflare Worker to send a six-digit code.
3. The Worker generates the code using Web Crypto, stores only an HMAC hash in D1, and sends the code through Resend.
4. Visitor submits the code.
5. The Worker checks expiry, one-time use and attempt limits.
6. Only after successful OTP verification, the Worker uses a restricted Google service account to create the Firebase Auth user with `emailVerified: true`.
7. The browser signs in through the normal Firebase SDK and creates the Free membership document using the existing membership code.

### Existing account
- Email + password login uses Firebase Authentication.
- Forgot password uses Firebase's password-reset email.
- Google login remains available.
- The older email-link sign-in has been removed. Accounts that only used it can set a password with "Forgot password".

## Free-tier notes

- Firebase stays on Spark; no Firebase billing account is required for this architecture.
- Cloudflare Workers and D1 have free usage allowances, not unlimited service. Review the current limits before launch.
- Resend's free plan currently includes 3,000 transactional emails/month and 100/day. Email delivery is subject to provider quotas and domain verification.
- A Cloudflare account and a Resend account are required. These are separate from Firebase.
- Do not promise unlimited OTP emails or zero-cost operation at arbitrary traffic levels.

## 1. Firebase setup

1. Open Firebase Console and select project `templatewing-a3da8`.
2. Go to Authentication → Sign-in method.
3. Enable **Email/Password**.
4. Keep **Google** enabled.
5. Keep existing users and providers. Do not delete existing users or disable email-link sign-in during migration.
6. In Project settings → General → Your apps, confirm the web API key and project ID match `js/membership-config.js`.
7. In Google Cloud Console for the same project, enable the **Identity Toolkit API** if it is not already enabled.

### Create a restricted service account

The Worker must set Firebase's server-managed `emailVerified` field after it has independently verified the OTP. A normal client ID token cannot set this trusted field.

1. Open Google Cloud Console → IAM & Admin → Service Accounts.
2. Create a service account named `templatewing-otp-worker`.
3. Grant it the **Firebase Authentication Admin** role (least privilege for creating Authentication users). Do not grant Owner or Editor.
4. Create a JSON key for this service account and download it.
5. Treat the JSON key as a password. Never commit it, paste it into chat, or put it in website JavaScript.
6. Keep the service-account email and private key for the Cloudflare secret setup below.

If your Google Cloud organization blocks service-account key creation, stop and use an approved workload-identity setup instead. Do not weaken project security to bypass the restriction.

## 2. Resend setup

1. Sign in to Resend.
2. Verify the sending domain `templatewing.com` and publish the DNS records Resend provides (SPF/DKIM as instructed).
3. Use `no-reply@templatewing.com` as the sender.
4. Create an API key with permission to send email.
5. Keep the API key private; it belongs only in a Cloudflare Worker secret.

## 3. Cloudflare Worker and D1 setup

Install Node.js, then run these commands from the repository root:

```bash
cd cloudflare/otp-worker
npm install
npx wrangler login
npx wrangler d1 create templatewing-email-otp
```

The D1 command returns a database ID. Open `wrangler.toml` and replace:

```toml
database_id = "REPLACE_AFTER_CREATING_D1_DATABASE"
```

with the exact ID returned by Cloudflare.

Create the D1 tables:

```bash
npx wrangler d1 execute templatewing-email-otp --remote --file=./schema.sql
```

Set the non-secret project variables in `wrangler.toml`:

```toml
[vars]
ALLOWED_ORIGINS = "https://templatewing.com,https://www.templatewing.com"
MAIL_FROM = "TemplateWing <no-reply@templatewing.com>"
FIREBASE_PROJECT_ID = "templatewing-a3da8"
FIREBASE_API_KEY = "YOUR_FIREBASE_WEB_API_KEY"
```

The Firebase web API key is designed to be present in web configuration; it is not a service-account credential. Apply appropriate API restrictions without blocking Identity Toolkit requests from the Worker.

Set secrets interactively. Never add their values to source files:

```bash
npx wrangler secret put RESEND_API_KEY
npx wrangler secret put OTP_HMAC_SECRET
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_EMAIL
npx wrangler secret put FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY
```

For `OTP_HMAC_SECRET`, generate a strong random value locally:

```bash
openssl rand -hex 32
```

For `FIREBASE_SERVICE_ACCOUNT_PRIVATE_KEY`, paste the full `private_key` value from the downloaded service-account JSON, including the BEGIN/END lines. Wrangler stores it as a secret.

Deploy the Worker:

```bash
npx wrangler deploy
```

Cloudflare will show a URL similar to:

```
https://templatewing-email-otp.YOUR-ACCOUNT.workers.dev
```

## 4. Connect the website to the Worker

Open `js/membership-config.js` and set:

```js
export const AUTH_API_BASE = "https://templatewing-email-otp.YOUR-ACCOUNT.workers.dev";
```

Replace the example URL with the exact deployed Worker URL. Commit and push this change only after the Worker has been deployed and its secrets/database are configured.

## 5. Security controls

- Six-digit OTP generated with Web Crypto.
- OTP HMAC hash only; plaintext code is not stored in D1.
- Ten-minute expiry.
- Single-use verification.
- Maximum five incorrect attempts.
- 60-second resend cooldown.
- Per-email and per-IP daily request limits enforced by D1.
- Password is forwarded over HTTPS to Firebase Admin and is never stored or logged by the Worker.
- Firebase service-account private key and Resend API key are Cloudflare secrets, not website assets.
- Strict origin allowlist for the production website and no wildcard CORS.
- Firebase account is created only after the OTP is verified.
- Firebase's trusted `emailVerified` field is set by the service-account Admin API, not by the browser.

Before public launch, add Cloudflare Turnstile to the OTP request form to reduce automated abuse. Monitor Cloudflare and Resend quotas.

## 6. Test checklist

Use a new test email address:

1. Request a code and confirm the email arrives.
2. Confirm the code is six digits.
3. Submit an incorrect code and confirm rejection.
4. Submit the correct code and confirm account creation.
5. Confirm Firebase Authentication shows the new user with email verified.
6. Confirm the Firestore `users/{uid}` document is created with `tier: "free"` and `role: "member"`.
7. Sign out and log in using the same email and password.
8. Test forgot-password.
9. Test Google sign-in.
10. Confirm an old passwordless account can set a password with "Forgot password".
11. Test a referral URL and confirm the existing referral tracking still works.
12. Confirm resend cooldown, daily limits and expiry work.

Do not merge into `main` or switch the live login page until the Worker has been deployed and the full test checklist passes.
