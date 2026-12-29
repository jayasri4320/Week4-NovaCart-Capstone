import dotenv from "dotenv"; dotenv.config();
import mongoose from "mongoose";
import Product from "./models/Product.js";
const products = [
 {name:"Aura Wireless Headphones",category:"Tech",price:3499,stock:24,featured:true,rating:4.9,image:"https://images.unsplash.com/photo-1505740420928-5e560c06d30e?w=900",description:"Immersive sound, soft memory-foam cushions and all-day battery life."},
 {name:"Minimal Ceramic Watch",category:"Accessories",price:2299,stock:18,featured:true,rating:4.8,image:"https://images.unsplash.com/photo-1523275335684-37898b6baf30?w=900",description:"A timeless everyday watch with a clean dial and refined details."},
 {name:"Everyday Carry Backpack",category:"Lifestyle",price:1899,stock:30,featured:true,rating:4.7,image:"https://images.unsplash.com/photo-1553062407-98eeb64c6a62?w=900",description:"A lightweight, organised backpack made for campus and city life."},
 {name:"Studio Desk Lamp",category:"Home",price:1499,stock:15,rating:4.6,image:"https://images.unsplash.com/photo-1507473885765-e6ed057f782c?w=900",description:"Warm focused lighting with a sculptural, space-saving silhouette."},
 {name:"Everyday Sneakers",category:"Lifestyle",price:2799,stock:21,rating:4.8,image:"https://images.unsplash.com/photo-1542291026-7eec264c27ff?w=900",description:"Comfort-first sneakers with a versatile modern profile."},
 {name:"Smart Fitness Band",category:"Tech",price:1999,stock:27,rating:4.5,image:"https://images.unsplash.com/photo-1557935728-e6d1eaabe558?w=900",description:"Track activity, sleep and daily movement with a bright display."}
];
try { await mongoose.connect(process.env.MONGO_URI); await Product.deleteMany({}); await Product.insertMany(products); console.log("Sample products added."); }
catch(e){ console.error(e.message); process.exitCode=1; }
finally { await mongoose.disconnect(); }
