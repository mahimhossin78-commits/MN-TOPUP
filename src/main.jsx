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
  getFirestore, collection, addDoc, getDocs, query, where, orderBy,
  serverTimestamp, doc, setDoc, updateDoc, deleteDoc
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
  {id:"ff25",game:"Free Fire",name:"25 Diamonds",amount:"25 💎",price:23,badge:"STARTER"},
  {id:"ff50",game:"Free Fire",name:"50 Diamonds",amount:"50 💎",price:45,badge:"POPULAR"},
  {id:"ff115",game:"Free Fire",name:"115 Diamonds",amount:"115 💎",price:85,badge:"BEST VALUE"},
  {id:"ff240",game:"Free Fire",name:"240 Diamonds",amount:"240 💎",price:175,badge:""},
  {id:"ff355",game:"Free Fire",name:"355 Diamonds",amount:"355 💎",price:245,badge:""},
  {id:"ff480",game:"Free Fire",name:"480 Diamonds",amount:"480 💎",price:340,badge:""},
  {id:"ffweekly",game:"Free Fire",name:"Weekly Membership",amount:"Weekly",price:165,badge:"MEMBERSHIP"},
  {id:"ffmonthly",game:"Free Fire",name:"Monthly Membership",amount:"Monthly",price:850,badge:"MEMBERSHIP"},
  {id:"pubg60",game:"PUBG Mobile",name:"60 UC",amount:"60 UC",price:120,badge:""},
  {id:"ml86",game:"Mobile Legends",name:"86 Diamonds",amount:"86 💎",price:130,badge:""},
  {id:"cod80",game:"COD Mobile",name:"80 CP",amount:"80 CP",price:110,badge:""}
];
const gameFilters = ["All Games","Free Fire","PUBG Mobile","Mobile Legends","COD Mobile"];
const money = value => `৳${Number(value || 0).toLocaleString("en-BD")}`;

function App() {
  const [user,setUser] = useState(null);
  const [isAdmin,setIsAdmin] = useState(false);
  const [authOpen,setAuthOpen] = useState(false);
  const [authMode,setAuthMode] = useState("login");
  const [menuOpen,setMenuOpen] = useState(false);
  const [filter,setFilter] = useState("All Games");
  const [search,setSearch] = useState("");
  const [products,setProducts] = useState(seedProducts);
  const [cart,setCart] = useState([]);
  const [orders,setOrders] = useState([]);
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

  const notify = message => { setToast(message); window.setTimeout(()=>setToast(""),3600); };

  useEffect(() => {
    if (!auth) return undefined;
    return onAuthStateChanged(auth, async current => {
      setUser(current);
      if (!current) { setIsAdmin(false); setOrders([]); return; }
      const token = await current.getIdTokenResult(true);
      setIsAdmin(token.claims.admin === true);
      if (db) {
        try {
          const result = await getDocs(query(collection(db,"orders"),where("uid","==",current.uid)));
          setOrders(result.docs.map(doc=>({id:doc.id,...doc.data()})));
        } catch (error) { console.error(error); notify("Could not load orders. Check Firestore indexes and rules."); }
      }
    });
  },[]);

  useEffect(() => {
    if (!db) return;
    getDocs(collection(db,"products")).then(snapshot => {
      if (!snapshot.empty) setProducts(snapshot.docs.map(doc=>({id:doc.id,...doc.data()})).filter(p=>p.active !== false));
    }).catch(error=>console.warn("Using sample catalog:",error.message));
  },[]);

  const shownProducts = useMemo(()=>products.filter(p=>
    (filter==="All Games" || p.game===filter) &&
    `${p.name} ${p.game} ${p.amount}`.toLowerCase().includes(search.toLowerCase())
  ),[products,filter,search]);
  const total = cart.reduce((sum,item)=>sum+Number(item.price),0);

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
      await setDoc(ref,{name:data.name,game:data.game,amount:data.amount || data.name,price:Number(data.price),badge:data.badge || "",active:true});
      setProducts(current=>[...current,{id:ref.id,name:data.name,game:data.game,amount:data.amount || data.name,price:Number(data.price),badge:data.badge || ""}]);
      form.reset(); notify("Product added.");
    } catch(error) { notify(error.message); }
  }

  async function adminUpdateOrder(orderId,status) {
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
    try { await updateDoc(doc(db,"orders",orderId),{status}); setOrders(current=>current.map(o=>o.id===orderId?{...o,status}:o)); notify("Order status updated."); }
    catch(error) { notify(error.message); }
  }

  async function adminDeleteProduct(productId) {
    if (!isAdmin || !db) return notify("Admin permission and Firebase are required.");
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
      <a className="brand" href="#"><span className="brand-icon"><Zap fill="currentColor"/></span><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a>
      <nav className={menuOpen?"nav nav-open":"nav"}>
        <a href="#games" onClick={()=>setMenuOpen(false)}>Games</a><a href="#offers" onClick={()=>setMenuOpen(false)}>Offers</a><a href="#steps" onClick={()=>setMenuOpen(false)}>How it works</a><a href="#support" onClick={()=>setMenuOpen(false)}>Support</a>
      </nav>
      <div className="header-actions">
        <button className="cart-icon" onClick={()=>setCheckoutOpen(true)} aria-label="Open cart"><ShoppingCart size={18}/><i>{cart.length}</i></button>
        {user ? <div className="account-wrap"><button className="account-btn" onClick={()=>setAdminOpen(v=>!v)}><UserRound size={16}/><span>{user.displayName || user.email?.split("@")[0]}</span><ChevronDown size={14}/></button>{adminOpen&&<div className="account-pop"><button onClick={()=>document.getElementById("orders")?.scrollIntoView({behavior:"smooth"})}><Package size={15}/> My orders</button>{isAdmin&&<button onClick={()=>document.getElementById("admin")?.scrollIntoView({behavior:"smooth"})}><LayoutDashboard size={15}/> Admin tools</button>}<button onClick={logout}><LogOut size={15}/> Sign out</button></div>}</div> :
          <button className="sign-btn" onClick={()=>{setAuthMode("login");setAuthOpen(true)}}><UserRound size={16}/> Sign in</button>}
        <button className="mobile-menu" onClick={()=>setMenuOpen(v=>!v)} aria-label="Toggle menu">{menuOpen?<X/>:<Menu/>}</button>
      </div>
    </header>

    <main>
      <section className="hero">
        <div className="hero-grid"></div><div className="hero-copy">
          <div className="eyebrow"><span className="pulse-dot"></span> THE NEXT LEVEL STARTS HERE</div>
          <h1>POWER UP.<br/><em>PLAY ON.</em></h1>
          <p>Your favourite games, your favourite top-ups. Discover a smoother way to gear up, with a clean and simple order experience.</p>
          <div className="hero-actions"><a className="btn-primary" href="#games">Explore packages <ArrowRight size={17}/></a><a className="btn-quiet" href="#steps">How it works <ArrowRight size={15}/></a></div>
          <div className="hero-metrics"><div><b>24/7</b><span>Browse & order</span></div><div><b>Simple</b><span>Checkout steps</span></div><div><b>Trackable</b><span>Order status</span></div></div>
        </div>
        <div className="hero-visual"><div className="halo halo-a"></div><div className="halo halo-b"></div><div className="ring ring-a"></div><div className="ring ring-b"></div>
          <div className="float-label label-a"><Flame size={15}/> GAME ON</div><div className="float-label label-b"><BadgeCheck size={15}/> TOP-UP STORE</div>
          <div className="showcase-card"><div className="showcase-top"><span>MN / DROP 001</span><span className="chip">FEATURED</span></div><div className="crystal">💎</div><div className="showcase-title">DIAMOND<br/><em>BOOST</em></div><div className="showcase-foot"><span>READY WHEN YOU ARE</span><Zap size={19}/></div></div>
        </div>
      </section>

      <section className="benefits"><div><ShieldCheck/><span><b>Account-first orders</b><small>Orders linked to your account</small></span></div><div><Zap/><span><b>Simple checkout</b><small>Clear steps, less friction</small></span></div><div><Headphones/><span><b>Customer support</b><small>Help when you need it</small></span></div><div><BadgeCheck/><span><b>Order tracking</b><small>See your latest status</small></span></div></section>

      <section className="section" id="games"><div className="section-title"><div><div className="eyebrow">PICK YOUR GAME</div><h2>Choose your <em>top-up</em></h2><p>Find a package and add it to your cart.</p></div><label className="search"><Search size={17}/><input value={search} onChange={e=>setSearch(e.target.value)} placeholder="Search games or packages"/></label></div>
        <div className="filters">{gameFilters.map(game=><button key={game} className={filter===game?"selected":""} onClick={()=>setFilter(game)}>{game==="All Games"&&<Gamepad2 size={15}/>} {game}</button>)}</div>
        <div className="products">{shownProducts.map((p,index)=><article className="product" key={p.id} style={{"--i":index}}><div className={"product-art "+(p.game==="PUBG Mobile"?"pubg":p.game==="Mobile Legends"?"ml":p.game==="COD Mobile"?"cod":"ff")}><span className="game-emoji">{p.game==="Free Fire"?"🔥":p.game==="PUBG Mobile"?"🎯":p.game==="Mobile Legends"?"⚔️":"🎮"}</span><span className="game-label">{p.game}</span>{p.badge&&<span className="badge">{p.badge}</span>}</div><div className="product-body"><b>{p.name}</b><small>{p.amount}</small><div className="product-bottom"><strong>{money(p.price)}</strong><button onClick={()=>{setCart(c=>[...c,p]);notify(`${p.name} added to cart`)}}><Plus size={15}/> Add</button></div></div></article>)}</div>
        {!shownProducts.length&&<div className="empty">No matching packages found.</div>}
      </section>

      <section className="promo" id="offers"><div className="promo-star">✦</div><div><div className="eyebrow">SPECIAL GAME DROPS</div><h2>Make every <em>move count.</em></h2><p>Watch this space for seasonal packages and special offers.</p></div><a className="btn-outline" href="#games">Browse packages <ArrowRight size={16}/></a></section>

      <section className="section steps" id="steps"><div className="center-title"><div className="eyebrow">EASY AS 1, 2, 3</div><h2>Top up in <em>three steps</em></h2><p>A clear process from choosing a package to tracking your order.</p></div><div className="step-grid"><article><span>01</span><div className="step-icon"><Gamepad2/></div><h3>Choose a package</h3><p>Select your game and preferred top-up amount.</p></article><article><span>02</span><div className="step-icon"><Wallet/></div><h3>Enter player details</h3><p>Provide your Player ID and select a payment method.</p></article><article><span>03</span><div className="step-icon"><CheckCircle2/></div><h3>Track your order</h3><p>Sign in to see the latest order status.</p></article></div></section>

      {user&&<section className="section order-section" id="orders"><div className="section-title"><div><div className="eyebrow">YOUR ACCOUNT</div><h2>Order <em>history</em></h2></div></div>{orders.length?<div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>Player ID: {order.playerId} · {order.id}</small></div><strong>{money(order.price)}</strong><span className="status">{order.status}</span></div>)}</div>:<div className="empty">You haven't placed an order yet.</div>}</section>}

      {isAdmin&&<section className="section admin-section" id="admin"><div className="section-title"><div><div className="eyebrow">ADMIN ACCESS VERIFIED</div><h2>Store <em>control</em></h2></div></div><p className="admin-note">Admin access is verified using the Firebase custom claim. Changes below are protected by Firestore rules.</p><form className="admin-add" onSubmit={adminAddProduct}><input name="name" required placeholder="Package name"/><input name="amount" placeholder="Amount label"/><select name="game"><option>Free Fire</option><option>PUBG Mobile</option><option>Mobile Legends</option><option>COD Mobile</option></select><input name="price" type="number" min="1" required placeholder="Price ৳"/><input name="badge" placeholder="Badge (optional)"/><button className="btn-primary">Add product <Plus size={15}/></button></form><div className="admin-products">{products.map(p=><div key={p.id}><span><b>{p.name}</b><small>{p.game} · {money(p.price)}</small></span><button onClick={()=>adminDeleteProduct(p.id)} aria-label="Delete product"><Trash2 size={15}/></button></div>)}</div><h3 className="admin-subtitle">Customer orders</h3><div className="order-list">{orders.map(order=><div className="order-row" key={order.id}><div><b>{order.productName}</b><small>{order.email} · Player ID {order.playerId}</small></div><strong>{money(order.price)}</strong><select value={order.status} onChange={e=>adminUpdateOrder(order.id,e.target.value)}><option>Pending</option><option>Processing</option><option>Confirmed</option><option>Completed</option><option>Rejected</option><option>Cancelled</option></select></div>)}</div></section>}

      <section className="support" id="support"><div className="support-symbol"><Headphones/></div><div><div className="eyebrow">WE'RE HERE TO HELP</div><h2>Need a hand? <em>Talk to us.</em></h2><p>Contact details can be added here once your official support channel is ready.</p></div><a className="btn-primary" href="https://www.facebook.com/" target="_blank" rel="noreferrer">Contact support <MessageCircle size={17}/></a></section>
    </main>
    <footer className="footer"><a className="brand" href="#"><span className="brand-icon"><Zap fill="currentColor"/></span><span>MN <b>TOPUP</b><small>LEVEL UP YOUR GAME</small></span></a><p>© {new Date().getFullYear()} MN TOPUP. All rights reserved.</p><div><a href="#games">Games</a><a href="#steps">How it works</a><a href="#support">Support</a></div></footer>

    {cart.length>0&&<div className="cart-bar"><span>{cart.length} item(s) · <b>{money(total)}</b></span><button onClick={()=>setCheckoutOpen(true)}>Checkout <ArrowRight size={16}/></button></div>}

    {authOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setAuthOpen(false)}><div className="modal"><button className="close" onClick={()=>setAuthOpen(false)}><X/></button><div className="modal-logo"><Zap fill="currentColor"/></div><div className="eyebrow">MN TOPUP ACCOUNT</div><h2>{authMode==="login"?"Welcome back":"Create account"}</h2><p className="muted">{authMode==="login"?"Sign in to access your order history.":"Create an account to place and track orders."}</p><form onSubmit={handleAuth} className="form">{authMode==="register"&&<label>Full name<input required value={displayName} onChange={e=>setDisplayName(e.target.value)} placeholder="Your name"/></label>}<label>Email address<input required type="email" value={email} onChange={e=>setEmail(e.target.value)} placeholder="name@example.com"/></label><label>Password<input required minLength="6" type="password" value={password} onChange={e=>setPassword(e.target.value)} placeholder="At least 6 characters"/></label><button className="btn-primary wide" disabled={busy}>{busy?"Please wait...":authMode==="login"?"Sign in":"Create account"} <ArrowRight size={16}/></button></form><button className="switch" onClick={()=>setAuthMode(authMode==="login"?"register":"login")}>{authMode==="login"?"New customer? Create an account":"Already registered? Sign in"}</button>{!firebaseReady&&<p className="warning">Demo preview: add Firebase configuration to activate real login and database features.</p>}</div></div>}

    {checkoutOpen&&<div className="overlay" onMouseDown={e=>e.target===e.currentTarget&&setCheckoutOpen(false)}><div className="modal checkout"><button className="close" onClick={()=>setCheckoutOpen(false)}><X/></button><div className="eyebrow">ORDER CHECKOUT</div><h2>Complete your <em>order</em></h2><div className="checkout-lines">{cart.map((item,index)=><div key={index}><span>{item.name}</span><b>{money(item.price)}</b><button onClick={()=>setCart(c=>c.filter((_,i)=>i!==index))}><Trash2 size={14}/></button></div>)}</div><div className="total"><span>Total</span><b>{money(total)}</b></div><form onSubmit={submitOrder} className="form"><label>Player ID<input required value={playerId} onChange={e=>setPlayerId(e.target.value)} placeholder="Enter your game Player ID"/></label><label>Server / Zone ID <small>Optional</small><input value={serverId} onChange={e=>setServerId(e.target.value)} placeholder="If required for your game"/></label><label>Payment method<select value={paymentMethod} onChange={e=>setPaymentMethod(e.target.value)}><option>bKash</option><option>Nagad</option><option>Rocket</option></select></label><label>Transaction reference <small>Optional</small><input value={transactionReference} onChange={e=>setTransactionReference(e.target.value)} placeholder="Reference only — do not enter PIN or OTP"/></label><p className="warning">This is an order-request demo. It does not collect or verify payments. Never share your PIN, OTP or account password.</p><button className="btn-primary wide" disabled={busy||!cart.length}>{busy?"Submitting...":`Submit order · ${money(total)}`} <ArrowRight size={16}/></button></form></div></div>}

    {toast&&<div className="toast"><CheckCircle2 size={17}/>{toast}<button onClick={()=>setToast("")}><X size={14}/></button></div>}
    <div className="mode-note">{firebaseReady?"Firebase configured":"Preview mode — Firebase setup required"}</div>
  </div>;
}

createRoot(document.getElementById("root")).render(<App/>);
