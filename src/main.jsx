import React, { useEffect, useMemo, useState } from "react";
import { createRoot } from "react-dom/client";
import {
  ArrowRight, Search, ShoppingCart, UserRound, Menu, X, Zap, ShieldCheck,
  Headphones, ChevronDown, Gamepad2, Sparkles, CheckCircle2, Wallet,
  Package, LogOut, LayoutDashboard, Plus, Trash2, MessageCircle, Flame, BadgeCheck
} from "lucide-react";
import {
  initializeApp
} from "firebase/app";
import {
  getAuth, onAuthStateChanged, createUserWithEmailAndPassword,
  signInWithEmailAndPassword, signOut, updateProfile
} from "firebase/auth";
import {
  getFirestore, collection, addDoc, getDocs, getDoc, getCountFromServer, query, where,
  serverTimestamp, doc, setDoc, updateDoc, deleteDoc, runTransaction
} from "firebase/firestore";
import "./style.css";

const env = import.meta.env;
const firebaseReady = Boolean(env.VITE_FIREBASE_API_KEY && env.VITE_FIREBASE_PROJECT_ID);
let auth = null, db = null;
if (firebaseReady) {
  const app = initializeApp({
    apiKey: env.VITE_FIREBASE_API_KEY,
    authDomain: env.VITE_FIREBASE_AUTH_DOMAIN,
    projectId: env.VITE_FIREBASE_PROJECT_ID,
    storageBucket: env.VITE_FIREBASE_STORAGE_BUCKET,
    messagingSenderId: env.VITE_FIREBASE_MESSAGING_SENDER_ID,
    appId: env.VITE_FIREBASE_APP_ID
  });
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
  ,{"id":"fffriday_weekly","game":"Free Fire","name":"Friday Offer · Weekly","amount":"Weekly","price":152,"category":"friday-offer","badge":"OUT OF STOCK","image":"/categories/friday-offer.jpg","locked":true}
  ,{"id":"fffriday_monthly","game":"Free Fire","name":"Friday Offer · Monthly","amount":"Monthly","price":760,"category":"friday-offer","badge":"OUT OF STOCK","image":"/categories/friday-offer.jpg","locked":true}
];
const money = value => `৳${Number(value || 0).toLocaleString("en-BD")}`;

function App() {
  const [user,setUser] = useState(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState("login");
  const [menuOpen,setMenuOpen] = useState(false);
  const [search,setSearch] = useState("");
  const [products,setProducts] = useState(seedProducts);
  const [cart,setCart] = useState([]);
  const [orders,setOrders] = useState([]);
  const [completedCount,setCompletedCount] = useState(0);
  const [checkoutOpen,setCheckoutOpen] = useState(false);
  const [adminOpen,setAdminOpen] = useState(false);
  const [email,setEmail] = useState("");
  const [password,setPassword] = useState("");
  const [displayName,setDisplayName] = useState("");
  const [playerId,setPlayerId] = useState("");
  const [serverId,setServerId] = useState("");
  const [paymentMethod,setPaymentMethod] = useState("bKash");
  const [transactionReference,setTransactionReference] = useState("");
  const [busy,setBusy] = useState(false);
  const [toast,setToast] = useState("");
  const isFriday = new Date().getDay() === 5;

  const notify = message => { setToast(message); window.setTimeout(()=>setToast(""),3600); };

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, async current => {
      setUser(current);
      if (!current) { setIsAdmin(false); setOrders([]); return; }
      const token = await current.getIdTokenResult(true);
      const adminUser = token.claims.admin === true;
      setIsAdmin(adminUser);
      if (db) {
        try {
          const ordersQuery = adminUser ? query(collection(db,"orders")) : query(collection(db,"orders"),where("uid","==",current.uid));
          const result = await getDocs(ordersQuery);
          setOrders(result.docs.map(item=>({id:item.id,...item.data()})));
        } catch (error) { console.error(error); notify("Could not load orders. Check Firestore indexes and rules."); }
      }
    });
  },[]);

  useEffect(() => {
    if (!db) return;
    getDocs(query(collection(db,"products"),where("active","==",true))).then(snapshot => {
      if (!snapshot.empty) {
        const customFreeFire = snapshot.docs.map(item=>({id:item.id,...item.data()})).filter(p=>p.active !== false && p.game === "Free Fire" && p.custom === true).map(p=>({...p,category:p.category || "diamonds",image:p.image || "/packages/diamond-50.webp"}));
        setProducts([...seedProducts,...customFreeFire]);
      }
    }).catch(error=>console.warn("Using sample catalog:",error.message));
    getDoc(doc(db,"publicStats","orders")).then(snapshot => {
      if (snapshot.exists()) setCompletedCount(Number(snapshot.data().completedOrders || 0));
    }).catch(error=>console.warn("Could not load public order count:",error.message));
  },[]);

  const shownProducts = useMemo(()=>products.filter(p=>p.game === "Free Fire" &&
    `${p.name} ${p.amount}`.toLowerCase().includes(search.toLowerCase())
  ),[products,search]);
  const total = cart.reduce((sum,item)=>sum+Number(item.price),0);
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
    if (!db) return notify("Connect Firebase to submit and save real orders.");
    setBusy(true);
    try {
      const first = cart[0];
      const order = {
        uid:user.uid,email:user.email || "",playerId:playerId.trim(),serverId:serverId.trim(),
        productId:cart.map(item=>item.id).join(","),productName:cart.map(item=>item.name).join(", "),
        price:total,paymentMethod,transactionReference:transactionReference.trim(),
        status:"Pending",createdAt:serverTimestamp()
      };
      const ref = await addDoc(collection(db,"orders"),order);
      setOrders(current=>[{id:ref.id,...order,createdAt:new Date()},...current]);
      setCart([]);setCheckoutOpen(false);setPlayerId("");setServerId("");setTransactionReference("");
      notify("Order submitted. Status: Pending.");
    } catch(error) { notify(error.message); }
    finally { setBusy(false); }
  }

  async function adminAddProduct(event) {
    event.preventDefault();
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
    const form = event.currentTarget;
    const data = Object.fromEntries(new FormData(form).entries());
    try {
      const ref = doc(collection(db,"products"));
      await setDoc(ref,{name:data.name,game:"Free Fire",category:"diamonds",image:"/packages/diamond-50.webp",amount:data.amount || data.name,price:Number(data.price),badge:data.badge || "",active:true,custom:true});
      setProducts(current=>[...current,{id:ref.id,name:data.name,game:"Free Fire",category:"diamonds",image:"/packages/diamond-50.webp",amount:data.amount || data.name,price:Number(data.price),badge:data.badge || "",custom:true}]);
      form.reset(); notify("Product added.");
    } catch(error) { notify(error.message); }
  }

  async function adminUpdateOrder(orderId,status) {
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
    try {
      const orderRef = doc(db,"orders",orderId);
      const statsRef = doc(db,"publicStats","orders");
      let nextCount = completedCount;
      await runTransaction(db, async transaction => {
        const orderSnap = await transaction.get(orderRef);
        const statsSnap = await transaction.get(statsRef);
        if (!orderSnap.exists()) throw new Error("Order not found.");
        const oldStatus = orderSnap.data().status;
        nextCount = Number(statsSnap.data()?.completedOrders || 0);
        if (oldStatus !== "Completed" && status === "Completed") nextCount += 1;
        if (oldStatus === "Completed" && status !== "Completed") nextCount = Math.max(0,nextCount - 1);
        transaction.update(orderRef,{status});
        transaction.set(statsRef,{completedOrders:nextCount,updatedAt:serverTimestamp()},{merge:true});
      });
      setCompletedCount(nextCount);
      setOrders(current=>current.map(o=>o.id===orderId?{...o,status}:o));
      notify("Order status updated.");
    } catch(error) { notify(error.message); }
  }

  async function syncCompletedCount() {
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
    try {
      const result = await getCountFromServer(query(collection(db,"orders"),where("status","==","Completed")));
      const count = result.data().count;
      await setDoc(doc(db,"publicStats","orders"),{completedOrders:count,updatedAt:serverTimestamp()},{merge:true});
      setCompletedCount(count);
      notify("Completed order count synced from real orders.");
    } catch(error) { notify(error.message); }
  }

  async function adminDeleteProduct(productId) {
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
    if (!products.find(p=>p.id===productId)?.custom) return notify("Default reference packages are fixed in the site code.");
    try { await deleteDoc(doc(db,"products",productId)); setProducts(current=>current.filter(p=>p.id!==productId)); notify("Product deleted."); }
    catch(error) { notify(error.message); }
  }

  async function logout() {
    if (auth) await signOut(auth);
    setUser(null);setIsAdmin(false);setAdminOpen(false);notify("Signed out.");
  }

  return <div className="app">
    <div className="announcement"><Sparkles size={13}/> PREMIUM GAME TOP-UP EXPERIENCE <span>FAST • SIMPLE • SECURE</span></div>
    <header className="header">
      <a className="brand" href="#"><img className="brand-logo" src="/mn-topup-logo.svg" alt="MN TOPUP logo"/><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a>
      <nav className={menuOpen?"nav nav-open":"nav"}>
        <a href="#games" onClick={()=>setMenuOpen(false)}>Free Fire</a><a href="#offers" onClick={()=>setMenuOpen(false)}>Offers</a><a href="#steps" onClick={()=>setMenuOpen(false)}>How it works</a><a href="#support" onClick={()=>setMenuOpen(false)}>Support</a>
      </nav>
      <div className="header-actions">
        <button className="cart-icon" onClick={()=>setCheckoutOpen(true)} aria-label="Open cart"><ShoppingCart size={18}/><i>{cart.length}</i></button>
        {user ? <div className="account-wrap"><button className="account-btn" onClick={()=>setAdminOpen(v=>!v)}><UserRound size={16}/><span>{user.displayName || user.email?.split("@")[0]}</span><ChevronDown size={14}/></button>{adminOpen&&<div className="account-pop"><button onClick={()=>document.getElementById("orders")?.scrollIntoView({behavior:"smooth"})}><Package size={15}/> My orders</button>{isAdmin&&<button onClick={()=>{setAdminOpen(false);document.getElementById("admin")?.scrollIntoView({behavior:"smooth"})}}><LayoutDashboard size={15}/> Admin panel</button>}<button onClick={logout}><LogOut size={15}/> Sign out</button></div>}</div> :
          <button className="sign-btn" onClick={()=>{setAuthMode("login");setAuthOpen(true)}}><UserRound size={16}/> Sign in</button>}
        <button className="mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-grid"></div><div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"></span> THE NEXT LEVEL STARTS HERE</div>
          <h1>POWER UP.<br/><em>PLAY ON.</em></h1>
          <p>Free Fire diamonds and memberships for Bangladesh. Choose your package, enter your Player ID and track your order.</p>
          <div className="hero-actions"><a className="btn-primary" href="#games">Explore packages <ArrowRight size={17}/></a><a className="btn-quiet" href="#steps">How it works <ArrowRight size={15}/></a></div>
          <div className="hero-metrics"><div><b>Free Fire</b><span>BD Server packages</span></div><div><b>{seedProducts.length} Packs</b><span>Available options</span></div><div><b>{completedCount.toLocaleString("en-BD")}</b><span>Orders completed</span></div></div>
        </div>
        <div className="hero-visual"><div className="halo halo-a"></div><div className="halo halo-b"></div><div className="ring ring-a"></div><div className="ring ring-b"></div>
          <div className="float-label label-a"><Flame size={15}/> GAME ON</div><div className="float-label label-b"><BadgeCheck size={15}/> TOP-UP STORE</div>
          <div className="showcase-card"><div className="showcase-top"><span>MN / DROP 001</span><span className="chip">FEATURED</span></div><div className="crystal">💎</div><div className="showcase-title">DIAMOND<br/><em>BOOST</em></div><div className="showcase-foot"><span>READY WHEN YOU ARE</span><Zap size={19}/></div></div>
        </div>
      </section>

      <section className="completed-banner"><div><span className="eyebrow">CUSTOMER ORDERS</span><h2>{completedCount.toLocaleString("en-BD")} <em>Orders Completed</em></h2><p>Live count of completed orders recorded in MN TOPUP.</p></div><div className="completed-icon"><CheckCircle2 size={34}/></div></section>

      <section className="benefits"><div><ShieldCheck/><span><b>Account-first orders</b><small>Orders linked to your account</small></span></div><div><Zap/><span><b>Simple checkout</b><small>Clear steps, less friction</small></span></div><div><Headphones/><span><b>Customer support</b><small>Help when you need it</small></span></div><div><BadgeCheck/><span><b>Order tracking</b><small>See your latest status</small></span></div></section>

      <section className="category-showcase" aria-label="Free Fire categories">
        <div className="category-heading"><div><div className="eyebrow">BROWSE BY CATEGORY</div><h2>Choose your <em>top-up</em></h2><p>Free Fire Bangladesh and selected UID categories.</p></div><span className="category-count">06 CATEGORIES</span></div>
        <div className="category-grid">
          <a className="category-tile" href="#group-weekly-monthly"><img src="/categories/weekly-monthly.jpg" alt="Weekly and Monthly"/><span><b>Weekly / Monthly</b><small>Membership packages</small></span><ArrowRight/></a>
          <a className="category-tile" href="#group-weekly-lite"><img src="/categories/weekly-lite.jpg" alt="Weekly Lite"/><span><b>Weekly Lite</b><small>Lite membership</small></span><ArrowRight/></a>
          <a className="category-tile" href="#group-level-up"><img src="/categories/level-up-pass.jpg" alt="Level Up Pass"/><span><b>Level Up Pass</b><small>Level-based packages</small></span><ArrowRight/></a>
          <a className="category-tile" href="#group-diamonds"><img src="/categories/uid-topup-bd.jpg" alt="UID Topup Bangladesh"/><span><b>UID Top-Up · BD</b><small>Diamond packages</small></span><ArrowRight/></a>
          <a className="category-tile" href="#group-likes"><img src="/categories/like-topup.jpg" alt="Like Topup"/><span><b>Like Top-Up</b><small>Free Fire profile likes</small></span><ArrowRight/></a>
          <a className="category-tile" href="#group-indonesia"><img src="/categories/indonesia-uid.jpg" alt="Indonesia UID"/><span><b>Indonesia UID</b><small>Free Fire Indonesia server</small></span><ArrowRight/></a>
        </div>
      </section>

      <section className="section" id="games"><div className="section-title"><div><div className="eyebrow">FREE FIRE • BANGLADESH SERVER</div><h2>Free Fire <em>Top-Up</em></h2><p>Select a diamond or membership package below.</p></div><label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search Free Fire packages"/></label></div>
        <div className="filters"><button className="selected"><Flame size={15}/> Free Fire Bangladesh</button></div>
        {packageGroups.map(group=>group.items.length>0&&<div className="package-group" id={`group-${group.id}`} key={group.id}>
          <div className="package-group-title"><span>{group.eyebrow}</span><h3>{group.title.split(" ")[0]} <em>{group.title.split(" ").slice(1).join(" ")}</em></h3></div>
          <div className="products">{group.items.map((p,index)=><article className="product" key={p.id} style={{"--i":index}}>
            <div className="product-art ff"><img src={p.image || "/packages/diamond-50.webp"} alt={`${p.name} package artwork`} loading="lazy"/><span className="game-label">FREE FIRE · BD SERVER</span>{p.badge&&<span className="badge">{p.badge}</span>}</div>
            <div className="product-body"><b>{p.name}</b><small>{p.amount}</small><div className="product-bottom"><strong>{money(p.price)}</strong><button disabled={p.locked===true} onClick={()=>{setCart(c=>[...c,p]);notify(`${p.name} added to cart`)}}>{p.locked?<X size={14}/>:<Plus size={15}/>} {p.locked?"Unavailable":"Add"}</button></div></div>
          </article>)}</div>
        </div>)}
        {!shownProducts.length&&<div className="empty">No matching Free Fire packages found.</div>}
      </section>

      <section className="offers-section" id="offers"><div className="category-heading"><div><div className="eyebrow">SPECIAL OFFERS</div><h2>Limited-time <em>events</em></h2><p>Offer artwork and categories based on your reference screenshots.</p></div></div><div className="offer-grid"><a className="offer-tile" href="#group-guild-glory"><img src="/categories/guild-glory.jpg" alt="Guild Glory Bot offer"/><span><b>Guild Glory Bot</b><small>Offer details need confirmation</small></span></a><a className="offer-tile" href="#group-premium-user"><img src="/categories/premium-user.jpg" alt="Premium User offer"/><span><b>Premium User</b><small>See available memberships</small></span></a><a className={isFriday?"offer-tile":"offer-tile offer-locked"} href={isFriday?"#group-friday-offer":undefined} aria-disabled={!isFriday} onClick={e=>{if(!isFriday){e.preventDefault();notify("Friday Offer is available only on Fridays.")}}}><img src="/categories/friday-offer.jpg" alt="Friday Offer"/><span><b>Friday Offer</b><small>{isFriday?"Friday only · currently out of stock":"Opens on Friday only"}</small></span><i>{isFriday?"OPEN":"FRIDAY ONLY"}</i></a></div></section>

      <section className="section steps" id="steps"><div className="center-title"><div className="eyebrow">EASY AS 1, 2, 3</div><h2>Top up in <em>three steps</em></h2><p>A clear process from choosing a package to tracking your order.</p></div><div className="step-grid"><article><span>01</span><div className="step-icon"><Gamepad2/></div><h3>Choose a package</h3><p>Select your Free Fire Bangladesh package.</p></article><article><span>02</span><div className="step-icon"><Wallet/></div><h3>Enter player details</h3><p>Enter your Free Fire Player ID and select a payment method.</p></article><article><span>03</span><div className="step-icon"><CheckCircle2/></div><h3>Track your order</h3><p>Sign in to see the latest order status.</p></article></div></section>

      {user&&<section className="section order-section" id="orders"><div className="section-title"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Order <em>history</em></h2></div></div>{orders.length?<div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>Player ID: {order.playerId} · {order.id}</small></div><strong>{money(order.price)}</strong><span className="status">{order.status}</span></div>)}</div>:<div className="empty">You haven't placed an order yet.</div>}</section>}

      {isAdmin&&<section className="section admin-section" id="admin"><div className="section-title"><div><div className="eyebrow">ADMIN ACCESS VERIFIED</div><h2>Store <em>control</em></h2></div></div><p className="admin-note">Admin access is verified using the Firebase custom claim. Changes below are protected by Firestore rules.</p><form className="admin-add" onSubmit={adminAddProduct}><input name="name" required placeholder="Free Fire package name"/><input name="amount" placeholder="Amount label"/><input name="price" type="number" min="1" required placeholder="Price ৳"/><input name="badge" placeholder="Badge (optional)"/><button className="btn-primary">Add Free Fire pack <Plus size={15}/></button></form><button className="btn-outline" type="button" onClick={syncCompletedCount}>Sync completed order count</button><div className="admin-products">{products.map(p=><div key={p.id}><span><b>{p.name}</b><small>{p.game} · {money(p.price)}</small></span><button onClick={()=>adminDeleteProduct(p.id)} aria-label="Delete product" disabled={!p.custom} title={p.custom?"Delete custom package":"Default package"}><Trash2 size={15}/></button></div>)}</div><h3 className="admin-subtitle">Customer orders</h3><div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>{order.email} · Player ID {order.playerId}</small></div><strong>{money(order.price)}</strong><select value={order.status} onChange={e=>adminUpdateOrder(order.id,e.target.value)}><option>Pending</option><option>Processing</option><option>Confirmed</option><option>Completed</option><option>Rejected</option><option>Cancelled</option></select></div>)}</div></section>}

      <section className="support" id="support"><div className="support-symbol"><Headphones/></div><div><div className="eyebrow">WE'RE HERE TO HELP</div><h2>Need a hand? <em>Talk to us.</em></h2><p>Contact details can be added here once your official support channel is ready.</p></div><a className="btn-primary" href="https://www.facebook.com/" target="_blank" rel="noreferrer">Contact support <MessageCircle size={17}/></a></section>
    </main>
    <footer className="footer"><a className="brand" href="#"><img className="brand-logo" src="/mn-topup-logo.svg" alt="MN TOPUP logo"/><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a><p>© {new Date().getFullYear()} MN TOPUP. All rights reserved.</p><div><a href="#games">Games</a><a href="#steps">How it works</a><a href="#support">Support</a></div></footer>

    {cart.length>0&&<div className="cart-bar"><span>{cart.length} item(s) · <b>{money(total)}</b></span><button onClick={()=>setCheckoutOpen(true)}>Checkout <ArrowRight size={16}/></button></div>}

    {authOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setAuthOpen(false)}><div className="modal"><button className="close" onClick={()=>setAuthOpen(false)}><X/></button><div className="modal-logo"><Zap fill="currentColor"/></div><div className="eyebrow">MN TOPUP ACCOUNT</div><h2>{authMode==="login"?"Welcome back":"Create account"}</h2><p className="muted">{authMode==="login"?"Sign in to access your order history.":"Create an account to place and track orders."}</p><form onSubmit={handleAuth} className="form">{authMode==="register"&&<label>Full name<input required value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>Password<input required minLength="6" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label><button className="btn-primary wide" disabled={busy}>{busy?"Please wait...":authMode==="login"?"Sign in":"Create account"} <ArrowRight size={16}/></button></form><button className="switch" onClick={()=>setAuthMode(authMode==="login"?"register":"login")}>{authMode==="login"?"New customer? Create an account":"Already registered? Sign in"}</button>{!firebaseReady&&<p className="warning">Demo preview: add Firebase configuration to activate real login and database features.</p>}</div></div>}

    {checkoutOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setCheckoutOpen(false)}><div className="modal checkout"><button className="close" onClick={()=>setCheckoutOpen(false)}><X/></button><div className="eyebrow">ORDER CHECKOUT</div><h2>Complete your <em>order</em></h2><div className="checkout-lines">{cart.map((item,index)=><div key={index}><span>{item.name}</span><b>{money(item.price)}</b><button onClick={()=>setCart(c=>c.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div>)}</div><div className="total"><span>Total</span><b>{money(total)}</b></div><form onSubmit={submitOrder} className="form"><label>{cart.some(item=>item.category==="guild-glory")?"Guild ID":"Player ID"}<input required value={playerId} onChange={e=>setPlayerId(e.target.value)} placeholder={cart.some(item=>item.category==="guild-glory")?"Enter your Guild ID":"Enter your Free Fire Player ID"}/></label><label>Server / Zone ID <small>Optional</small><input value={serverId} onChange={e=>setServerId(e.target.value)} placeholder="If required for your game"/></label><label>Payment method<select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}><option>bKash</option><option>Nagad</option><option>Rocket</option></select></label><label>Transaction reference <small>Optional</small><input value={transactionReference} onChange={e=>setTransactionReference(e.target.value)} placeholder="Reference only — do not enter PIN or OTP"/></label><p className="warning">This is an order-request demo. It does not collect or verify payments. Never share your PIN, OTP or account password.</p><button className="btn-primary wide" disabled={busy||!cart.length}>{busy?"Submitting...":`Submit order · ${money(total)}`} <ArrowRight size={16}/></button></form></div></div>}

    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}<button onClick={()=>setToast("")}><X size={14}/></button></div>}
    <div className="mode-note">{firebaseReady?"Firebase configured":"Preview mode — Firebase setup required"}</div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
