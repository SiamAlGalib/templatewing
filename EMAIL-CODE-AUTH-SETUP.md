# Email-code authentication setup

The website uses a six-digit email code for email sign-up and sign-in. Google sign-in remains available. Firebase Authentication continues to issue the user session; the server validates codes and creates Firebase custom tokens.

## Required setup before deployment

1. Create or sign in to a Resend account and verify the `templatewing.com` sending domain. The function sends from `auth@templatewing.com`; confirm that sender is authorized by Resend.
2. Confirm Cloud Functions are enabled for the Firebase project. Cloud Functions deployment may require the Firebase Blaze billing plan.
3. Install Firebase CLI, authenticate, and select the project:
   ```sh
   npm install -g firebase-tools
   firebase login
   firebase use templatewing-a3da8
   ```
4. Set both secrets interactively. Never commit these values or put them in browser JavaScript:
   ```sh
   firebase functions:secrets:set RESEND_API_KEY
   firebase functions:secrets:set OTP_HASH_SECRET
   ```
   Generate a unique random OTP_HASH_SECRET of at least 32 bytes and store it securely.
5. Install dependencies and deploy:
   ```sh
   cd functions
   npm install
   cd ..
   firebase deploy --only functions:emailCode
   ```
6. The frontend calls `https://us-central1-templatewing-a3da8.cloudfunctions.net/emailCode`.

## Protections included

- 6-digit codes expire after five minutes.
- One-minute resend cooldown; up to five sends per hour per email.
- Five incorrect attempts invalidate a challenge.
- HMAC code hashes are stored in a server-only collection.
- Resend credentials and hash secret are Firebase Functions secrets.
- Only TemplateWing production origins and localhost port 5500 are accepted.

## Before going live

Configure Resend, deploy the function, and test signup and sign-in with real email accounts. Existing email/password users can use the email-code sign-in flow after deployment. Google sign-in remains an alternative. Keep Firebase Authentication enabled for the email/password provider while testing; don't disable existing providers until the new flow is confirmed.
