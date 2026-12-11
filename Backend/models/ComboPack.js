import mongoose from "mongoose";

const comboPackSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    description: { type: String, required: true, trim: true },
    includedFoods: [
      {
        food: { type: mongoose.Schema.Types.ObjectId, ref: "Food" },
        name: { type: String, trim: true },
        image: { type: String, default: "" },
        price: { type: Number, default: 0 },
      },
    ],
    original: { type: Number, required: true },
    offer: { type: Number, required: true },
    images: { type: [String], default: [] },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
    featured: { type: Boolean, default: false },
  },
  { timestamps: true }
);

export default mongoose.model("ComboPack", comboPackSchema);
