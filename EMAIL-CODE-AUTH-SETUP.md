# TemplateWing password + six-digit email OTP authentication

TemplateWing uses Firebase Authentication for passwords and Google sign-in, plus Firebase Cloud Functions and Resend for a six-digit email verification code during new account registration.

## User experience

- Sign up: name + email + password → six-digit email code → verify code → create Firebase Auth account and Free membership.
- Log in: email + password.
- Forgot password: Firebase password-reset email.
- Resend code: server-enforced 60-second cooldown.
- OTP expires after 10 minutes and allows at most five verification attempts.
- Google sign-in remains available.
- Existing Firebase email-link sign-in remains available as a compatibility fallback.

The backend creates the Firebase Authentication account only after the OTP is verified. The password is sent over HTTPS during verification and is never written to the OTP document or logged.

## Required services and billing

The OTP sender is a Firebase HTTPS Cloud Function and uses the Resend API. Cloud Functions deployment requires the Firebase project to be on the Blaze plan with a linked Cloud Billing account. Cloud Functions has a no-cost monthly usage tier, but Blaze is pay-as-you-go and does not guarantee that every deployment or related service is free. Set a budget alert and spend cap before enabling billing.

If the project must remain on Spark with no billing account, do not deploy this backend; the secure custom OTP flow cannot run from static browser JavaScript without exposing the Resend secret. Use Firebase's built-in email-link verification until a server-side runtime is available.

## Firebase Console prerequisites

1. Select Firebase project `templatewing-a3da8`.
2. In Authentication → Sign-in method, enable **Email/Password**.
3. Keep **Google** enabled.
4. Keep Email link enabled temporarily for existing passwordless accounts.
5. Confirm Firestore is enabled.
6. Confirm the Resend sending domain `templatewing.com` is verified and that `no-reply@templatewing.com` is an allowed sender.

## Configure secrets

Never place either secret in website JavaScript, GitHub, or a committed .env file.

From the repository root, select the project:

```bash
firebase use templatewing-a3da8
```

Set the Resend API key. The CLI prompts for the value:

```bash
firebase functions:secrets:set RESEND_API_KEY
```

Generate a separate random HMAC secret:

```bash
openssl rand -hex 32
```

Copy the generated value, then store it using the CLI prompt:

```bash
firebase functions:secrets:set OTP_HASH_SECRET
```

Install backend dependencies and deploy only the functions:

```bash
npm --prefix functions install
firebase deploy --only functions
```

The two deployed HTTPS endpoints are:

- `https://us-central1-templatewing-a3da8.cloudfunctions.net/requestSignupOtp`
- `https://us-central1-templatewing-a3da8.cloudfunctions.net/verifySignupOtp`

Allowed browser origins are `https://templatewing.com`, `https://www.templatewing.com`, and local development on port 5500.

## Security controls in this implementation

- OTP is generated on the server using a cryptographically secure random generator.
- Only an HMAC hash of the OTP is stored in Firestore.
- OTP expires after 10 minutes.
- Verification is limited to five attempts.
- Resend cooldown is 60 seconds.
- Per-email and per-IP daily request limits are enforced server-side.
- OTP and IP rate-limit collections are accessed only by Admin SDK code; do not add client Firestore permissions for them.
- Resend API key and OTP HMAC secret are Firebase Secret Manager secrets.
- Signup responses do not disclose whether an email already has an account.
- New Firebase Auth accounts are marked email-verified only after successful OTP verification.

## Test checklist

1. Request a code using a new test email.
2. Confirm the email arrives from `no-reply@templatewing.com`.
3. Enter an incorrect code and confirm it is rejected.
4. Enter the correct code and confirm signup completes.
5. Confirm Authentication shows the new user with email verified.
6. Confirm Firestore `users/{uid}` has `tier: "free"` and `role: "member"`.
7. Sign out and log in using the new email and password.
8. Test forgot-password email.
9. Test Google sign-in.
10. Test a referral signup and confirm the referred user's `referredBy` field and referral record.
11. Test the existing email-link fallback and existing member pages.

Do not deploy or merge until the backend has been reviewed and the Firebase billing requirement is understood.
