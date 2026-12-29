import { useEffect, useMemo, useState } from "react";
import { Search, ShoppingBag, UserRound, Menu, X, ArrowRight, Plus, Minus, Trash2, Heart, Star, Package, LayoutDashboard, LogOut, Sparkles, ShieldCheck, Truck, RefreshCw, CheckCircle2 } from "lucide-react";

const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api";
const demo = [
 { _id:"p1",name:"Aura Wireless Headphones",category:"Tech",price:3499,stock:24,featured:true,rating:4.9,image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",description:"Immersive sound, soft memory-foam cushions and all-day battery life." },
 { _id:"p2",name:"Minimal Ceramic Watch",category:"Accessories",price:2299,stock:18,featured:true,rating:4.8,image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",description:"A timeless everyday watch with a clean dial and refined details." },
 { _id:"p3",name:"Everyday Carry Backpack",category:"Lifestyle",price:1899,stock:30,featured:true,rating:4.7,image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",description:"A lightweight, organised backpack made for campus and city life." },
 { _id:"p4",name:"Studio Desk Lamp",category:"Home",price:1499,stock:15,rating:4.6,image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",description:"Warm focused lighting with a sculptural, space-saving silhouette." },
 { _id:"p5",name:"Everyday Sneakers",category:"Lifestyle",price:2799,stock:21,rating:4.8,image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",description:"Comfort-first sneakers with a versatile modern profile." },
 { _id:"p6",name:"Smart Fitness Band",category:"Tech",price:1999,stock:27,rating:4.5,image:"https://images.unsplash.com/photo-1557935728-e6d1eaabe558?w=900",description:"Track activity, sleep and daily movement with a bright display." }
];
const money = n => "₹" + Number(n || 0).toLocaleString("en-IN");
const readUser = () => { try{return JSON.parse(localStorage.getItem("nc_user"));}catch{return null;} };

export default function App(){
 const [products,setProducts]=useState(demo),[cart,setCart]=useState(()=>JSON.parse(localStorage.getItem("nc_cart")||"[]"));
 const [user,setUser]=useState(readUser),[orders,setOrders]=useState([]),[search,setSearch]=useState(""),[category,setCategory]=useState("All");
 const [page,setPage]=useState("shop"),[modal,setModal]=useState(null),[selected,setSelected]=useState(null),[notice,setNotice]=useState(""),[busy,setBusy]=useState(false);
 const [auth,setAuth]=useState({name:"",email:"",password:""}),[shipping,setShipping]=useState({name:"",address:"",city:"",postalCode:""});
 const [productForm,setProductForm]=useState({name:"",description:"",category:"Tech",price:"",image:"",stock:10});
 const token=localStorage.getItem("nc_token");
 const headers=()=>({ "Content-Type":"application/json", ...(token?{Authorization:`Bearer ${token}`}:{}) });
 async function api(path,opts={}){const r=await fetch(API+path,{...opts,headers:{...headers(),...(opts.headers||{})}});const d=await r.json().catch(()=>({message:"Unexpected server response"}));if(!r.ok)throw new Error(d.message||"Request failed");return d;}
 async function loadProducts(){try{const d=await api("/products");setProducts(d.products);}catch{setNotice("Preview mode: connect the backend and MongoDB to enable live data.");}}
 useEffect(()=>{loadProducts();},[]);
 useEffect(()=>{localStorage.setItem("nc_cart",JSON.stringify(cart));},[cart]);
 useEffect(()=>{if(notice){const t=setTimeout(()=>setNotice(""),3500);return()=>clearTimeout(t);}},[notice]);
 const categories=["All",...new Set(products.map(p=>p.category))];
 const visible=useMemo(()=>products.filter(p=>(category==="All"||p.category===category)&&(`${p.name} ${p.description}`.toLowerCase().includes(search.toLowerCase()))),[products,category,search]);
 const count=cart.reduce((s,i)=>s+i.quantity,0),total=cart.reduce((s,i)=>s+i.price*i.quantity,0);
 function add(p){setCart(old=>{const found=old.find(i=>i._id===p._id);return found?old.map(i=>i._id===p._id?{...i,quantity:i.quantity+1}:i):[...old,{...p,quantity:1}];});setNotice("Added to your bag.");}
 function qty(id,delta){setCart(old=>old.map(i=>i._id===id?{...i,quantity:i.quantity+delta}:i).filter(i=>i.quantity>0));}
 async function authSubmit(e){e.preventDefault();setBusy(true);try{const d=await api(`/auth/${modal==="register"?"register":"login"}`,{method:"POST",body:JSON.stringify(auth)});localStorage.setItem("nc_token",d.token);localStorage.setItem("nc_user",JSON.stringify(d.user));setUser(d.user);setModal(null);setNotice(`Welcome${d.user.name?`, ${d.user.name}`:""}!`);}catch(e){setNotice(e.message);}finally{setBusy(false);}}
 function logout(){localStorage.removeItem("nc_token");localStorage.removeItem("nc_user");setUser(null);setPage("shop");setNotice("You have signed out.");}
 async function checkout(e){e.preventDefault();if(!user){setModal("login");return;}setBusy(true);try{const d=await api("/orders",{method:"POST",body:JSON.stringify({items:cart.map(i=>({productId:i._id,quantity:i.quantity})),shipping})});setOrders([d.order,...orders]);setCart([]);setPage("orders");setNotice("Order placed successfully!");loadProducts();}catch(e){setNotice(e.message);}finally{setBusy(false);}}
 async function getOrders(){try{const d=await api(user.role==="admin"?"/orders":"/orders/my");setOrders(d.orders);}catch(e){setNotice(e.message);}}
 async function saveProduct(e){e.preventDefault();try{if(selected?.adminEdit)await api(`/products/${selected._id}`,{method:"PUT",body:JSON.stringify(productForm)});else await api("/products",{method:"POST",body:JSON.stringify(productForm)});setModal(null);setSelected(null);setProductForm({name:"",description:"",category:"Tech",price:"",image:"",stock:10});loadProducts();setNotice("Product saved.");}catch(e){setNotice(e.message);}}
 async function deleteProduct(id){if(!confirm("Delete this product?"))return;try{await api(`/products/${id}`,{method:"DELETE"});loadProducts();setNotice("Product removed.");}catch(e){setNotice(e.message);}}
 async function changeStatus(id,status){try{await api(`/orders/${id}/status`,{method:"PATCH",body:JSON.stringify({status})});getOrders();}catch(e){setNotice(e.message);}}
 function openOrders(){setPage("orders");getOrders();}
 return <div className="app">
  <div className="topline"><span><Sparkles size={13}/> Thoughtful finds. Everyday delight.</span><span>Complimentary delivery on orders over ₹2,999</span></div>
  <header className="header"><button className="icon-btn mobile-menu" onClick={()=>setPage("shop")}><Menu/></button><button className="brand" onClick={()=>setPage("shop")}><span className="brand-mark">n</span><span>nova<span className="brand-light">cart</span><small>CURATED FOR YOUR EVERYDAY</small></span></button>
   <nav>
  <button
    className={page === "shop" && category === "All" ? "active" : ""}
    onClick={() => {
      setCategory("All");
      setSearch("");
      setPage("shop");
    }}
  >
    Shop
  </button>

  <button
    className={page === "shop" && category === "Tech" ? "active" : ""}
    onClick={() => {
      setCategory("Tech");
      setSearch("");
      setPage("shop");
      setTimeout(() => {
        document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }}
  >
    Technology
  </button>

  <button
    className={page === "shop" && category === "Lifestyle" ? "active" : ""}
    onClick={() => {
      setCategory("Lifestyle");
      setSearch("");
      setPage("shop");
      setTimeout(() => {
        document.getElementById("collection")?.scrollIntoView({ behavior: "smooth" });
      }, 100);
    }}
  >
    Lifestyle
  </button>

  <button onClick={() => setPage("about")}>
    Our story
  </button>
</nav> <div className="header-actions"><label className="searchbox"><Search size={17}/><input placeholder="Search products..." value={search} onChange={e=>{setSearch(e.target.value);setPage("shop");}}/></label><button className="icon-btn" title="Account" onClick={()=>user?setPage("account"):setModal("login")}><UserRound size={19}/></button><button className="bag-btn" onClick={()=>setPage("cart")}><ShoppingBag size={19}/><span>Bag</span><b>{count}</b></button></div>
  </header>
  {notice&&<div className="toast"><CheckCircle2 size={17}/>{notice}<button onClick={()=>setNotice("")}><X size={15}/></button></div>}
  {page==="shop"&&<><section className="hero"><div className="hero-copy"><div className="eyebrow"><span/> THE NOVACART EDIT — 2026</div><h1>Make room for<br/><em>the good things.</em></h1><p>Beautifully useful pieces, thoughtfully picked to make your everyday feel a little more extraordinary.</p><button className="primary" onClick={()=>document.getElementById("collection")?.scrollIntoView({behavior:"smooth"})}>Explore collection <ArrowRight size={17}/></button><div className="hero-proof"><div className="avatars"><i>J</i><i>A</i><i>M</i></div><span><b>2,400+</b> happy everyday shoppers</span></div></div><div className="hero-visual"><img src="https://images.unsplash.com/photo-1490481651871-ab68de25d43d?w=1200" alt="Curated lifestyle essentials"/><div className="floating-note"><span>THE LITTLE DETAILS</span><b>Big on everyday joy.</b><small>Curated with care ✳</small></div><div className="hero-stamp">N<br/><small>°01</small></div></div></section>
  <section className="benefits"><div><Truck/><span><b>Delivery, on us</b><small>On orders over ₹2,999</small></span></div><div><ShieldCheck/><span><b>Secure checkout</b><small>Your details stay protected</small></span></div><div><RefreshCw/><span><b>Easy returns</b><small>7-day return window</small></span></div><div><Heart/><span><b>Picked with care</b><small>Quality over quantity</small></span></div></section>
  <section className="collection section" id="collection"><div className="section-heading"><div><div className="eyebrow">A LITTLE SOMETHING FOR YOU</div><h2>Find your <em>favourite.</em></h2><p>Useful things. Lovely details. Zero ordinary.</p></div><span className="item-count">{visible.length} ITEMS <span>↗</span></span></div>
   <div className="filters">{categories.map(c=><button key={c} className={category===c?"chosen":""} onClick={()=>setCategory(c)}>{c}</button>)}</div>
   <div className="product-grid">{visible.map((p,i)=><article className="product-card" key={p._id}><div className="product-image" onClick={()=>setSelected(p)}><img src={p.image} alt={p.name} onError={e=>e.currentTarget.src="https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900"}/>{p.featured&&<span className="tag">BESTSELLER</span>}<button className="quick-add" onClick={e=>{e.stopPropagation();add(p);}}>＋ QUICK ADD</button><button className="heart" onClick={e=>{e.stopPropagation();setNotice("Saved to your favourites.");}}><Heart size={17}/></button></div><div className="product-meta"><span>{p.category}</span><span><Star size={12} fill="currentColor"/> {p.rating||"4.7"}</span></div><div className="product-title"><h3 onClick={()=>setSelected(p)}>{p.name}</h3><b>{money(p.price)}</b></div><p className="product-desc">{p.description}</p></article>)}</div>
   {!visible.length&&<div className="empty"><Package size={32}/><h3>No finds just yet</h3><p>Try another search or category.</p><button className="outline" onClick={()=>{setSearch("");setCategory("All");}}>Clear filters</button></div>}
  </section><section className="quote-band"><span>✳</span><p>“The best things aren't always the biggest.<br/><em>They're the ones that make a day better.”</em></p><small>THE NOVACART PHILOSOPHY</small></section></>}
  {page==="cart"&&<main className="page-wrap"><div className="page-title"><div className="eyebrow">YOUR LITTLE COLLECTION</div><h1>Your shopping <em>bag.</em></h1></div>{!cart.length?<div className="empty"><ShoppingBag size={36}/><h2>Your bag is taking a breather.</h2><p>There are lovely things waiting to be discovered.</p><button className="primary" onClick={()=>setPage("shop")}>Continue shopping <ArrowRight size={16}/></button></div>:<div className="cart-layout"><div className="cart-items">{cart.map(i=><div className="cart-row" key={i._id}><img src={i.image}/><div className="cart-info"><span>{i.category}</span><h3>{i.name}</h3><b>{money(i.price)}</b><div className="quantity"><button onClick={()=>qty(i._id,-1)}><Minus size={13}/></button>{i.quantity}<button onClick={()=>qty(i._id,1)}><Plus size={13}/></button></div></div><button className="remove" onClick={()=>qty(i._id,-i.quantity)}><Trash2 size={17}/></button></div>)}</div><aside className="summary"><h3>Order summary</h3><div><span>Subtotal</span><b>{money(total)}</b></div><div><span>Delivery</span><b>{total>=2999?"FREE":money(99)}</b></div><div className="summary-total"><span>Total</span><b>{money(total+(total>=2999?0:99))}</b></div><p>Taxes included. Shipping calculated at checkout.</p><button className="primary full" onClick={()=>setPage("checkout")}>Continue to checkout <ArrowRight size={16}/></button></aside></div>}</main>}
  {page==="checkout"&&<main className="page-wrap"><div className="page-title"><div className="eyebrow">ALMOST YOURS</div><h1>Let's get it <em>to you.</em></h1></div><div className="checkout-layout"><form className="panel" onSubmit={checkout}><h2>Delivery details</h2>{["name","address","city","postalCode"].map((k)=><label className="field" key={k}>{({name:"Full name",address:"Street address",city:"City",postalCode:"Postal code"})[k]}<input required value={shipping[k]} onChange={e=>setShipping({...shipping,[k]:e.target.value})} placeholder={({name:"Your name",address:"House number, street and area",city:"Your city",postalCode:"PIN code"})[k]}/></label>)}<button className="primary full" disabled={busy}>{busy?"Placing order…":`Place order · ${money(total+(total>=2999?0:99))}`} <ArrowRight size={16}/></button></form><aside className="summary"><h3>Your order</h3>{cart.map(i=><div key={i._id}><span>{i.name} × {i.quantity}</span><b>{money(i.price*i.quantity)}</b></div>)}<div className="summary-total"><span>Total</span><b>{money(total+(total>=2999?0:99))}</b></div><small>Secure order processing</small></aside></div></main>}
  {page==="orders"&&<main className="page-wrap"><div className="page-title"><div className="eyebrow">THE GOOD STUFF IS ON ITS WAY</div><h1>{user?.role==="admin"?"Order":"Your order"} <em>history.</em></h1></div>{orders.length?orders.map(o=><div className="order-card" key={o._id}><div><b>Order #{o._id?.slice(-7).toUpperCase()}</b><small>{new Date(o.createdAt).toLocaleDateString("en-IN")}</small></div><div>{o.items?.length} items</div><b>{money(o.total)}</b><span className="status">{o.status}</span>{user?.role==="admin"&&<select value={o.status} onChange={e=>changeStatus(o._id,e.target.value)}>{["Processing","Shipped","Delivered","Cancelled"].map(s=><option>{s}</option>)}</select>}</div>):<div className="empty"><Package/><h3>No orders yet</h3><p>Your next favourite is just around the corner.</p><button className="primary" onClick={()=>setPage("shop")}>Start exploring</button></div>}</main>}
  {page==="account"&&<main className="page-wrap"><div className="page-title"><div className="eyebrow">YOUR NOVACART SPACE</div><h1>Hello, <em>{user?.name||"there"}.</em></h1></div><div className="account-panel"><UserRound size={30}/><h2>{user?.name}</h2><p>{user?.email}</p><span className="status">{user?.role}</span><div className="account-actions"><button className="outline" onClick={openOrders}>View orders</button>{user?.role==="admin"&&<button className="primary" onClick={()=>setPage("admin")}>Admin dashboard</button>}<button className="outline" onClick={logout}>Sign out <LogOut size={15}/></button></div></div></main>}
  {page==="admin"&&user?.role==="admin"&&<main className="page-wrap"><div className="section-heading"><div><div className="eyebrow">STORE CONTROL</div><h1>Admin <em>studio.</em></h1><p>Manage the collection and keep the store moving.</p></div><button className="primary" onClick={()=>{setSelected(null);setProductForm({name:"",description:"",category:"Tech",price:"",image:"",stock:10});setModal("product");}}>＋ Add product</button></div><div className="admin-grid">{products.map(p=><div className="admin-product" key={p._id}><img src={p.image}/><div><b>{p.name}</b><small>{money(p.price)} · {p.stock} in stock</small></div><button className="outline" onClick={()=>{setSelected({...p,adminEdit:true});setProductForm(p);setModal("product");}}>Edit</button><button className="remove" onClick={()=>deleteProduct(p._id)}><Trash2 size={16}/></button></div>)}</div><button className="outline" onClick={openOrders}>Manage orders <ArrowRight size={15}/></button></main>}
  {page==="about"&&<main className="page-wrap story"><div className="eyebrow">A NOTE FROM US</div><h1>Less noise.<br/><em>More lovely.</em></h1><p>NovaCart is built around a simple idea: everyday objects deserve a little more thought. We bring together useful, well-designed pieces that earn their place in your life.</p><button className="primary" onClick={()=>setPage("shop")}>Explore the edit <ArrowRight size={16}/></button></main>}
  <footer><div className="footer-main"><div className="brand footer-brand"><span className="brand-mark">n</span><span>nova<span className="brand-light">cart</span><small>CURATED FOR YOUR EVERYDAY</small></span></div><p>Thoughtful finds for brighter everyday living.</p><div className="footer-links"><span>SHOP</span><button onClick={()=>setPage("shop")}>All products</button><button onClick={()=>setPage("orders")}>Order tracking</button><button onClick={()=>setPage("about")}>Our story</button></div><div className="footer-links"><span>NEED A HAND?</span><small>hello@novacart.example</small><small>Mon–Fri · 9 AM–6 PM</small></div></div><div className="footer-bottom"><span>© 2026 NovaCart. Made for the everyday.</span><span>GOOD THINGS, GOOD DAYS. ✳</span></div></footer>
  {modal&&<div className="overlay" onClick={()=>setModal(null)}><div className="modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setModal(null)}><X/></button>{modal==="login"||modal==="register"?<><div className="eyebrow">WELCOME TO THE GOOD SIDE</div><h2>{modal==="login"?"Welcome back.":"Your good things start here."}</h2><p className="muted">{modal==="login"?"Sign in to pick up where you left off.":"Create an account and make yourself at home."}</p><form onSubmit={authSubmit}>{modal==="register"&&<input required placeholder="Your name" value={auth.name} onChange={e=>setAuth({...auth,name:e.target.value})}/>}<input required type="email" placeholder="Email address" value={auth.email} onChange={e=>setAuth({...auth,email:e.target.value})}/><input required minLength="8" type="password" placeholder="Password (8+ characters)" value={auth.password} onChange={e=>setAuth({...auth,password:e.target.value})}/><button className="primary full" disabled={busy}>{busy?"Please wait…":modal==="login"?"Sign in":"Create account"}</button></form><p className="switch-auth">{modal==="login"?"New to NovaCart?":"Already have an account?"} <button onClick={()=>setModal(modal==="login"?"register":"login")}>{modal==="login"?"Create an account":"Sign in"}</button></p></>:modal==="product"?<><div className="eyebrow">COLLECTION EDITOR</div><h2>{selected?.adminEdit?"Edit product":"Add a new find"}</h2><form onSubmit={saveProduct}>{["name","description","category","price","image","stock"].map(k=><label className="field" key={k}>{k}<input required value={productForm[k]??""} onChange={e=>setProductForm({...productForm,[k]:e.target.value})}/></label>)}<button className="primary full">Save product</button></form></>:null}</div></div>}
  {selected&&!modal&&<div className="overlay" onClick={()=>setSelected(null)}><div className="detail-modal" onClick={e=>e.stopPropagation()}><button className="modal-close" onClick={()=>setSelected(null)}><X/></button><img src={selected.image}/><div><div className="eyebrow">{selected.category}</div><h2>{selected.name}</h2><div className="detail-rating"><Star size={14} fill="currentColor"/> {selected.rating||4.7} · Loved by our shoppers</div><p>{selected.description}</p><h3>{money(selected.price)}</h3><button className="primary full" onClick={()=>{add(selected);setSelected(null);}}>Add to bag <ShoppingBag size={16}/></button></div></div></div>}
 </div>
}
