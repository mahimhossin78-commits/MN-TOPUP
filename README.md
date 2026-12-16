# MN TOPUP

Premium responsive game top-up storefront starter using React + Vite, Firebase Authentication, Firestore, GitHub and Render Static Site.

## Included
- Responsive MN TOPUP storefront focused only on Free Fire (Bangladesh server)
- Premium image-card package layout grouped into Memberships / Pass and Diamond Top-Up
- Custom MN TOPUP logo and eight original package artworks
- Firebase email/password registration and login (requires your Firebase config)
- Customer order submission and private order history using Firestore
- Admin-only product/order management UI protected by Firebase custom claim `admin: true`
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
6. The built-in reference prices are: Weekly ৳158, Monthly ৳790, 25 Diamond ৳20, 50 Diamond ৳35, 115 Diamond ৳79, 240 Diamond ৳158, 1240 Diamond ৳800, and 2530 Diamond ৳1,610. A Level Up Pass image card is included, but its price is intentionally shown as “Price soon” because the reference page did not expose a verifiable price for it. Set its confirmed price before selling it. The reference page may change its prices; verify before accepting customer orders.
7. New custom packages added from the admin panel are saved with `custom: true` and `game: "Free Fire"`. The built-in reference packages remain fixed in the source code; older Firestore product documents are not allowed to overwrite them. Other games are filtered out of the customer catalogue.
8. Admin access must be provisioned securely using Firebase Admin SDK from a trusted server or Cloud Function by setting the custom claim `{ "admin": true }` on the owner account UID. Never set admin privileges from browser code or expose a service-account key in GitHub. Until that claim is set, the Admin panel is intentionally hidden and cannot open. After claim assignment, sign out and sign in again; the owner account menu will show **Admin panel**. Customers cannot see the panel or read other customers’ orders.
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
- Configure Firebase and admin custom claims.
- Add server-side validation and payment verification before accepting real payments.
- Test all flows on mobile and desktop.
