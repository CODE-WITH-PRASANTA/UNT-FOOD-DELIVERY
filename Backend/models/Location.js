import mongoose from "mongoose";

const locationSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, unique: true },
    state: { type: String, required: true, trim: true },
    city: { type: String, required: true, trim: true },
    place: { type: String, required: true, trim: true },
    pincode: { type: String, required: true, trim: true },
    popular: { type: Boolean, default: false },
    status: { type: String, enum: ["Active", "Inactive"], default: "Active" },
  },
  { timestamps: true }
);

export default mongoose.model("Location", locationSchema);
