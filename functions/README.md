# HomeSweet Cloud Functions

Two functions. **They are written and tested on the emulator only. Nothing is deployed.**

| Function | What it does |
|---|---|
| `sendNotificationAlerts` | When a notification is created for a person, also sends it by **email** (Resend) and **push** (Firebase Cloud Messaging). Skipped if the person turned email off in Settings → Alerts. Admin-only items are never sent. |
| `deleteExpiredIdDetails` | Every day at 03:00 (Phnom Penh time), erases ID details 30 days after a decision. The decision itself stays. |

## Before deploying (needs the team's decision)

1. **Billing.** Cloud Functions need the Firebase **Blaze (pay-as-you-go)** plan. Do not switch it on without the team agreeing, and a card on the account.
2. **Budget alert.** In Google Cloud Console, Billing → Budgets & alerts, create a budget of about **USD 5 per month** with email alerts at 50%, 90% and 100%. A student project should stay at or near USD 0.
3. **Email account.** Create a Resend account, copy an API key. To send to anyone (not only your own address) verify a domain there.
4. **Region.** The functions default to `us-central1`. If the Firestore database is in another region (check Firebase console → Firestore → Data), set the same region for the triggers.

## Keys go in secrets, never in the website

```
npx firebase-tools functions:secrets:set RESEND_API_KEY
```

Plain settings (not secret) go in `functions/.env.<project id>`, for example `functions/.env.internship-project-e6db4`:

```
MAIL_FROM=HomeSweet <alerts@your-verified-domain>
APP_URL=https://homesweet.site
```

For push, create a **Web Push key pair** in Firebase console → Project settings → Cloud Messaging, and put the public key in the website build as `VUE_APP_FIREBASE_VAPID_KEY` (it is public, like the other `VUE_APP_*` values).

## Deploy (only when told to)

```
cd functions && npm install
npx firebase-tools deploy --only functions
```

Note: `firebase deploy` with no `--only` would also try to deploy these functions. Always use `--only`.

## Test

```
npm --prefix functions test          # logic, no Firebase
npm --prefix functions run test:emulator   # runs the functions on the emulators (needs Java 21)
```

For the emulator, put a dummy line in `functions/.secret.local` (it is ignored by git): `RESEND_API_KEY=not-a-real-key`.
In the emulator nothing is sent: emails and pushes are written to a `dev_outbox` collection so a test can read them.

## What is stored

- Email address and the "email alerts" choice: `users/{uid}/private/details` (owner and admins only).
- Push device addresses: `users/{uid}/private/push` (owner and admins only).
- The email provider (Resend) and Google (push) receive the notification title and text, and the address they send to. This is listed in the Privacy Policy.
