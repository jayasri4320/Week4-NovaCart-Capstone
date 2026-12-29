import mongoose from "mongoose";
const orderSchema = new mongoose.Schema({
  user: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
  items: [{ product: { type: mongoose.Schema.Types.ObjectId, ref: "Product" }, name: String, image: String, price: Number, quantity: Number }],
  total: { type: Number, required: true },
  shipping: { name: String, address: String, city: String, postalCode: String },
  status: { type: String, enum: ["Processing", "Shipped", "Delivered", "Cancelled"], default: "Processing" }
}, { timestamps: true });
export default mongoose.model("Order", orderSchema);
