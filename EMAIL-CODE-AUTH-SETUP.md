# Passwordless email-link sign-in setup

TemplateWing uses Firebase Authentication's built-in email-link sign-in. A visitor enters an email address, receives a secure one-time sign-in link from Firebase, and clicks it to sign in. If the email has no account yet, Firebase creates the account automatically. Google sign-in remains available.

## Firebase Console setup

1. Open Firebase Console and select project `templatewing-a3da8`.
2. Go to **Authentication → Sign-in method**.
3. Enable **Email/Password**, then enable **Email link (passwordless sign-in)** under that provider and save.
4. Go to **Authentication → Settings → Authorized domains**.
5. Confirm `templatewing.com` is listed. Add `www.templatewing.com` too if the site is served from that host and you want it to be an allowed sign-in domain.

## No server or email-provider secrets

- No Resend account or API key is needed.
- No Firebase Cloud Function is needed.
- No SMTP password or secret is stored in the website.
- The email is sent by Firebase Authentication, subject to Firebase's current email-link quotas and abuse protections.
- This flow uses Firebase Authentication and Firestore only; it does not require deploying Cloud Functions or enabling the Blaze plan for this feature.

## Website behavior

- Login and signup both send a Firebase email sign-in link.
- The same link signs in existing users or creates a new account.
- New users receive a free membership document in Firestore.
- Referral codes are carried through the email continuation URL so referral attribution can survive opening the link on another device.
- Google sign-in remains unchanged.

## Test before launch

1. Use a new email address and choose **Sign up**. Click the link in the email; verify a free user document is created in Firestore.
2. Sign out. Choose **Log in** with the same email and click the new link; verify it signs in to the same account.
3. Test a referral link and confirm the new account's `referredBy` field and referral record are created.
4. Test Google sign-in and existing member pages.

Do not disable the existing Email/Password provider or delete existing Firebase Authentication users. Existing email/password users can use email-link sign-in with the same email address.
