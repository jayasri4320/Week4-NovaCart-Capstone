import { Router } from "express";
import Order from "../models/Order.js";
import Product from "../models/Product.js";
import { protect, adminOnly } from "../middleware/auth.js";
const router = Router();
router.post("/", protect, async (req, res, next) => {
  try {
    const { items, shipping } = req.body;
    if (!Array.isArray(items) || !items.length || !shipping?.name || !shipping?.address)
      return res.status(400).json({ message: "Cart and shipping details are required." });
    const orderItems = [];
    for (const item of items) {
      const product = await Product.findById(item.productId);
      const qty = Math.max(1, Number(item.quantity) || 1);
      if (!product || product.stock < qty) return res.status(400).json({ message: `${product?.name || "A product"} is unavailable in the requested quantity.` });
      product.stock -= qty;
      await product.save();
      orderItems.push({ product: product._id, name: product.name, image: product.image, price: product.price, quantity: qty });
    }
    const total = orderItems.reduce((sum, item) => sum + item.price * item.quantity, 0);
    const order = await Order.create({ user: req.user._id, items: orderItems, total, shipping });
    res.status(201).json({ order });
  } catch (e) { next(e); }
});
router.get("/my", protect, async (req, res, next) => {
  try { res.json({ orders: await Order.find({ user: req.user._id }).sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.get("/", protect, adminOnly, async (_req, res, next) => {
  try { res.json({ orders: await Order.find().populate("user", "name email").sort({ createdAt: -1 }) }); }
  catch (e) { next(e); }
});
router.patch("/:id/status", protect, adminOnly, async (req, res, next) => {
  try {
    const allowed = ["Processing", "Shipped", "Delivered", "Cancelled"];
    if (!allowed.includes(req.body.status)) return res.status(400).json({ message: "Invalid order status." });
    const order = await Order.findByIdAndUpdate(req.params.id, { status: req.body.status }, { new: true });
    if (!order) return res.status(404).json({ message: "Order not found." });
    res.json({ order });
  } catch (e) { next(e); }
});
export default router;
