# MN TOPUP — GitHub + Render + Firebase

Responsive Free Fire top-up storefront built with React, Vite and Firebase. The same site automatically adapts to desktop, tablet and mobile screens; customers do not need to enable “Desktop site” on a phone.

## Included
- MN TOPUP branding and responsive desktop/mobile storefront
- Friday offer at the top (opens according to Bangladesh time, Friday only)
- Event cards and category cards; each category opens its own package list
- Package selection → Account Info → payment option → Buy Now → payment instructions
- bKash/Nagad manual payment reference entry (no PIN/OTP collection)
- Firebase email/password accounts and private customer order history
- Owner-only admin access using Firebase Auth UID allowlist and Firestore Rules
- Order status management and completed-order counter
- Animated floating support control (official URLs must be configured)
- Render Static Site configuration

## 1. Upload to GitHub using Android
1. Download this ZIP and extract it on your phone.
2. Open the extracted `MN-TOPUP` folder.
3. Open your GitHub repository, choose **Add file → Upload files**.
4. Upload the contents inside `MN-TOPUP` (the `src`, `public` folders and files such as `package.json`). Do not upload only the ZIP file.
5. Press **Commit changes**.

## 2. Configure Firebase
1. Firebase Web App configuration for project `mn-topup-7a89c` is already included in `src/main.jsx`.
2. Enable **Authentication → Email/Password**.
3. Create **Cloud Firestore**.
4. Create the owner account in Firebase Authentication → Users and copy its UID.
5. Open `firestore.rules`, replace `OWNER_FIREBASE_UID` with that UID, then publish the rules in Firebase Console.
6. Add the same UID as Render environment variable `VITE_ADMIN_UID` and redeploy. Do not put the owner's password in GitHub.

## 3. Configure Render Static Site
1. Render → **New + → Static Site** → connect the GitHub repository.
2. Build command: `npm install && npm run build`
3. Publish directory: `dist`
4. Add these Environment variables in Render, using the actual values from your Firebase Web App:
   - `VITE_ADMIN_UID` (owner UID only; required for the admin panel)
   - Optional: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (these can override the Firebase config already embedded in `src/main.jsx`)
   - `VITE_BKASH_NUMBER` (official business payment number)
   - `VITE_NAGAD_NUMBER` (official business payment number)
   - `VITE_SUPPORT_TELEGRAM_URL` (official MN TOPUP support URL)
   - `VITE_SUPPORT_WHATSAPP_URL` (official MN TOPUP WhatsApp URL)
5. Save changes and deploy. Enable auto-deploy if desired.

Do not put passwords, OTPs, payment PINs, service-account private keys or private credentials in GitHub. Firebase Web App config is intended for client apps; Firestore Rules must enforce access.

## Product and price verification
The default Free Fire catalogue is based on the reference screenshots supplied for this project. Check every amount, server, eligibility rule and price in the Admin panel/source before accepting orders. Some special categories are intentionally locked or inactive until their products and prices are confirmed. Do not sell unavailable or unverified items.

## Payment limitations — read before launch
The current checkout is a **manual payment request**. It displays the business bKash/Nagad number, accepts a transaction reference and saves an order as Pending. It does not connect to bKash/Nagad APIs, verify a transfer, automatically debit a wallet or store customer money. Wallet Pay is not activated. An admin must independently verify payment before processing an order. Never ask customers for PIN, OTP, password or card security details. Real automatic payment requires an approved payment provider and trusted server-side verification.

## Local development
Requires Node.js 20+:

```bash
npm install
cp .env.example .env
# Fill .env with Firebase values
npm run dev
npm run build
```

Firebase Web App configuration is embedded for project `mn-topup-7a89c`; account registration and order saving still require Authentication, Firestore and published rules to be configured correctly. Admin access additionally requires `VITE_ADMIN_UID`.

## Verification status
- ZIP archive integrity checked.
- JSX/TSX syntax transpilation check completed separately.
- A full Vite production build has not been confirmed in this environment because npm dependencies were not installed. After uploading to Render, check the deployment build log; do not accept the site as live until Render reports a successful deploy.
