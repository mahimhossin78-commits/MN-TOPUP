import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, Search, ShoppingCart, UserRound, Menu, X, Zap, ShieldCheck,
  Headphones, ChevronDown, Gamepad2, Sparkles, CheckCircle2, Wallet,
  Package, LogOut, LayoutDashboard, Plus, Trash2, MessageCircle, Flame, BadgeCheck, Copy, ShoppingBag, RefreshCw
} from "lucide-react";
import {
  initializeApp
} from "firebase/app";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile,
  GoogleAuthProvider, signInWithPopup, sendPasswordResetEmail
} from "firebase/auth";
import {
  getFirestore, collection, addDoc, getDocs, getDoc, getCountFromServer, onSnapshot, query, where,
  serverTimestamp, doc, setDoc, updateDoc, deleteDoc, runTransaction, writeBatch
} from "firebase/firestore";
import "./style.css";

const env = import.meta.env;
const ADMIN_UID = env.VITE_ADMIN_UID || "tdrsMNSN34NtVDeK1TmFgEo4ynM2";
// MN TOPUP Firebase Web App config (public client configuration).
// Render environment variables can override these values if needed.
const firebaseConfig = {
  apiKey: env.VITE_FIREBASE_API_KEY || "AIzaSyAl93VIloh-LGEt7G0PrFfYRU7FnLGbweQ",
  authDomain: env.VITE_FIREBASE_AUTH_DOMAIN || "mn-topup-7a89c.firebaseapp.com",
  projectId: env.VITE_FIREBASE_PROJECT_ID || "mn-topup-7a89c",
  storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET || "mn-topup-7a89c.firebasestorage.app",
  messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID || "138544091631",
  appId: env.VITE_FIREBASE_APP_ID || "1:138544091631:web:93c328a373084f9041261a",
  measurementId: "G-JY8WSMLVRV"
};
const firebaseReady = Boolean(firebaseConfig.apiKey && firebaseConfig.projectId);
let auth = null, db = null;
if (firebaseReady) {
  const app = initializeApp(firebaseConfig);
  auth = getAuth(app);
  db = getFirestore(app);
}

const seedProducts = [
  {"id": "ffwm_weekly", "game": "Free Fire", "name": "Weekly", "amount": "Weekly", "price": 158, "category": "weekly-monthly", "badge": "MEMBERSHIP", "image": "/packages/weekly.webp"},
  {"id": "ffwm_weekly2", "game": "Free Fire", "name": "2X Weekly", "amount": "2X Weekly", "price": 316, "category": "weekly-monthly", "badge": "", "image": "/packages/weekly.webp"},
  {"id": "ffwm_weekly3", "game": "Free Fire", "name": "3X Weekly", "amount": "3X Weekly", "price": 474, "category": "weekly-monthly", "badge": "", "image": "/packages/weekly.webp"},
  {"id": "ffwm_weekly5", "game": "Free Fire", "name": "5X Weekly", "amount": "5X Weekly", "price": 790, "category": "weekly-monthly", "badge": "", "image": "/packages/weekly.webp"},
  {"id": "ffwm_monthly", "game": "Free Fire", "name": "Monthly", "amount": "Monthly", "price": 790, "category": "weekly-monthly", "badge": "MEMBERSHIP", "image": "/packages/monthly.webp"},
  {"id": "ffwm_monthly2", "game": "Free Fire", "name": "2X Monthly", "amount": "2X Monthly", "price": 1580, "category": "weekly-monthly", "badge": "", "image": "/packages/monthly.webp"},
  {"id": "ffwm_weeklymonthly", "game": "Free Fire", "name": "1 Weekly + 1 Monthly", "amount": "1 Weekly + 1 Monthly", "price": 948, "category": "weekly-monthly", "badge": "", "image": "/packages/weekly.webp"},
  {"id": "ffwm_weekly4monthly", "game": "Free Fire", "name": "4 Weekly + 1 Monthly", "amount": "4 Weekly + 1 Monthly", "price": 1422, "category": "weekly-monthly", "badge": "", "image": "/packages/weekly.webp"},
  {"id": "ffwl_1", "game": "Free Fire", "name": "1X Weekly Lite", "amount": "1X Weekly Lite", "price": 40, "category": "weekly-lite", "badge": "WEEKLY LITE", "image": "/packages/weekly.webp"},
  {"id": "ffwl_2", "game": "Free Fire", "name": "2X Weekly Lite", "amount": "2X Weekly Lite", "price": 80, "category": "weekly-lite", "badge": "WEEKLY LITE", "image": "/packages/weekly.webp"},
  {"id": "ffwl_3", "game": "Free Fire", "name": "3X Weekly Lite", "amount": "3X Weekly Lite", "price": 120, "category": "weekly-lite", "badge": "WEEKLY LITE", "image": "/packages/weekly.webp"},
  {"id": "ffwl_5", "game": "Free Fire", "name": "5X Weekly Lite", "amount": "5X Weekly Lite", "price": 200, "category": "weekly-lite", "badge": "WEEKLY LITE", "image": "/packages/weekly.webp"},
  {"id": "ffpass_6", "game": "Free Fire", "name": "Level Up Package - Level 6", "amount": "Level 6", "price": 40, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_10", "game": "Free Fire", "name": "Level Up Package - Level 10", "amount": "Level 10", "price": 70, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_15", "game": "Free Fire", "name": "Level Up Package - Level 15", "amount": "Level 15", "price": 70, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_20", "game": "Free Fire", "name": "Level Up Package - Level 20", "amount": "Level 20", "price": 70, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_25", "game": "Free Fire", "name": "Level Up Package - Level 25", "amount": "Level 25", "price": 70, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_30", "game": "Free Fire", "name": "Level Up Package - Level 30", "amount": "Level 30", "price": 100, "category": "level-up", "badge": "LEVEL UP PASS", "image": "/packages/level-up.webp"},
  {"id": "ffpass_full", "game": "Free Fire", "name": "Full Level Up (1270 Diamond)", "amount": "1270 Diamond", "price": 400, "category": "level-up", "badge": "FULL PASS", "image": "/packages/level-up.webp"},
  {"id": "ffdia_25", "game": "Free Fire", "name": "25 Diamond", "amount": "25 💎", "price": 22, "category": "diamonds", "badge": "", "image": "/packages/diamond-25.webp"},
  {"id": "ffdia_50", "game": "Free Fire", "name": "50 Diamond", "amount": "50 💎", "price": 36, "category": "diamonds", "badge": "POPULAR", "image": "/packages/diamond-50.webp"},
  {"id": "ffdia_115", "game": "Free Fire", "name": "115 Diamond", "amount": "115 💎", "price": 79, "category": "diamonds", "badge": "", "image": "/packages/diamond-115.webp"},
  {"id": "ffdia_240", "game": "Free Fire", "name": "240 Diamond", "amount": "240 💎", "price": 158, "category": "diamonds", "badge": "", "image": "/packages/diamond-240.webp"},
  {"id": "ffdia_355", "game": "Free Fire", "name": "355 Diamond", "amount": "355 💎", "price": 237, "category": "diamonds", "badge": "", "image": "/packages/diamond-115.webp"},
  {"id": "ffdia_480", "game": "Free Fire", "name": "480 Diamond", "amount": "480 💎", "price": 316, "category": "diamonds", "badge": "", "image": "/packages/diamond-240.webp"},
  {"id": "ffdia_505", "game": "Free Fire", "name": "505 Diamond", "amount": "505 💎", "price": 338, "category": "diamonds", "badge": "", "image": "/packages/diamond-115.webp"},
  {"id": "ffdia_610", "game": "Free Fire", "name": "610 Diamond", "amount": "610 💎", "price": 400, "category": "diamonds", "badge": "", "image": "/packages/diamond-240.webp"},
  {"id": "ffdia_850", "game": "Free Fire", "name": "850 Diamond", "amount": "850 💎", "price": 558, "category": "diamonds", "badge": "", "image": "/packages/diamond-1240.webp"},
  {"id": "ffdia_1090", "game": "Free Fire", "name": "1090 Diamond", "amount": "1090 💎", "price": 716, "category": "diamonds", "badge": "", "image": "/packages/diamond-1240.webp"},
  {"id": "ffdia_1240", "game": "Free Fire", "name": "1240 Diamond", "amount": "1240 💎", "price": 795, "category": "diamonds", "badge": "", "image": "/packages/diamond-1240.webp"},
  {"id": "ffdia_2530", "game": "Free Fire", "name": "2530 Diamond", "amount": "2530 💎", "price": 1590, "category": "diamonds", "badge": "", "image": "/packages/diamond-2530.webp"},
  {"id": "ffdia_5060", "game": "Free Fire", "name": "5060 Diamond", "amount": "5060 💎", "price": 3200, "category": "diamonds", "badge": "", "image": "/packages/diamond-2530.webp"},
  {"id": "ffdia_10120", "game": "Free Fire", "name": "10120 Diamond", "amount": "10120 💎", "price": 6400, "category": "diamonds", "badge": "", "image": "/packages/diamond-2530.webp"}
  ,{"id":"fflike_200","game":"Free Fire","name":"200 Likes · Instant Delivery","amount":"200 Likes","price":25,"category":"likes","badge":"INSTANT","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_400","game":"Free Fire","name":"400 Likes · 2 Days","amount":"400 Likes","price":50,"category":"likes","badge":"2 DAYS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_600","game":"Free Fire","name":"600 Likes · 3 Days","amount":"600 Likes","price":75,"category":"likes","badge":"3 DAYS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_1400","game":"Free Fire","name":"1400 Likes · 7 Days","amount":"1400 Likes","price":215,"category":"likes","badge":"7 DAYS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_3000","game":"Free Fire","name":"3000 Likes · 15 Days","amount":"3000 Likes","price":435,"category":"likes","badge":"15 DAYS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_6000","game":"Free Fire","name":"6000 Likes · 1 Month","amount":"6000 Likes","price":825,"category":"likes","badge":"1 MONTH","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_12000","game":"Free Fire","name":"12000 Likes · 2 Months","amount":"12000 Likes","price":1575,"category":"likes","badge":"2 MONTHS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_18000","game":"Free Fire","name":"18000 Likes · 3 Months","amount":"18000 Likes","price":2325,"category":"likes","badge":"3 MONTHS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_36000","game":"Free Fire","name":"36000 Likes · 6 Months","amount":"36000 Likes","price":4500,"category":"likes","badge":"6 MONTHS","image":"/categories/like-topup.jpg"}
  ,{"id":"fflike_73000","game":"Free Fire","name":"73000 Likes · 1 Year","amount":"73000 Likes","price":8900,"category":"likes","badge":"1 YEAR","image":"/categories/like-topup.jpg"}
  ,{"id":"ffindo_5","game":"Free Fire","name":"5 Diamond (Indonesia)","amount":"5 💎 · Indo UID","price":10,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_50","game":"Free Fire","name":"50 Diamond (Indonesia)","amount":"50 💎 · Indo UID","price":65,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_70","game":"Free Fire","name":"70 Diamond (Indonesia)","amount":"70 💎 · Indo UID","price":90,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_140","game":"Free Fire","name":"140 Diamond (Indonesia)","amount":"140 💎 · Indo UID","price":180,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_355","game":"Free Fire","name":"355 Diamond (Indonesia)","amount":"355 💎 · Indo UID","price":445,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_720","game":"Free Fire","name":"720 Diamond (Indonesia)","amount":"720 💎 · Indo UID","price":890,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_7290","game":"Free Fire","name":"7290 Diamond (Indonesia)","amount":"7290 💎 · Indo UID","price":8740,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_bp","game":"Free Fire","name":"BP Card (Indonesia)","amount":"BP Card · Indo UID","price":418,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_weekly","game":"Free Fire","name":"Weekly (Indonesia)","amount":"Weekly · Indo UID","price":255,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffindo_monthly","game":"Free Fire","name":"Monthly (Indonesia)","amount":"Monthly · Indo UID","price":800,"category":"indonesia","badge":"INDONESIA UID","image":"/categories/indonesia-uid.jpg"}
  ,{"id":"ffguild_4","game":"Free Fire","name":"4 Glory Bot","amount":"4 Glory Bot","price":139,"category":"guild-glory","badge":"GUILD GLORY","image":"/categories/guild-glory.jpg"}
  ,{"id":"ffguild_8","game":"Free Fire","name":"8 Glory Bot","amount":"8 Glory Bot","price":278,"category":"guild-glory","badge":"GUILD GLORY","image":"/categories/guild-glory.jpg"}
  ,{"id":"ffguild_12","game":"Free Fire","name":"12 Glory Bot","amount":"12 Glory Bot","price":417,"category":"guild-glory","badge":"GUILD GLORY","image":"/categories/guild-glory.jpg"}
  ,{"id":"ffguild_16","game":"Free Fire","name":"16 Glory Bot","amount":"16 Glory Bot","price":556,"category":"guild-glory","badge":"GUILD GLORY","image":"/categories/guild-glory.jpg"}
  ,{"id":"ffpremium_25","game":"Free Fire","name":"Premium User · 25 Diamond","amount":"25 💎","price":18,"category":"premium-user","badge":"PREMIUM ONLY","image":"/categories/premium-user.jpg","locked":true}
  ,{"id":"ffpremium_weekly","game":"Free Fire","name":"Premium User · Weekly","amount":"Weekly","price":153,"category":"premium-user","badge":"PREMIUM ONLY","image":"/categories/premium-user.jpg","locked":true}
  ,{"id":"ffpremium_monthly","game":"Free Fire","name":"Premium User · Monthly","amount":"Monthly","price":760,"category":"premium-user","badge":"PREMIUM ONLY","image":"/categories/premium-user.jpg","locked":true}
  ,{"id":"ffpremium_lite","game":"Free Fire","name":"Premium User · Weekly Lite","amount":"Weekly Lite","price":38,"category":"premium-user","badge":"PREMIUM ONLY","image":"/categories/premium-user.jpg","locked":true}
  ,{"id":"fffriday_weekly","game":"Free Fire","name":"Friday Offer · Weekly","amount":"Weekly","price":152,"category":"friday-offer","badge":"FRIDAY ONLY","image":"/categories/friday-offer.jpg","locked":false}
  ,{"id":"fffriday_monthly","game":"Free Fire","name":"Friday Offer · Monthly","amount":"Monthly","price":760,"category":"friday-offer","badge":"FRIDAY ONLY","image":"/categories/friday-offer.jpg","locked":false}
];
const money = value => `৳${Number(value || 0).toLocaleString("en-BD")}`;

function App() {
  const [user,setUser] = useState(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState("login");
  const [menuOpen,setMenuOpen] = useState(false);
  const [profileDrawer,setProfileDrawer] = useState(false);
  const [profileTab,setProfileTab] = useState("account");
  const [search,setSearch] = useState("");
  const [products,setProducts] = useState(seedProducts);
  const [cart,setCart] = useState([]);
  const [orders,setOrders] = useState([]);
  const [completedCount,setCompletedCount] = useState(0);
  const [rejectedCount,setRejectedCount] = useState(0);
  const [publicOrderActivity,setPublicOrderActivity] = useState([]);
  const [activityRefreshing,setActivityRefreshing] = useState(false);
  const [checkoutOpen,setCheckoutOpen] = useState(false);
  const [detailOpen,setDetailOpen] = useState(false);
  const [selectedPackage,setSelectedPackage] = useState(null);
  const [adminOpen,setAdminOpen] = useState(false);
  const [selectedCategory,setSelectedCategory] = useState(null);
  const [supportOpen,setSupportOpen] = useState(false);
  const [supportSettings,setSupportSettings] = useState({whatsappNumber:"",whatsappUrl:"",telegramUrl:"",enabled:true});
  const [supportDraft,setSupportDraft] = useState({whatsappNumber:"",whatsappUrl:"",telegramUrl:"",enabled:true});
  const [flowStep,setFlowStep] = useState(2);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [displayName,setDisplayName] = useState("");
  const [playerId,setPlayerId] = useState("");
  const [serverId,setServerId] = useState("");
  const [paymentMethod,setPaymentMethod] = useState("bKash");
  const [paymentSettings,setPaymentSettings] = useState({bKash:{number:"",enabled:false},Nagad:{number:"",enabled:false}});
  const [paymentDraft,setPaymentDraft] = useState({bKash:"",Nagad:""});
  const [transactionReference,setTransactionReference] = useState("");
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState("");
  const [bannerIndex,setBannerIndex] = useState(0);
  const [orderSuccess,setOrderSuccess] = useState(false);
  // Friday offers follow Bangladesh time, even if a visitor's device uses another timezone.
  const isFriday = new Intl.DateTimeFormat("en-US", { weekday: "short", timeZone: "Asia/Dhaka" }).format(new Date()) === "Fri";

  const notify = message => { setToast(message); window.setTimeout(()=>setToast(""),3600); };
  const copyPaymentNumber = async () => {
    const number = String(paymentSettings[paymentMethod]?.number || "").trim();
    if (!number) return notify("এই পেমেন্ট নম্বরটি এখনো সেট করা হয়নি।");
    try {
      await navigator.clipboard.writeText(number);
      notify(`${paymentMethod} নম্বর কপি হয়েছে।`);
    } catch {
      notify("কপি করা যায়নি। নম্বরটি হাতে কপি করুন।");
    }
  };
  const promoBanners = [
    {title:"FRIDAY OFFER",subtitle:"Special Friday-only deals",image:"/categories/friday-offer.jpg",category:"friday-offer"},
    {title:"PREMIUM USER",subtitle:"Explore premium packages",image:"/categories/premium-user.jpg",category:"premium-user"},
    {title:"GUILD GLORY",subtitle:"Guild service packages",image:"/categories/guild-glory.jpg",category:"guild-glory"},
    {title:"LEVEL UP PASS",subtitle:"Choose your level package",image:"/categories/level-up-pass.jpg",category:"level-up"}
  ];
  useEffect(()=>{ const timer=window.setInterval(()=>setBannerIndex(i=>(i+1)%promoBanners.length),5000); return ()=>window.clearInterval(timer); },[]);

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, async current => {
      setUser(current);
      if (!current) { setIsAdmin(false); setOrders([]); return; }
      const adminUser = current.uid === ADMIN_UID;
      setIsAdmin(adminUser);
    });
  },[]);

  // Keep customer history and the owner's order queue live in real time.
  useEffect(() => {
    if (!db || !user) { setOrders([]); return undefined; }
    const ordersQuery = isAdmin
      ? query(collection(db,"orders"))
      : query(collection(db,"orders"),where("uid","==",user.uid));
    const stopOrders = onSnapshot(ordersQuery, snapshot => {
      const next = snapshot.docs.map(item=>({id:item.id,...item.data()}));
      next.sort((a,b) => {
        const at = a.createdAt?.toMillis ? a.createdAt.toMillis() : new Date(a.createdAt || 0).getTime();
        const bt = b.createdAt?.toMillis ? b.createdAt.toMillis() : new Date(b.createdAt || 0).getTime();
        return bt-at;
      });
      setOrders(next);
    }, error => {
      console.error("Live order listener failed:",error);
      notify(`Orders could not load: ${error.message}`);
    });
    return () => stopOrders();
  },[user,isAdmin]);

  // Automatically backfill older Completed/Rejected orders when the owner signs in.
  // The public counter and public list must use the same final-order dataset.
  useEffect(() => {
    if (!db || !isAdmin) return undefined;
    let cancelled = false;
    (async () => {
      try {
        const snapshot = await getDocs(collection(db,"orders"));
        const finalOrders = snapshot.docs
          .map(item => ({id:item.id,...item.data()}))
          .filter(order => order.status === "Completed" || order.status === "Rejected");
        for (let i=0; i<finalOrders.length; i+=400) {
          const batchRows = finalOrders.slice(i,i+400);
          await Promise.all(batchRows.map(order => setDoc(doc(db,"publicOrderFeed",order.id),{
            customerId:`MN-${String(order.uid || order.userId || order.id).slice(-6).toUpperCase()}`,
            customerName:String(order.customerName || order.displayName || "MN TOPUP Customer").slice(0,40),
            productName:String(order.productName || order.packageName || "Free Fire Top-up").slice(0,90),
            price:Number(order.price ?? order.amount ?? 0),
            status:order.status,
            createdAt:order.createdAt || serverTimestamp(),
            updatedAt:order.updatedAt || order.createdAt || serverTimestamp()
          },{merge:true})));
        }
        if (!cancelled) console.info(`Public activity backfill complete: ${finalOrders.length} final orders.`);
      } catch (error) {
        console.error("Automatic public activity backfill failed:",error);
        if (!cancelled) notify(`Public order list sync failed: ${error.message}`);
      }
    })();
    return () => { cancelled = true; };
  },[isAdmin]);

  // Public, privacy-safe activity feed: only display name, package, amount and final status.
  // Never expose email, phone, Player ID, transaction reference or customer UID here.
  useEffect(() => {
    if (!db) return undefined;
    return onSnapshot(collection(db,"publicOrderFeed"), snapshot => {
      const rows = snapshot.docs.map(item=>({id:item.id,...item.data()}))
        .filter(row => row.status === "Completed" || row.status === "Rejected");
      rows.sort((a,b) => {
        const at = a.updatedAt?.toMillis ? a.updatedAt.toMillis() : new Date(a.updatedAt || a.createdAt || 0).getTime();
        const bt = b.updatedAt?.toMillis ? b.updatedAt.toMillis() : new Date(b.updatedAt || b.createdAt || 0).getTime();
        return bt-at;
      });
      setPublicOrderActivity(rows);
      setCompletedCount(rows.filter(row=>row.status==="Completed").length);
      setRejectedCount(rows.filter(row=>row.status==="Rejected").length);
    }, error => console.warn("Public order activity listener failed:",error.message));
  },[]);

  useEffect(() => {
    if (!db) return;
    getDocs(query(collection(db,"products"),where("active","==",true))).then(snapshot => {
      if (!snapshot.empty) {
        const firestoreProducts = snapshot.docs.map(item=>({id:item.id,...item.data()})).filter(p=>p.active !== false && p.game === "Free Fire").map(p=>({...p,category:p.category || "diamonds",image:p.image || "/packages/diamond-50.webp"}));
        const overrides = new Map(firestoreProducts.map(p=>[p.id,p]));
        const mergedSeeds = seedProducts.filter(p=>!overrides.has(p.id) || overrides.get(p.id).active !== false).map(p=>({...p,...(overrides.get(p.id)||{})}));
        const extras = firestoreProducts.filter(p=>!seedProducts.some(seed=>seed.id===p.id));
        setProducts([...mergedSeeds,...extras]);
      }
    }).catch(error=>console.warn("Using sample catalog:",error.message));
    const stopPaymentSettings = onSnapshot(doc(db,"paymentSettings","methods"), snapshot => {
      const data=snapshot.exists()?snapshot.data():{};
      const next={bKash:{number:String(data.bKash?.number||""),enabled:Boolean(data.bKash?.enabled)},Nagad:{number:String(data.Nagad?.number||""),enabled:Boolean(data.Nagad?.enabled)}};
      setPaymentSettings(next); setPaymentDraft({bKash:next.bKash.number,Nagad:next.Nagad.number});
    }, error=>console.warn("Could not listen to payment settings:",error.message));
    const stopSupportSettings = onSnapshot(doc(db,"storeSettings","support"), snapshot => {
      const data=snapshot.exists()?snapshot.data():{};
      const next={whatsappNumber:String(data.whatsappNumber||""),whatsappUrl:String(data.whatsappUrl||""),telegramUrl:String(data.telegramUrl||""),enabled:data.enabled!==false};
      setSupportSettings(next); setSupportDraft(next);
    }, error=>console.warn("Could not listen to support settings:",error.message));
    return () => { stopPaymentSettings(); stopSupportSettings(); };
  },[]);

  const activePaymentMethods = ["bKash","Nagad"].filter(method=>paymentSettings[method].enabled && paymentSettings[method].number.trim());
  useEffect(()=>{ if(activePaymentMethods.length && !activePaymentMethods.includes(paymentMethod)) setPaymentMethod(activePaymentMethods[0]); },[paymentSettings]);

  const shownProducts = useMemo(()=>products.filter(p=>p.game === "Free Fire" &&
    `${p.name} ${p.amount}`.toLowerCase().includes(search.toLowerCase())
  ),[products,search]);
  const total = cart.reduce((sum,item)=>sum+Number(item.price),0);
  const completedSpend = orders.filter(o=>o.status === "Completed").reduce((sum,o)=>sum+Number(o.price||0),0);
  const ranks = [
    {name:"Bronze",min:0,max:100}, {name:"Silver",min:101,max:1000},
    {name:"Gold",min:1001,max:5000}, {name:"Platinum",min:5001,max:10000},
    {name:"Diamond",min:10001,max:25000}, {name:"Heroic",min:25001,max:50000},
    {name:"Master",min:50001,max:100000}, {name:"Grand Master",min:100001,max:Infinity}
  ];
  const currentRankIndex = ranks.reduce((found,r,i)=>completedSpend>=r.min?i:found,0);
  const currentRank = ranks[currentRankIndex];
  const nextRank = ranks[currentRankIndex+1];
  const premiumUnlocked = completedSpend >= 5001;
  const packageGroups = [
    {id:"weekly-monthly",eyebrow:"01 / MEMBERSHIPS",title:"Weekly & Monthly",items:shownProducts.filter(p=>p.category==="weekly-monthly")},
    {id:"weekly-lite",eyebrow:"02 / WEEKLY LITE",title:"Weekly Lite",items:shownProducts.filter(p=>p.category==="weekly-lite")},
    {id:"level-up",eyebrow:"03 / LEVEL UP PASS",title:"Level Up Pass",items:shownProducts.filter(p=>p.category==="level-up")},
    {id:"diamonds",eyebrow:"04 / DIAMOND TOP-UP",title:"Diamond Packages",items:shownProducts.filter(p=>p.category==="diamonds")},
    {id:"likes",eyebrow:"05 / FREE FIRE PROFILE",title:"Like Packages",items:shownProducts.filter(p=>p.category==="likes")},
    {id:"indonesia",eyebrow:"06 / INDONESIA UID",title:"Indonesia Server Packages",items:shownProducts.filter(p=>p.category==="indonesia")},
    {id:"guild-glory",eyebrow:"07 / GUILD SERVICE",title:"Guild Glory Bot",items:shownProducts.filter(p=>p.category==="guild-glory")},
    {id:"premium-user",eyebrow:"08 / PREMIUM ACCESS",title:"Premium User Packages",items:shownProducts.filter(p=>p.category==="premium-user")},
    {id:"friday-offer",eyebrow:"09 / FRIDAY ONLY",title:"Friday Offer",items:shownProducts.filter(p=>p.category==="friday-offer")}
  ];

  function authErrorMessage(error) {
    const code = error?.code || "";
    const messages = {
      "auth/invalid-credential": "ইমেইল অথবা পাসওয়ার্ড সঠিক নয়। আবার চেষ্টা করুন।",
      "auth/wrong-password": "পাসওয়ার্ড সঠিক নয়। সঠিক পাসওয়ার্ড দিয়ে চেষ্টা করুন।",
      "auth/user-not-found": "এই ইমেইলে কোনো অ্যাকাউন্ট পাওয়া যায়নি।",
      "auth/invalid-email": "সঠিক ইমেইল ঠিকানা লিখুন।",
      "auth/too-many-requests": "অনেকবার চেষ্টা করা হয়েছে। কিছুক্ষণ পরে আবার চেষ্টা করুন।",
      "auth/network-request-failed": "ইন্টারনেট সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।",
      "auth/popup-closed-by-user": "Google লগইন বাতিল করা হয়েছে।",
      "auth/popup-blocked": "ব্রাউজার পপ-আপ ব্লক করেছে। পপ-আপ অনুমতি দিয়ে আবার চেষ্টা করুন.",
      "auth/account-exists-with-different-credential": "এই ইমেইল অন্য লগইন পদ্ধতিতে নিবন্ধিত। ইমেইল-পাসওয়ার্ড দিয়ে প্রবেশ করুন।"
    };
    return messages[code] || "লগইন করা যায়নি। তথ্য যাচাই করে আবার চেষ্টা করুন।";
  }

  async function handleGoogleSignIn() {
    if (!auth) return notify("Firebase configuration পাওয়া যায়নি।");
    setBusy(true);
    try {
      const provider = new GoogleAuthProvider();
      provider.setCustomParameters({ prompt: "select_account" });
      await signInWithPopup(auth, provider);
      notify("Google দিয়ে সফলভাবে লগইন হয়েছে।");
      setAuthOpen(false);
    } catch (error) { notify(authErrorMessage(error)); }
    finally { setBusy(false); }
  }

  async function handlePasswordReset() {
    if (!auth) return notify("Firebase configuration পাওয়া যায়নি।");
    if (!email.trim()) return notify("পাসওয়ার্ড রিসেট লিংক পেতে আগে Email address লিখুন।");
    setBusy(true);
    try {
      await sendPasswordResetEmail(auth, email.trim());
      notify("পাসওয়ার্ড রিসেট লিংক আপনার ইমেইলে পাঠানো হয়েছে। Inbox/Spam দেখুন।");
    } catch (error) { notify(authErrorMessage(error)); }
    finally { setBusy(false); }
  }

  async function handleAuth(event) {
    event.preventDefault();
    if (!auth) return notify("Firebase is not configured. Add your Firebase web-app settings first.");
    setBusy(true);
    try {
      if (authMode==="register") {
        const result = await createUserWithEmailAndPassword(auth,email,password);
        if (displayName.trim()) await updateProfile(result.user,{displayName:displayName.trim()});
        if (db) await setDoc(doc(db,"users",result.user.uid),{uid:result.user.uid,displayName:displayName.trim(),email,createdAt:serverTimestamp()});
        notify("Account created successfully.");
      } else {
        await signInWithEmailAndPassword(auth,email,password);
        notify("Welcome back.");
      }
      setAuthOpen(false); setPassword("");
    } catch(error) { notify(error.message); }
    finally { setBusy(false); }
  }

  async function submitOrder(event) {
    event.preventDefault();
    if (!user) { setAuthOpen(true); setAuthMode("login"); return notify("Please sign in before ordering."); }
    if (!cart.length) return;
    if (!playerId.trim()) return notify("Enter your Player ID.");
    if (!paymentSettings[paymentMethod]?.enabled || !paymentSettings[paymentMethod]?.number.trim()) return notify("This payment method is currently unavailable.");
    if (!transactionReference.trim()) return notify("Enter the transaction reference after payment.");
    if (!db) return notify("Connect Firebase to submit and save real orders.");
    setBusy(true);
    try {
      const rawReference = transactionReference.trim();
      const normalizedReference = rawReference.replace(/\s+/g,"").toUpperCase();
      const digest = await crypto.subtle.digest("SHA-256",new TextEncoder().encode(normalizedReference));
      const claimId = Array.from(new Uint8Array(digest),byte=>byte.toString(16).padStart(2,"0")).join("");
      const orderRef = doc(collection(db,"orders"));
      const claimRef = doc(db,"transactionClaims",claimId);
      const order = {
        uid:user.uid,email:user.email || "",customerName:(user.displayName || "MN TOPUP Customer").trim().slice(0,40),playerId:playerId.trim(),serverId:serverId.trim(),
        productId:cart.map(item=>item.id).join(","),productName:cart.map(item=>item.name).join(", "),
        price:total,paymentMethod,transactionReference:rawReference,transactionClaimId:claimId,
        status:"Pending",createdAt:serverTimestamp()
      };
      await runTransaction(db,async transaction => {
        const claimSnap = await transaction.get(claimRef);
        if (claimSnap.exists()) throw new Error("এই Transaction ID আগে ব্যবহার করা হয়েছে। নতুন ও সঠিক Transaction ID দিন।");
        transaction.set(orderRef,order);
        transaction.set(claimRef,{uid:user.uid,orderId:orderRef.id,createdAt:serverTimestamp()});
      });
      setCart([]);setCheckoutOpen(false);setPlayerId("");setServerId("");setTransactionReference("");
      setOrderSuccess(true);
      notify("Order submitted successfully. Status: Pending.");
    } catch(error) {
      console.error("Order submission failed:",error);
      const message = error.code === "permission-denied"
        ? "Firebase Rules অনুমতি দেয়নি। নতুন Firestore Rules Publish করুন এবং Admin UID মিলিয়ে দেখুন।"
        : (error.message || "অর্ডার জমা হয়নি। ইন্টারনেট ও Firebase সংযোগ পরীক্ষা করে আবার চেষ্টা করুন।");
      notify(message);
    }
    finally { setBusy(false); }
  }

  async function adminAddProduct(event) {
    event.preventDefault();
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const ref = doc(collection(db,"products"));
      const imageByCategory={"weekly-monthly":"/packages/weekly.webp","weekly-lite":"/packages/weekly.webp","level-up":"/packages/level-up.webp","diamonds":"/packages/diamond-50.webp","likes":"/categories/like-topup.jpg","indonesia":"/categories/indonesia-uid.jpg","guild-glory":"/categories/guild-glory.jpg","premium-user":"/categories/premium-user.jpg","friday-offer":"/categories/friday-offer.jpg"};
      const item={name:data.name,game:"Free Fire",category:data.category||"diamonds",image:imageByCategory[data.category]||"/packages/diamond-50.webp",amount:data.amount || data.name,price:Number(data.price),badge:data.badge || "",active:true,custom:true};
      await setDoc(ref,item);
      setProducts(current=>[...current,{id:ref.id,...item}]);
      form.reset(); notify("Product added.");
    } catch(error) { notify(error.message); }
  }

  async function adminSavePaymentSettings(method, enabled, overrideNumber) {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    const number = String(overrideNumber === undefined ? (paymentDraft[method] || "") : overrideNumber).trim();
    if (enabled && !number) return notify(`Enter the ${method} number before turning it on.`);
    try {
      await setDoc(doc(db,"paymentSettings","methods"), {[method]: {number, enabled: Boolean(enabled)}}, {merge:true});
      setPaymentSettings(current => ({...current, [method]: {number, enabled:Boolean(enabled)}}));
      setPaymentDraft(current => ({...current, [method]:number}));
      if (enabled) setPaymentMethod(method);
      notify(`${method} ${enabled ? "turned ON" : "settings saved"}.`);
    } catch(error) {
      console.error("Payment settings save failed:", error);
      notify(`Could not save ${method}: ${error.message}`);
    }
  }

  async function adminSaveSupportSettings(nextSettings) {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    const next = {
      whatsappNumber:String(nextSettings.whatsappNumber || "").trim(),
      whatsappUrl:String(nextSettings.whatsappUrl || "").trim(),
      telegramUrl:String(nextSettings.telegramUrl || "").trim(),
      enabled:Boolean(nextSettings.enabled)
    };
    try {
      await setDoc(doc(db,"storeSettings","support"), next);
      setSupportSettings(next);
      setSupportDraft(next);
      notify("Support settings saved.");
    } catch(error) {
      console.error("Support settings save failed:", error);
      notify(`Could not save support settings: ${error.message}`);
    }
  }

  async function adminUpdateOrder(orderId,status) {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    const orderRef = doc(db,"orders",orderId);
    const feedRef = doc(db,"publicOrderFeed",orderId);
    try {
      const orderSnap = await getDoc(orderRef);
      if (!orderSnap.exists()) throw new Error("Order not found in Firestore.");
      const orderData = orderSnap.data();
      const batch = writeBatch(db);
      batch.update(orderRef,{status,updatedAt:serverTimestamp()});

      if (status === "Completed" || status === "Rejected") {
        const customerKey = String(orderData.uid || orderData.userId || orderId);
        batch.set(feedRef,{
          customerId:`MN-${customerKey.slice(-6).toUpperCase()}`,
          customerName:String(orderData.customerName || orderData.displayName || orderData.email?.split("@")[0] || "MN TOPUP Customer").slice(0,40),
          productName:String(orderData.productName || orderData.packageName || "Free Fire Top-up").slice(0,90),
          price:Number(orderData.price ?? orderData.amount ?? 0),
          status,
          createdAt:orderData.createdAt || serverTimestamp(),
          updatedAt:serverTimestamp()
        },{merge:true});
      } else {
        batch.delete(feedRef);
      }

      // Order status and public feed change together: no half-saved update.
      await batch.commit();
      setOrders(current=>current.map(o=>o.id===orderId?{...o,status}:o));
      notify(status === "Completed" || status === "Rejected"
        ? `Order ${status}: public Recent Orders list updated.`
        : `Order status updated to ${status}. It is hidden from public Recent Orders.`);
    } catch(error) {
      console.error("Admin order update/public feed sync failed:",error);
      notify(`Order/feed update failed: ${error.code || "error"} — ${error.message}. Check Firestore Rules and Admin UID.`);
    }
  }

  async function syncCompletedCount() {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    try {
      const snapshot = await getDocs(collection(db,"orders"));
      const finalOrders = snapshot.docs.map(item=>({id:item.id,...item.data()})).filter(order=>order.status === "Completed" || order.status === "Rejected");
      // Backfill older final orders into the privacy-safe public feed.
      for (let i=0;i<finalOrders.length;i+=350) {
        await Promise.all(finalOrders.slice(i,i+350).map(order=>setDoc(doc(db,"publicOrderFeed",order.id),{
          customerId:`MN-${String(order.uid || order.userId || order.id).slice(-6).toUpperCase()}`,
          customerName:String(order.customerName || order.displayName || "MN TOPUP Customer").slice(0,40),
          productName:String(order.productName || order.packageName || "Free Fire Top-up").slice(0,90),
          price:Number(order.price ?? order.amount ?? 0),status:order.status,
          createdAt:order.createdAt || serverTimestamp(),updatedAt:serverTimestamp()
        })));
      }
      const completed=finalOrders.filter(order=>order.status==="Completed").length;
      const rejected=finalOrders.filter(order=>order.status==="Rejected").length;
      setCompletedCount(completed); setRejectedCount(rejected);
      notify(`Public activity refreshed: ${completed} completed, ${rejected} rejected.`);
    } catch(error) { notify(error.message); }
  }

  async function adminEditProduct(product) {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    const nextName=window.prompt("Package name",product.name); if(nextName===null) return;
    const nextPrice=window.prompt("Price in BDT",String(product.price)); if(nextPrice===null) return;
    const price=Number(nextPrice); if(!nextName.trim()||!Number.isFinite(price)||price<=0) return notify("Enter a valid package name and price.");
    try { const next={...product,name:nextName.trim(),amount:nextName.trim(),price,active:true,game:"Free Fire"}; await setDoc(doc(db,"products",product.id),next,{merge:true}); setProducts(current=>current.map(p=>p.id===product.id?next:p)); notify("Package updated."); }
    catch(error){notify(error.message);}
  }

  async function adminDeleteProduct(productId) {
    if (!isAdmin || !db) return notify("Owner account and Firebase are required.");
    if (!products.find(p=>p.id===productId)?.custom) return notify("Default reference packages are fixed in the site code.");
    try { await deleteDoc(doc(db,"products",productId)); setProducts(current=>current.filter(p=>p.id!==productId)); notify("Product deleted."); }
    catch(error) { notify(error.message); }
  }

  async function logout() {
    if (auth) await signOut(auth);
    setUser(null);setIsAdmin(false);setAdminOpen(false);notify("Signed out.");
  }

  return <div className="app">
    <div className="notice-board"><span className="notice-live"><i/> NOTICE BOARD</span><div className="notice-track"><span>সব সময় সার্ভার অন আছে • MN TOPUP-এর নতুন অফার ও অর্ডার আপডেট এখানে দেখুন • নিরাপদে অর্ডার করুন</span></div><span className="notice-tag">LIVE UPDATE</span></div>
    <header className="header">
      <a className="brand" href="#"><img className="brand-logo" src="/mn-topup-logo.svg" alt="MN TOPUP logo"/><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a>
      <nav className={menuOpen?"nav nav-open":"nav"}>
        <a href="#categories" onClick={()=>setMenuOpen(false)}>Free Fire</a><a href="#categories" onClick={()=>setMenuOpen(false)}>Offers</a><a href="#steps" onClick={()=>setMenuOpen(false)}>How it works</a><a href="#support" onClick={()=>setMenuOpen(false)}>Support</a>
      </nav>
      <div className="header-actions">
        <button className="cart-icon" onClick={()=>setCheckoutOpen(true)} aria-label="Open cart"><ShoppingCart size={18}/><i>{cart.length}</i></button>
        {user ? <div className="account-wrap"><button className="account-btn" onClick={()=>{setProfileDrawer(true);setAdminOpen(false)}}><UserRound size={16}/><span>{user.displayName || user.email?.split("@")[0]}</span><ChevronDown size={14}/></button></div> :
          <button className="sign-btn" onClick={()=>{setAuthMode("login");setAuthOpen(true)}}><UserRound size={16}/> Sign in</button>}
        <button className="mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="promo-slider" aria-label="Special offers banner">
        <img src={promoBanners[bannerIndex].image} alt={promoBanners[bannerIndex].title}/>
        <div className="promo-shade"><span className="eyebrow">MN TOPUP · SPECIAL OFFERS</span><h2>{promoBanners[bannerIndex].title}</h2><p>{promoBanners[bannerIndex].subtitle}</p><button className="btn-primary" onClick={()=>{const c=promoBanners[bannerIndex].category;if(c==="friday-offer"&&!isFriday){notify("Friday Offer is available only on Fridays.");return;}if(c==="premium-user"&&(!user||!premiumUnlocked)){notify(user?"Premium User packages unlock at Platinum rank (৳5,001 completed spend).":"Sign in to check your Premium rank.");return;}setSelectedCategory(c)}}>Explore Offer <ArrowRight size={16}/></button></div>
        <div className="promo-dots">{promoBanners.map((b,i)=><button key={b.category} aria-label={`Show ${b.title}`} className={i===bannerIndex?"active":""} onClick={()=>setBannerIndex(i)}/>)}</div>
      </section>

      <section className="hero hero-clean">
        <div className="hero-grid"></div><div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"></span> THE NEXT LEVEL STARTS HERE</div>
          <h1>POWER UP.<br/><em>PLAY ON.</em></h1>
          <p>Free Fire Bangladesh top-ups and memberships. Choose a category, select a package and track your order.</p>
          <div className="hero-actions"><a className="btn-primary" href="#categories">Explore packages <ArrowRight size={17}/></a><a className="btn-quiet" href="#steps">How it works <ArrowRight size={15}/></a></div>
          <div className="hero-metrics"><div><b>Free Fire</b><span>BD Server packages</span></div><div><b>{seedProducts.length} Packs</b><span>Available options</span></div></div>
        </div>
      </section>

      <section className="benefits"><div><ShieldCheck/><span><b>Account-first orders</b><small>Orders linked to your account</small></span></div><div><Zap/><span><b>Simple checkout</b><small>Clear steps, less friction</small></span></div><div><Headphones/><span><b>Customer support</b><small>Telegram & WhatsApp support</small></span></div><div><BadgeCheck/><span><b>Order tracking</b><small>See your latest status</small></span></div></section>

      <section className="category-showcase" id="categories" aria-label="Free Fire categories">
        <div className="category-heading"><div><div className="eyebrow">SPECIAL OFFERS & TOP-UP EVENTS</div><h2>Choose your <em>category</em></h2><p>Open a card to view every package inside that category.</p></div><span className="category-count">FREE FIRE ONLY</span></div>
        <div className="event-grid">
          <button className="event-card" onClick={()=>{if(!isFriday){notify("Friday Offer is available only on Fridays.");return;}setSelectedCategory("friday-offer")}}><img src="/categories/friday-offer.jpg" alt="Friday Offer"/><span><b>Friday Offer</b><small>{isFriday?"Available today":"Opens on Friday only"}</small></span><ArrowRight/></button>
          <button className="event-card" onClick={()=>{if(!user){setAuthMode("login");setAuthOpen(true);notify("Sign in to check your Premium rank.");return;}if(!premiumUnlocked){notify("Premium User packages unlock at Platinum rank (৳5,001 completed spend).");return;}setSelectedCategory("premium-user")}}><img src="/categories/premium-user.jpg" alt="Premium User"/><span><b>Premium User</b><small>{premiumUnlocked?"Unlocked for your rank":"Unlock at Platinum · ৳5,001"}</small></span><ArrowRight/></button>
          <button className="event-card" onClick={()=>setSelectedCategory("guild-glory")}><img src="/categories/guild-glory.jpg" alt="Guild Glory"/><span><b>Guild Glory Bot</b><small>Guild service packages</small></span><ArrowRight/></button>
          <button className="event-card" onClick={()=>setSelectedCategory("level-up")}><img src="/categories/level-up-pass.jpg" alt="Level Up Pass"/><span><b>Level Up Pass</b><small>Level-based offers</small></span><ArrowRight/></button>
        </div>
        <div className="category-heading topup-heading"><div><div className="eyebrow">TOP-UP CATEGORIES</div><h2>Browse <em>packages</em></h2></div></div>
        <div className="category-grid">
          <button className="category-tile" onClick={()=>setSelectedCategory("weekly-monthly")}><img src="/categories/weekly-monthly.jpg" alt="Weekly and Monthly"/><span><b>Weekly / Monthly</b><small>Membership packages</small></span><ArrowRight/></button>
          <button className="category-tile" onClick={()=>setSelectedCategory("weekly-lite")}><img src="/categories/weekly-lite.jpg" alt="Weekly Lite"/><span><b>Weekly Lite</b><small>Lite membership</small></span><ArrowRight/></button>
          <button className="category-tile" onClick={()=>setSelectedCategory("level-up")}><img src="/categories/level-up-pass.jpg" alt="Level Up Pass"/><span><b>Level Up Pass</b><small>Level-based packages</small></span><ArrowRight/></button>
          <button className="category-tile" onClick={()=>setSelectedCategory("diamonds")}><img src="/categories/uid-topup-bd.jpg" alt="UID Topup Bangladesh"/><span><b>UID Top-Up · BD</b><small>Diamond packages</small></span><ArrowRight/></button>
          <button className="category-tile" onClick={()=>setSelectedCategory("likes")}><img src="/categories/like-topup.jpg" alt="Like Topup"/><span><b>Like Top-Up</b><small>Profile like packages</small></span><ArrowRight/></button>
          <button className="category-tile" onClick={()=>setSelectedCategory("indonesia")}><img src="/categories/indonesia-uid.jpg" alt="Indonesia UID"/><span><b>Indonesia UID</b><small>Indonesia server packages</small></span><ArrowRight/></button>
        </div>
      </section>

      <section className="public-activity completed-after-cards" aria-live="polite">
        <div className="public-activity-head">
          <div className="public-activity-title">
            <span className="public-activity-icon"><ShoppingBag size={27}/></span>
            <div><h2>Recent Orders</h2><span className="public-live-caption"><i/> Live <span className="live-wave"><i/><i/><i/><i/></span></span></div>
          </div>
          <button className={`activity-refresh ${activityRefreshing?"is-refreshing":""}`} type="button" aria-label="Refresh recent orders" title="Refresh recent orders" disabled={activityRefreshing} onClick={async()=>{if(!db)return;setActivityRefreshing(true);try{const snap=await getDocs(collection(db,"publicOrderFeed"));const rows=snap.docs.map(item=>({id:item.id,...item.data()})).filter(row=>row.status==="Completed"||row.status==="Rejected");rows.sort((a,b)=>{const at=a.updatedAt?.toMillis?a.updatedAt.toMillis():new Date(a.updatedAt||a.createdAt||0).getTime();const bt=b.updatedAt?.toMillis?b.updatedAt.toMillis():new Date(b.updatedAt||b.createdAt||0).getTime();return bt-at;});setPublicOrderActivity(rows);setCompletedCount(rows.filter(row=>row.status==="Completed").length);setRejectedCount(rows.filter(row=>row.status==="Rejected").length);}catch(error){notify(`Refresh failed: ${error.message}`);}finally{setActivityRefreshing(false);}}}><RefreshCw size={22}/></button>
        </div>
        <div className="public-order-stats"><div><small>COMPLETED</small><b>{completedCount.toLocaleString("en-BD")}</b></div><div><small>REJECTED</small><b>{rejectedCount.toLocaleString("en-BD")}</b></div><div><small>TOTAL FINAL</small><b>{(completedCount+rejectedCount).toLocaleString("en-BD")}</b></div></div>
        <div className="public-activity-list" aria-label="Recent orders list">{publicOrderActivity.length ? publicOrderActivity.map((item,index)=><article className="public-activity-row" key={item.id} style={{"--order-index":index}}><span className="public-order-avatar">{String(item.customerName||"C").trim().charAt(0).toUpperCase()}</span><div className="public-order-person"><b>{item.customerName || "MN TOPUP Customer"}</b><small>Customer ID: {item.customerId || `MN-${String(item.id).slice(-6).toUpperCase()}`} · Package: {item.productName || "Free Fire Top-up"}</small></div><strong>{money(item.price)}</strong><span className={`public-order-status ${String(item.status).toLowerCase()}`}>{item.status === "Completed" ? "✓ Completed" : "✕ Rejected"}</span></article>) : <div className="public-activity-empty">এখনো কোনো অর্ডার Completed বা Rejected হয়নি। অর্ডারের স্ট্যাটাস আপডেট হলে এখানে লাইভ দেখাবে।</div>}</div>
        <div className="public-activity-foot">প্রতিটি চূড়ান্ত অর্ডারে কাস্টমার আইডি, নাম, প্যাকেজ, মূল্য ও Completed/Rejected স্ট্যাটাস দেখানো হয়।</div>
      </section>
      {user&&<section className="section recent-orders" id="orders"><div className="section-title"><div><div className="eyebrow">YOUR ACCOUNT · LIVE</div><h2>Recent <em>Orders</em></h2></div><button className="btn-quiet" onClick={()=>{setProfileDrawer(true);setProfileTab("orders")}}>View all <ArrowRight size={15}/></button></div>{orders.length?<div className="recent-order-list">{orders.slice(0,8).map(order=><article className="recent-order-item" key={order.id}><div className="recent-order-mark"><Package size={18}/></div><div className="recent-order-info"><b>{order.productName}</b><small>{order.id.slice(0,10)} · {order.playerId?`Player ID: ${order.playerId}`:"Order"}</small></div><strong>{money(order.price)}</strong><span className={`recent-status ${String(order.status||"Pending").toLowerCase()}`}>{order.status||"Pending"}</span></article>)}</div>:<div className="empty">You haven't placed an order yet.</div>}</section>}
      {user&&profileDrawer&&<div className="profile-backdrop" onMouseDown={e=>e.target===e.currentTarget&&setProfileDrawer(false)}><aside className="profile-drawer"><button className="profile-close" onClick={()=>setProfileDrawer(false)}><X/></button><div className="profile-drawer-head"><div className="profile-avatar"><UserRound size={27}/></div><div><b>{user.displayName||user.email?.split("@")[0]}</b><small>{user.email}</small><span className="profile-verified"><BadgeCheck size={13}/> Account active</span></div></div><nav className="profile-menu">{[{id:"account",label:"My Account",icon:<LayoutDashboard size={17}/>},{id:"orders",label:"My Orders",icon:<Package size={17}/>},{id:"codes",label:"My Codes",icon:<BadgeCheck size={17}/>},{id:"transactions",label:"My Transaction",icon:<Wallet size={17}/>},{id:"add",label:"Add Money",icon:<Plus size={17}/>},{id:"contact",label:"Contact Us",icon:<MessageCircle size={17}/>},{id:"support",label:"Support",icon:<Headphones size={17}/>}].map(item=><button key={item.id} className={profileTab===item.id?"active":""} onClick={()=>setProfileTab(item.id)}>{item.icon}{item.label}<ArrowRight size={14}/></button>)}{isAdmin&&<button onClick={()=>{setProfileDrawer(false);document.getElementById("admin")?.scrollIntoView({behavior:"smooth"})}}><LayoutDashboard size={17}/>Admin Panel<ArrowRight size={14}/></button>}<button onClick={logout}><LogOut size={17}/>Logout</button></nav><div className="profile-drawer-content">{profileTab==="account"&&<><div className="profile-summary-card"><span className="eyebrow">CURRENT RANK</span><h2>{currentRank.name}</h2><b>{money(completedSpend)} completed spend</b><div className="rank-progress"><i style={{width:`${nextRank?Math.min(100,((completedSpend-currentRank.min)/(nextRank.min-currentRank.min))*100):100}%`}}/></div><small>{nextRank?`${money(Math.max(0,nextRank.min-completedSpend))} more to ${nextRank.name}`:"Highest rank unlocked"}</small></div><div className="profile-stats"><div><b>{orders.length}</b><small>Orders</small></div><div><b>{orders.filter(o=>o.status==="Completed").length}</b><small>Completed</small></div><div><b>{money(completedSpend)}</b><small>Total spend</small></div></div><div className="rank-journey"><h3>Rank Journey</h3>{ranks.map((rank,i)=><div className={`rank-line ${i===currentRankIndex?"current":""}`} key={rank.name}><span>{i+1}</span><div><b>{rank.name}</b><small>{rank.min.toLocaleString("en-BD")} – {Number.isFinite(rank.max)?rank.max.toLocaleString("en-BD"):"∞"} Tk</small></div><em>{i<currentRankIndex?"Unlocked":i===currentRankIndex?"Current":"Locked"}</em></div>)}</div></>}{profileTab==="orders"&&<><h3>My Orders</h3>{orders.length?orders.map(o=><div className="drawer-list-row" key={o.id}><b>{o.productName}</b><span>{money(o.price)} · {o.status}</span></div>):<p className="muted">No orders yet.</p>}</>}{profileTab==="codes"&&<><h3>My Codes</h3><p className="muted">আপনার জন্য কোনো কোড ইস্যু করা হয়নি।</p></>}{profileTab==="transactions"&&<><h3>My Transaction</h3><p className="muted">আপনার অর্ডারের পেমেন্ট রেফারেন্স অর্ডার হিস্টরিতে সংরক্ষিত থাকে।</p>{orders.map(o=><div className="drawer-list-row" key={o.id}><b>{o.paymentMethod||"Payment"}</b><span>{o.transactionReference||"—"} · {o.status}</span></div>)}</>}{profileTab==="add"&&<><div className="wallet-coming-soon"><span className="wallet-coming-icon"><Wallet size={24}/></span><div><h3>Add Money</h3><b>COMING SOON</b></div></div><p className="muted">Wallet ও Add Money সুবিধা আপাতত বন্ধ রাখা হয়েছে। বর্তমানে কেউ ওয়ালেটে টাকা যোগ করতে পারবে না। নিরাপদ পেমেন্ট ব্যবস্থা চালু হলে Admin থেকে এটি সক্রিয় করা হবে।</p></>}{profileTab==="contact"&&<><h3>Contact Us</h3><p className="muted">সাপোর্টের জন্য নিচের Support অপশন ব্যবহার করুন।</p></>}{profileTab==="support"&&<><h3>Support</h3>{supportSettings.enabled&&<div className="support-drawer-links">{supportSettings.whatsappUrl&&<a href={supportSettings.whatsappUrl} target="_blank" rel="noreferrer">WhatsApp Support</a>}{supportSettings.telegramUrl&&<a href={supportSettings.telegramUrl} target="_blank" rel="noreferrer">Telegram Support</a>}</div>}</>}</div><button className="profile-signout" onClick={logout}><LogOut size={16}/> Sign out</button></aside></div>}

      {selectedCategory&&<div className="overlay category-overlay" onMouseDown={e=>e.target===e.currentTarget&&setSelectedCategory(null)}><div className="modal category-modal"><button className="close" onClick={()=>setSelectedCategory(null)}><X/></button><div className="eyebrow">MN TOPUP / FREE FIRE</div><h2>{({"weekly-monthly":"Weekly / Monthly","weekly-lite":"Weekly Lite","level-up":"Level Up Pass","diamonds":"UID Top-Up · BD","likes":"Like Top-Up","indonesia":"Indonesia UID","guild-glory":"Guild Glory Bot","premium-user":"Premium User","friday-offer":"Friday Limited Offer"})[selectedCategory]}</h2><p className="muted">Select a package below to continue to checkout.</p>
        {selectedCategory==="friday-offer"&&!isFriday?<div className="empty">This limited offer opens on Fridays only.</div>:<div className="modal-products">{shownProducts.filter(p=>p.category===selectedCategory).map((p,index)=><article className="product" key={p.id} style={{"--i":index}}><div className="product-art ff"><img src={p.image||"/packages/diamond-50.webp"} alt={`${p.name} artwork`}/><span className="game-label">FREE FIRE</span>{p.badge&&<span className="badge">{p.badge}</span>}</div><div className="product-body"><b>{p.name}</b><small>{p.amount}</small><div className="product-bottom"><strong>{money(p.price)}</strong><button disabled={p.locked===true||(selectedCategory==="premium-user"&&!premiumUnlocked)} onClick={()=>{setSelectedPackage(p);setCart([p]);setPlayerId("");setFlowStep(2);setDetailOpen(true);setSelectedCategory(null)}}>{p.locked||(selectedCategory==="premium-user"&&!premiumUnlocked)?<X size={14}/>:<ArrowRight size={15}/>} {p.locked?"Unavailable":(selectedCategory==="premium-user"&&!premiumUnlocked)?"Locked":"Select"}</button></div></div></article>)}</div>}
        {shownProducts.filter(p=>p.category===selectedCategory).length===0&&selectedCategory!=="friday-offer"&&<div className="empty">No packages in this category yet.</div>}
      </div></div>}

      {detailOpen&&selectedPackage&&<div className="overlay product-flow-overlay" onMouseDown={e=>e.target===e.currentTarget&&setDetailOpen(false)}><div className="modal product-flow-modal"><button className="close" onClick={()=>setDetailOpen(false)}><X/></button><div className="product-flow-head"><div className="eyebrow">MN TOPUP / FREE FIRE TOP-UP</div><h2>{selectedPackage.name}</h2><p>Choose your recharge package, enter your Player ID and continue to payment.</p></div><div className="product-flow-grid"><section className="flow-panel recharge-panel"><h3><i>1</i> Selected Recharge</h3><div className="selected-recharge"><b>{selectedPackage.name}</b><strong>{money(selectedPackage.price)}</strong></div><button type="button" className="btn-outline" onClick={()=>{setDetailOpen(false);setSelectedCategory(selectedPackage.category)}}>Change package</button></section><div className="flow-side"><section className="flow-panel account-panel"><h3><i>2</i> Account Info</h3><label>{selectedPackage.category==="guild-glory"?"Guild ID":"Player ID"}<input value={playerId} onChange={e=>setPlayerId(e.target.value)} placeholder={selectedPackage.category==="guild-glory"?"Enter your Guild ID":"Enter your Free Fire Player ID"}/></label><label>Server / Zone ID <small>Optional</small><input value={serverId} onChange={e=>setServerId(e.target.value)} placeholder="Enter if required"/></label><p className="flow-hint">Please check your Player ID carefully before continuing.</p><button type="button" className="btn-primary wide" onClick={()=>{if(!playerId.trim()){notify("Enter your Player ID first.");return;}setFlowStep(3)}}>Continue to payment <ArrowRight size={16}/></button></section>{flowStep>=3&&<section className="flow-panel payment-choice-panel"><h3><i>3</i> Select Payment Method</h3><div className="payment-choice-grid">{activePaymentMethods.length?activePaymentMethods.map(method=><button type="button" key={method} className={paymentMethod===method?"payment-choice selected":"payment-choice"} onClick={()=>setPaymentMethod(method)}><span className={`payment-mark ${method==="bKash"?"bkash-logo":"nagad-logo"}`}>{method}</span><b>{method}</b><small>{paymentSettings[method].number}</small>{paymentMethod===method&&<CheckCircle2 size={15}/>}</button>):<p className="warning">No payment method is enabled. Please contact support.</p>}</div><div className="payment-instructions"><b>{paymentMethod} · Send Money</b><div className="payment-number-line"><span>{paymentSettings[paymentMethod]?.number||"Not available"}</span><button type="button" onClick={copyPaymentNumber} disabled={!paymentSettings[paymentMethod]?.number}><Copy size={14}/> Copy</button></div><ol><li>{paymentMethod} অ্যাপ খুলে Send Money নির্বাচন করুন।</li><li>উপরের নম্বরটি কপি করে পেস্ট করুন।</li><li>প্যাকেজের সঠিক পরিমাণ <b>{money(selectedPackage.price)}</b> পাঠান।</li><li>পেমেন্ট সফল হলে Transaction ID নিচের ঘরে লিখুন।</li><li>সব তথ্য মিলিয়ে অর্ডার Submit করুন।</li></ol><small>PIN, OTP বা পাসওয়ার্ড কাউকে দেবেন না।</small></div><div className="flow-total"><span>Selected package</span><b>{money(selectedPackage.price)}</b></div><button className="btn-primary wide" onClick={()=>{if(!playerId.trim()){notify("Enter your Player ID first.");return;}if(!activePaymentMethods.includes(paymentMethod)){notify("Select an available payment method.");return;}setCart([selectedPackage]);setDetailOpen(false);setCheckoutOpen(true)}}>Buy Now <ArrowRight size={16}/></button></section>}</div></div><section className="flow-rules"><h3><ShieldCheck size={16}/> Rules &amp; Conditions</h3><ul><li>শুধুমাত্র সঠিক Free Fire Player ID / Server তথ্য দিয়ে অর্ডার করুন।</li><li>ভুল Player ID দিলে টপ-আপ সম্পন্ন না হওয়ার ঝুঁকি থাকবে।</li><li>পেমেন্ট করার আগে নির্বাচিত প্যাকেজ ও মোট টাকা মিলিয়ে নিন।</li><li>অর্ডার জমা হলে My Orders থেকে স্ট্যাটাস দেখুন; সমস্যা হলে MN TOPUP Support-এ যোগাযোগ করুন।</li><li>কোনো অবস্থাতেই PIN, OTP বা অ্যাকাউন্ট পাসওয়ার্ড দেবেন না।</li></ul></section></div></div>}

      <section className="section steps" id="steps"><div className="center-title"><div className="eyebrow">EASY AS 1, 2, 3</div><h2>Top up in <em>three steps</em></h2><p>Choose a package, enter your player details and track your order.</p></div><div className="step-grid"><article><span>01</span><div className="step-icon"><Gamepad2/></div><h3>Choose a category</h3><p>Open a category card and select your package.</p></article><article><span>02</span><div className="step-icon"><Wallet/></div><h3>Enter order details</h3><p>Enter your Free Fire Player ID and payment reference.</p></article><article><span>03</span><div className="step-icon"><CheckCircle2/></div><h3>Track your order</h3><p>Sign in to see the latest order status.</p></article></div></section>

      {user&&<section className="section order-section" id="order-history-legacy"><div className="section-title"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Order <em>history</em></h2></div></div>{orders.length?<div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>Player ID: {order.playerId} · {order.id}</small></div><strong>{money(order.price)}</strong><span className="status">{order.status}</span></div>)}</div>:<div className="empty">You haven't placed an order yet.</div>}</section>}

      {isAdmin&&<section className="section admin-section" id="admin"><div className="section-title"><div><div className="eyebrow">ADMIN ACCESS VERIFIED</div><h2>Store <em>control</em></h2></div></div><p className="admin-note">Owner access is verified by the Firebase Auth UID allowlist. Changes below are protected by Firestore rules.</p><form className="admin-add" onSubmit={adminAddProduct}><input name="name" required placeholder="Free Fire package name"/><input name="amount" placeholder="Amount label"/><input name="price" type="number" min="1" required placeholder="Price ৳"/><select name="category"><option value="diamonds">Diamonds</option><option value="weekly-monthly">Weekly / Monthly</option><option value="weekly-lite">Weekly Lite</option><option value="level-up">Level Up Pass</option><option value="likes">Like Top-Up</option><option value="indonesia">Indonesia UID</option><option value="guild-glory">Guild Glory</option><option value="premium-user">Premium User</option></select><input name="badge" placeholder="Badge (optional)"/><button className="btn-primary">Add Free Fire pack <Plus size={15}/></button></form><div className="payment-admin"><h3 className="admin-subtitle">Payment Method Management</h3><p className="admin-note">Add or change payment numbers, then turn each method ON or OFF. Disabled methods are hidden at checkout.</p>{["bKash","Nagad"].map(method=><div className="payment-admin-row" key={method}><div className="payment-admin-title"><b>{method}</b><span className={paymentSettings[method].enabled?"payment-state on":"payment-state"}>{paymentSettings[method].enabled?"ON":"OFF"}</span></div><input aria-label={`${method} payment number`} value={paymentDraft[method]} onChange={e=>setPaymentDraft(current=>({...current,[method]:e.target.value}))} placeholder={`Enter ${method} number`}/><div className="payment-admin-actions"><button type="button" className="btn-primary" onClick={()=>adminSavePaymentSettings(method,paymentSettings[method].enabled)}>Save number</button><button type="button" className="btn-outline" onClick={()=>adminSavePaymentSettings(method,!paymentSettings[method].enabled)}>{paymentSettings[method].enabled?"Turn OFF":"Turn ON"}</button><button type="button" className="btn-outline" onClick={()=>{setPaymentDraft(current=>({...current,[method]:""}));adminSavePaymentSettings(method,false,"");}}>Remove</button></div></div>)}</div><div className="payment-admin support-admin"><h3 className="admin-subtitle">Support Settings</h3><p className="admin-note">Add or change WhatsApp and Telegram contacts here. Changes save to Firebase.</p><label>WhatsApp number<input value={supportDraft.whatsappNumber} onChange={e=>setSupportDraft(v=>({...v,whatsappNumber:e.target.value}))} placeholder="8801XXXXXXXXX"/></label><label>WhatsApp link (optional)<input value={supportDraft.whatsappUrl} onChange={e=>setSupportDraft(v=>({...v,whatsappUrl:e.target.value}))} placeholder="https://wa.me/8801XXXXXXXXX"/></label><label>Telegram link<input value={supportDraft.telegramUrl} onChange={e=>setSupportDraft(v=>({...v,telegramUrl:e.target.value}))} placeholder="https://t.me/your_username"/></label><label className="support-enable"><input type="checkbox" checked={supportDraft.enabled} onChange={e=>setSupportDraft(v=>({...v,enabled:e.target.checked}))}/> Enable support links</label><div className="payment-admin-actions"><button type="button" className="btn-primary" onClick={()=>adminSaveSupportSettings(supportDraft)}>Save support settings</button><button type="button" className="btn-outline" onClick={()=>adminSaveSupportSettings({whatsappNumber:"",whatsappUrl:"",telegramUrl:"",enabled:false})}>Remove all</button></div></div><button className="btn-outline" type="button" onClick={syncCompletedCount}>Sync completed order count</button><div className="admin-products">{products.map(p=><div key={p.id}><span><b>{p.name}</b><small>{p.game} · {money(p.price)}</small></span><div className="admin-product-actions"><button onClick={()=>adminEditProduct(p)} aria-label="Edit package" title="Edit package"><Plus size={15}/></button><button onClick={()=>adminDeleteProduct(p.id)} aria-label="Delete product" disabled={!p.custom} title={p.custom?"Delete custom package":"Default package"}><Trash2 size={15}/></button></div></div>)}</div><h3 className="admin-subtitle">Customer orders</h3><div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>{order.email} · Player ID {order.playerId}</small></div><strong>{money(order.price)}</strong><select value={order.status} onChange={e=>adminUpdateOrder(order.id,e.target.value)}><option>Pending</option><option>Processing</option><option>Confirmed</option><option>Completed</option><option>Rejected</option><option>Cancelled</option></select></div>)}</div></section>}

      <section className="support" id="support"><div className="support-symbol"><Headphones/></div><div><div className="eyebrow">WE'RE HERE TO HELP</div><h2>Need a hand? <em>Talk to us.</em></h2><p>Choose Telegram or WhatsApp from the floating support button.</p></div><button className="btn-primary" onClick={()=>setSupportOpen(true)}>Open support <MessageCircle size={17}/></button></section>
    </main>
    <footer className="footer"><a className="brand" href="#"><img className="brand-logo" src="/mn-topup-logo.svg" alt="MN TOPUP logo"/><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a><p>© {new Date().getFullYear()} MN TOPUP. All rights reserved.</p><div><a href="#games">Games</a><a href="#steps">How it works</a><a href="#support">Support</a></div></footer>

    {cart.length>0&&<div className="cart-bar"><span>{cart.length} item(s) · <b>{money(total)}</b></span><button onClick={()=>{if(selectedPackage){setDetailOpen(true)}else if(cart[0]){setSelectedPackage(cart[0]);setDetailOpen(true)}else setCheckoutOpen(true)}}>Checkout <ArrowRight size={16}/></button></div>}

    {authOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setAuthOpen(false)}><div className="modal"><button className="close" onClick={()=>setAuthOpen(false)}><X/></button><div className="modal-logo"><Zap fill="currentColor"/></div><div className="eyebrow">MN TOPUP ACCOUNT</div><h2>{authMode==="login"?"Welcome back":"Create account"}</h2><p className="muted">{authMode==="login"?"Sign in to access your order history.":"Create an account to place and track orders."}</p><form onSubmit={handleAuth} className="form">{authMode==="register"&&<label>Full name<input required value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>Password<input required minLength="6" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label><button className="btn-primary wide" disabled={busy}>{busy?"Please wait...":authMode==="login"?"Sign in":"Create account"} <ArrowRight size={16}/></button></form>{authMode==="login"&&<><button type="button" className="btn-outline wide google-login" disabled={busy} onClick={handleGoogleSignIn}><span className="google-g">G</span> Continue with Google</button><button type="button" className="switch forgot-password" disabled={busy} onClick={handlePasswordReset}>পাসওয়ার্ড ভুলে গেছেন? পাসওয়ার্ড রিসেট করুন</button></>}<button className="switch" onClick={()=>setAuthMode(authMode==="login"?"register":"login")}>{authMode==="login"?"New customer? Create an account":"Already registered? Sign in"}</button>{!firebaseReady&&<p className="warning">Demo preview: add Firebase configuration to activate real login and database features.</p>}</div></div>}

    {checkoutOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setCheckoutOpen(false)}><div className="modal checkout"><button className="close" onClick={()=>setCheckoutOpen(false)}><X/></button><div className="eyebrow">STEP 4 / INSTANT PAYMENT</div><h2>Confirm your <em>payment</em></h2><p className="muted">Check the payment number and send the exact amount using your selected method.</p><div className="checkout-lines">{cart.map((item,index)=><div key={index}><span>{item.name}</span><b>{money(item.price)}</b><button onClick={()=>setCart(c=>c.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div>)}</div><div className="total"><span>Total</span><b>{money(total)}</b></div><form onSubmit={submitOrder} className="form"><div className="checkout-account-summary"><span>Player / Guild ID</span><b>{playerId || "Not entered"}</b>{serverId&&<small>Server / Zone: {serverId}</small>}</div>{activePaymentMethods.length===0?<p className="warning">No payment method is available right now. Please contact support.</p>:<><label>Payment method<select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}>{activePaymentMethods.map(method=><option key={method}>{method}</option>)}</select></label><div className="payment-instructions"><b><span className={paymentMethod==="bKash"?"method-logo bkash-logo":"method-logo nagad-logo"}>{paymentMethod}</span> {paymentMethod} · Send Money</b><div className="payment-number-line"><span>{paymentSettings[paymentMethod]?.number||"Not available"}</span><button type="button" onClick={copyPaymentNumber} disabled={!paymentSettings[paymentMethod]?.number}><Copy size={14}/> Copy</button></div><ol><li>{paymentMethod} অ্যাপে Send Money নির্বাচন করুন।</li><li>নম্বরটি কপি করে পেস্ট করুন।</li><li>ঠিক <b>{money(total)}</b> টাকা পাঠান।</li><li>পেমেন্ট সফল হলে Transaction ID সংগ্রহ করে নিচে লিখুন।</li></ol><small>PIN, OTP বা পাসওয়ার্ড দেবেন না। পেমেন্ট স্বয়ংক্রিয়ভাবে যাচাই হয় না; Admin যাচাই করবেন।</small></div><label>Transaction ID / TrxID <small>পেমেন্টের পর আবশ্যক</small><input required value={transactionReference} onChange={e=>setTransactionReference(e.target.value)} placeholder="এখানে Transaction ID লিখুন" autoComplete="off"/></label><p className="warning">Manual payment request: an admin must verify the transaction before processing. Never share your PIN, OTP or account password.</p><button className="btn-primary wide" disabled={busy||!cart.length||!activePaymentMethods.includes(paymentMethod)}>{busy?"Submitting...":`Submit order · ${money(total)}`} <ArrowRight size={16}/></button></>}</form></div></div>}

    {orderSuccess&&<div className="overlay"><div className="modal order-success-modal"><div className="success-check"><CheckCircle2 size={42}/></div><div className="eyebrow">MN TOPUP · ORDER RECEIVED</div><h2>Order <em>Submitted!</em></h2><p>Your order has been received and is now Pending. You can track its status from My Orders.</p><button className="btn-primary wide" onClick={()=>setOrderSuccess(false)}>Continue <ArrowRight size={16}/></button></div></div>}

    <div className="floating-support-wrap">{supportOpen&&<div className="support-pop"><b>MN TOPUP Support</b>{supportSettings.enabled&&supportSettings.telegramUrl?<a href={supportSettings.telegramUrl} target="_blank" rel="noreferrer"><MessageCircle size={16}/> Telegram</a>:<button type="button" disabled><MessageCircle size={16}/> Telegram · link not set</button>}{supportSettings.enabled&&(supportSettings.whatsappUrl||supportSettings.whatsappNumber)?<a href={supportSettings.whatsappUrl || `https://wa.me/${supportSettings.whatsappNumber.replace(/\D/g,"")}`} target="_blank" rel="noreferrer"><MessageCircle size={16}/> WhatsApp</a>:<button type="button" disabled><MessageCircle size={16}/> WhatsApp · link not set</button>}<small>Official support links are owner-configured.</small></div>}<button className="floating-support" onClick={()=>setSupportOpen(v=>!v)} aria-label="Open support"><Headphones size={25}/><i></i></button></div>
    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}<button onClick={()=>setToast("")}><X size={14}/></button></div>}
    <div className="mode-note">{firebaseReady?"Firebase configured":"Preview mode — Firebase setup required"}</div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
