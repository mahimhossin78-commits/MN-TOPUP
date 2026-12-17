MN TOPUP - Live Feed Final Fix

এই Patch-এ শুধু src/main.jsx পরিবর্তন করা হয়েছে।

GitHub-এ Replace:
  src/main.jsx

অন্য কোনো ফাইল বা Firestore Rules পরিবর্তন করবেন না। আপনার বর্তমান Firestore Rules-এ publicOrderFeed path-এ Admin create/update/delete অনুমতি থাকতে হবে:

match /publicOrderFeed/{orderId} {
  allow read: if true;
  allow create, update, delete: if isAdmin();
}

পরিবর্তন:
- Admin order status ও public feed একই Firestore batch-এ save হয়।
- Completed/Rejected feed-এ Customer ID (UID-এর শেষ ৬ অক্ষর থেকে তৈরি সংক্ষিপ্ত ID), নাম, প্যাকেজ, মূল্য ও status থাকে।
- পুরোনো final orders backfill ও manual sync-এও Customer ID যুক্ত হয়।
- Public feed listener শুধু Completed/Rejected দেখায় এবং সর্বশেষ ৩০টি সারি দেখায়।

নোট: লাইভ Firebase credentials/প্রজেক্টে এখানে সংযোগ করে পরীক্ষা করা হয়নি। npm install নেটওয়ার্ক টাইমআউট হওয়ায় production build চালানো যায়নি। ZIP integrity ও source structural checks করা হয়েছে।
