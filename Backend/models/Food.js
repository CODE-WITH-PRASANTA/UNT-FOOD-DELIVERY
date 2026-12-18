import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "", trim: true },
    price: { type: Number, required: true },
    mrp: { type: Number, default: null },
    discount: { type: Number, default: 0 },
    stock: { type: Number, default: 0 },
    badge: { type: String, default: "" },
    emoji: { type: String, default: "🍽️" },
    image: { type: String, default: "" },
    images: { type: [String], default: [] },
    rating: { type: Number, default: 0 },
    reviews: { type: String, default: "0" },
    category: { type: String, default: "General" },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", default: null },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    featured: { type: Boolean, default: false },
    sponsored: { type: Boolean, default: false },
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Food", foodSchema);
