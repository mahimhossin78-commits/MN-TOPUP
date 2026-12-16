# MN TOPUP

Premium responsive game top-up storefront starter using React + Vite, Firebase Authentication, Firestore, GitHub and Render Static Site.

## Included
- Responsive MN TOPUP storefront focused only on Free Fire (Bangladesh server)
- Premium image-card package layout grouped into Memberships / Pass and Diamond Top-Up
- Custom MN TOPUP logo and original package artwork set reused across every package card
- Firebase email/password registration and login (requires your Firebase config)
- Customer order submission and private order history using Firestore
- Owner-only product/order management UI protected by a Firebase Auth UID allowlist
- Firestore security rules, including a public completed-order counter that does not expose customer order details
- Render Static Site configuration and GitHub-ready source
- Demo mode if Firebase configuration is absent

## Run locally
1. Install Node.js 20+.
2. Run `npm install`.
3. Copy `.env.example` to `.env` and fill in your Firebase Web App config.
4. Run `npm run dev`.
5. Run `npm run build` to verify production build.

Without Firebase config, the app is preview-only: login and order persistence are disabled. It does not create real accounts or accept payments.

## Firebase setup
1. Create a Firebase project at https://console.firebase.google.com/
2. Add a Web App and copy its config values into `.env`.
3. Enable Authentication > Sign-in method > Email/Password.
4. Create a Cloud Firestore database.
5. Publish the included `firestore.rules`.
6. The package list is based on the 16 December 2026 user-provided Dora Topup screenshots: Weekly ৳158, 2X Weekly ৳316, 3X Weekly ৳474, 5X Weekly ৳790, Monthly ৳790, 2X Monthly ৳1,580, 1 Weekly + 1 Monthly ৳948, 4 Weekly + 1 Monthly ৳1,422; Weekly Lite 1X ৳40, 2X ৳80, 3X ৳120, 5X ৳200; Level Up Level 6 ৳40, Level 10/15/20/25 ৳70 each, Level 30 ৳100, Full Level Up (1270 Diamond) ৳400; diamonds 25 ৳22, 50 ৳36, 115 ৳79, 240 ৳158, 355 ৳237, 480 ৳316, 505 ৳338, 610 ৳400, 850 ৳558, 1090 ৳716, 1240 ৳795, 2530 ৳1,590, 5060 ৳3,200, 10120 ৳6,400. Prices are transcribed from the supplied screenshots and must be reconfirmed before accepting payments because reference prices can change.
7. New custom packages added from the admin panel are saved with `custom: true` and `game: "Free Fire"`. The built-in reference packages remain fixed in the source code; older Firestore product documents are not allowed to overwrite them. Other games are filtered out of the customer catalogue.
8. Admin access uses a single-owner UID allowlist so this can be configured without paid Cloud Functions. Register the owner account in Firebase Authentication, copy that account UID, set `VITE_ADMIN_UID` to that exact UID in Render Environment, and replace `OWNER_FIREBASE_UID` in `firestore.rules` with the same UID before publishing the rules. Only that UID can access admin actions under the Firestore rules. Never put a password, service-account JSON, or private key in GitHub. After configuration, sign out and sign in again. The owner account menu will show **Admin panel**. Customers cannot read other customers’ orders.
9. After admin login, press **Sync completed order count** once. It counts actual orders with status `Completed` and saves only the public aggregate in `publicStats/orders`. Later status changes update that count automatically. The public counter never exposes order IDs, Player IDs, emails, or payment references.

Collections:
- `products/{productId}`: `name, game, amount, price, badge, active`
- `orders/{orderId}`: `uid, email, playerId, serverId, productId, productName, price, paymentMethod, transactionReference, status, createdAt`
- `users/{uid}`: `displayName, email, createdAt`
- `publicStats/orders`: `completedOrders, updatedAt` (public aggregate only; admin writes)

## Deploy to Render Free Static Site
1. Create a GitHub repository and upload all files from this folder.
2. In Render choose New + > Static Site and connect the repository.
3. Build command: `npm install && npm run build`
4. Publish directory: `dist`
5. Add all `VITE_FIREBASE_*` environment variables from `.env.example` in Render Environment.
6. Deploy. Render will rebuild after GitHub commits if auto-deploy is enabled.

The frontend Static Site does not sleep like a free Web Service. Firebase services remain subject to Spark-plan quotas and availability. This does not guarantee 100% uptime for every dependency.

## Payments and production safety
The checkout stores a manual transaction reference only. It does NOT collect or verify money and does NOT connect to bKash/Nagad APIs. Never request a PIN, OTP, account password or card security code. Do not mark an order paid based only on a user-entered reference. Real payment processing requires an approved provider integration and trusted server-side verification.

## Before launch
- Confirm the Level Up Pass price and update the product before launch. The artwork and card are already included.
- Verify the reference package prices and add your support contacts before launch.
- Confirm game publisher/top-up partner rules and authorized assets.
- Configure Firebase and the owner UID allowlist in Render Environment and Firestore Rules.
- Add server-side validation and payment verification before accepting real payments.
- Test all flows on mobile and desktop.

## Reference-inspired update (16 Dec 2026)
- Added category tiles based on the user's 17 Dora Topup screenshots: Weekly/Monthly, Weekly Lite, Level Up Pass, UID Top-Up BD, Like Top-Up, and Indonesia UID.
- Added Special Offer artwork cards: Guild Glory Bot, Premium User, and Friday Offer. Friday Offer is locked outside Friday.
- Like Top-Up and Indonesia UID are displayed as inactive reference categories because the supplied screenshots did not provide a confirmed package list/pricing for the requested Bangladesh-only Free Fire catalogue. Do not enable sales until the owner confirms the exact products and server eligibility.
- Updated the MN TOPUP logo glow animation and category/offer card motion.
- Fixed the `publicStats` Firestore rule to call `isAdmin()` correctly and constrained public product reads to active products.

## Admin access
The Admin Panel is intentionally hidden unless the signed-in Firebase user UID matches `VITE_ADMIN_UID`. Configure the same UID in Firestore Rules by replacing `OWNER_FIREBASE_UID` before publishing. The Firestore rules enforce the owner restriction; hiding the menu item alone is not security. This avoids requiring a paid Cloud Function for a single-owner setup.

## Verification status
Source files and ZIP contents were checked. A full Vite production build still needs to be run in an environment where npm dependencies can be installed; this update must not be described as production-build verified until `npm run build` completes successfully.
- Added screenshot-derived Free Fire Like packages (10), Indonesia UID packages (10), Guild Glory Bot packages (4), Premium User packages (4), and Friday Offer Weekly/Monthly entries (2).
- Premium User entries and Friday Offer entries are intentionally non-purchasable: the screenshots show Premium Unlock Required / Out of stock. Friday Offer card is also hidden from navigation on non-Friday days.
- The reference screenshots show Indonesia UID as a Free Fire server category; those products are separately labelled and should only be sold to eligible Indonesia-server accounts.
- Added screenshot-derived Free Fire Like packages (10), Indonesia UID packages (10), Guild Glory Bot packages (4), Premium User packages (4), and Friday Offer Weekly/Monthly entries (2).
- Premium User entries and Friday Offer entries are intentionally non-purchasable: the screenshots show Premium Unlock Required / Out of stock. Friday Offer card is also hidden from navigation on non-Friday days.
- Indonesia UID is labelled as a separate Free Fire server category; customers must use an eligible Indonesia-server account.


## Category-first storefront update (16 Dec 2026)
- Friday Limited Offer is displayed at the top of the page and only opens on Friday.
- Special event cards and Free Fire top-up category cards are displayed in the middle. Selecting a category opens a modal window containing that category's package list; selecting a package opens checkout.
- Completed Orders is moved to the bottom, after the store sections. The number is intended to come from the public Firestore aggregate, not a hard-coded demo count.
- Added a floating animated support bubble. Telegram and WhatsApp buttons remain disabled until the owner supplies the official MN TOPUP contact URLs; no unrelated personal contact details were copied.
- Admin package form now supports choosing a category. Admin can edit a package name and price; new custom packages are saved in Firestore. Admin access still requires a trusted Firebase Auth UID allowlist.
- `preview.html` is a static layout/interaction preview only. It is not the running React/Firebase app.

## Payment and wallet limitations
- Checkout remains a manual order request with a payment-method selection and transaction-reference field. It does not connect to bKash/Nagad, verify a transfer, or automatically deduct money.
- No real stored-value wallet or balance deduction is implemented. Firebase on a free plan is not a payment gateway. Do not collect or store PINs, OTPs, passwords, or card security details. Real payment processing requires a suitable approved provider and secure server-side verification, which is outside this free static-site build.
- Before launch, enter the actual business payment numbers and support URLs using a secure, owner-controlled configuration; do not publish personal credentials.

## Verification note
- JSX transpilation syntax check completed with no diagnostics.
- `npm install` timed out in this environment, so the Vite production build and live React preview could not be run. Do not claim the deployment is production-build verified.


### Owner-only admin setup (no Cloud Functions required)
1. Create/sign in with the owner account using Firebase Authentication > Users.
2. Copy the owner account UID.
3. In Render Environment, add `VITE_ADMIN_UID` with that UID.
4. In `firestore.rules`, replace `OWNER_FIREBASE_UID` with the same UID, then publish the rules.
5. Redeploy the site and sign in again. The Admin panel appears only for that owner UID.

The UID is an identifier, not a password. Firestore rules are the actual security boundary; hiding the button alone is not security.

## Owner configuration for support and manual payment display
Add these Render Environment variables only after confirming the official business details:
- `VITE_SUPPORT_TELEGRAM_URL`
- `VITE_SUPPORT_WHATSAPP_URL`
- `VITE_BKASH_NUMBER`
- `VITE_NAGAD_NUMBER`
These only display contact/payment details. The app does not verify transfers or debit a stored-value wallet.
