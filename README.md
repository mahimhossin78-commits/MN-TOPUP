# MN TOPUP — GitHub + Render + Firebase

Responsive Free Fire top-up storefront built with React, Vite and Firebase. The same site automatically adapts to desktop, tablet and mobile screens; customers do not need to enable “Desktop site” on a phone.

## Included
- MN TOPUP branding and responsive desktop/mobile storefront
- Friday offer at the top (opens according to Bangladesh time, Friday only)
- Event cards and category cards; each category opens its own package list
- Package selection → Account Info → payment option → Buy Now → payment instructions
- Admin-managed bKash/Nagad numbers with independent ON/OFF switches, add/edit/remove controls, and Firestore persistence
- Checkout only displays payment methods that the admin has enabled and configured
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
5. Open `firestore.rules`, the included Rules already contain the owner UID configured for this build; publish them in Firebase Console without replacing it.
6. Add the same UID as Render environment variable `VITE_ADMIN_UID` and redeploy. Do not put the owner's password in GitHub.

## 3. Configure Render Static Site
1. Render → **New + → Static Site** → connect the GitHub repository.
2. Build command: `npm install && npm run build`
3. Publish directory: `dist`
4. Add these Environment variables in Render, using the actual values from your Firebase Web App:
   - `VITE_ADMIN_UID` (owner UID only; required for the admin panel)
   - Optional: `VITE_FIREBASE_API_KEY`, `VITE_FIREBASE_AUTH_DOMAIN`, `VITE_FIREBASE_PROJECT_ID`, `VITE_FIREBASE_STORAGE_BUCKET`, `VITE_FIREBASE_MESSAGING_SENDER_ID`, `VITE_FIREBASE_APP_ID` (these can override the Firebase config already embedded in `src/main.jsx`)
   - `VITE_SUPPORT_TELEGRAM_URL` (official MN TOPUP support URL)
   - `VITE_SUPPORT_WHATSAPP_URL` (official MN TOPUP WhatsApp URL)
5. Save changes and deploy. Enable auto-deploy if desired.

Do not put passwords, OTPs, payment PINs, service-account private keys or private credentials in GitHub. Firebase Web App config is intended for client apps; Firestore Rules must enforce access.

## Product and price verification
The default Free Fire catalogue is based on the reference screenshots supplied for this project. Check every amount, server, eligibility rule and price in the Admin panel/source before accepting orders. Some special categories are intentionally locked or inactive until their products and prices are confirmed. Do not sell unavailable or unverified items.

## Payment limitations — read before launch
The current checkout is a **manual payment request**. The owner adds bKash/Nagad numbers in Admin Panel → Payment Method Management, saves them, and turns each method ON or OFF independently. Enabled methods appear at checkout; disabled methods are hidden. Settings are stored in Firestore `paymentSettings/methods`. Checkout accepts a transaction reference and saves an order as Pending. It does not connect to bKash/Nagad APIs, verify a transfer, automatically debit a wallet or store customer money. Wallet Pay is not activated. An admin must independently verify payment before processing an order. Never ask customers for PIN, OTP, password or card security details. Real automatic payment requires an approved payment provider and trusted server-side verification.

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

## Admin payment method controls
After signing in with the owner account, open Store Control → Payment Method Management. Enter a bKash or Nagad number and choose Save number. Use Turn ON/OFF to control customer visibility. Remove clears the saved number and turns that method OFF. Publish the updated `firestore.rules` in Firebase Console; the rules include public read and owner-only write for `paymentSettings`.

## December 2026 layout and checkout corrections
- Rotating promotional banner at the top cycles through the available special-offer artwork every 5 seconds; users can also select a banner dot.
- Friday Offer is the first card in Special Offers and is only open on Fridays using Bangladesh time.
- Special Offers and Top-up Categories are kept in separate sections, with the original category cards in their own Top-up section.
- Completed Orders counter is placed immediately after the category-card sequence, before the remaining page sections.
- Checkout step 3 displays only the bKash/Nagad methods enabled in Admin Payment Method Management. The selected method carries into the payment confirmation step.
- A dedicated order-submitted confirmation appears after a successful Firebase order write.

Note: the application source was syntax-transpiled successfully. A full Vite production build was not completed in this environment because dependency installation timed out. Test the Render deployment and a real test order before accepting customer payments.

## Admin-managed payment and support settings
- bKash and Nagad settings are stored in Firestore `paymentSettings/methods` and listened to live by the storefront.
- WhatsApp number/link and Telegram link are stored in `storeSettings/support` and listened to live by the storefront.
- Admin can save, enable/disable, or clear the methods/contacts from the Store Control panel.
- Publish the included `firestore.rules` (the owner UID is already inserted) with the owner's Firebase Authentication UID. The same UID must be set as Render `VITE_ADMIN_UID`.
- Payment and support settings require Firestore access; a failed save displays the Firestore error in the UI.


## Order submission and duplicate transaction protection
The checkout writes the order and a SHA-256 transaction-reference claim in one Firestore transaction. Firestore rules require both writes to exist together, preventing reuse of the same normalized reference. Customer order history and the admin queue use real-time Firestore listeners. Publish the included `firestore.rules` (the owner UID is already inserted), and set the same UID in Render as `VITE_ADMIN_UID`. Manual bKash/Nagad verification is still required; the app does not verify payment with the provider.
