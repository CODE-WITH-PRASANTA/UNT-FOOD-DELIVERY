import mongoose from "mongoose";

const foodSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    description: { type: String, default: "" },
    price: { type: Number, required: true },
    mrp: { type: Number, default: null },
    badge: { type: String, default: "" },
    emoji: { type: String, default: "🍽️" },
    image: { type: String, default: "" },
    rating: { type: Number, default: 4.5 },
    reviews: { type: String, default: "120" },
    category: { type: String, default: "General" },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", default: null },
    isVeg: { type: Boolean, default: true },
    isAvailable: { type: Boolean, default: true },
  },
  { timestamps: true }
);

export default mongoose.model("Food", foodSchema);
