# MN TOPUP

Premium responsive game top-up storefront starter using React + Vite, Firebase Authentication, Firestore, GitHub and Render Static Site.

## Included
- Responsive premium gaming storefront with animated hero, product cards and filters
- Firebase email/password registration and login (requires your Firebase config)
- Customer order submission and private order history using Firestore
- Admin-only product/order management UI protected by Firebase custom claim `admin: true`
- Firestore security rules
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
6. Create product documents in `products`. Example:
   `{ name: "100 Diamonds", game: "Free Fire", amount: "100 💎", price: 80, badge: "POPULAR", active: true }`
7. Admin access must be provisioned securely using Firebase Admin SDK from a trusted server or Cloud Function by setting the custom claim `{ "admin": true }`. Never set admin privileges from browser code. Sign out and sign in again after claim assignment.

Collections:
- `products/{productId}`: `name, game, amount, price, badge, active`
- `orders/{orderId}`: `uid, email, playerId, serverId, productId, productName, price, paymentMethod, transactionReference, status, createdAt`
- `users/{uid}`: `displayName, email, createdAt`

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
- Add your official logo, support contacts and verified package prices.
- Confirm game publisher/top-up partner rules and authorized assets.
- Configure Firebase and admin custom claims.
- Add server-side validation and payment verification before accepting real payments.
- Test all flows on mobile and desktop.
