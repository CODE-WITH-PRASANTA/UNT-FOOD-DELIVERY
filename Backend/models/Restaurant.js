import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const restaurantSchema = new mongoose.Schema(
  {
    restaurantRef: { type: String, unique: true },
    restaurantName: { type: String, default: "", trim: true },
    ownerName: { type: String, default: "", trim: true },
    countryCode: { type: String, default: "+91", trim: true },
    supportNumber: { type: String, default: "", trim: true },
    email: { type: String, default: "", trim: true, lowercase: true },
    category: { type: String, default: "", trim: true },
    address: { type: String, default: "", trim: true },
    city: { type: String, default: "", trim: true },
    pinCode: { type: String, default: "", trim: true },
    description: { type: String, default: "" },
    fssaiNumber: { type: String, default: "", trim: true },
    gstNumber: { type: String, default: "", trim: true },
    panNumber: { type: String, default: "", trim: true },
    bankDetails: { type: String, default: "", trim: true },
    accountHolder: { type: String, default: "", trim: true },
    ifscCode: { type: String, default: "", trim: true },
    restaurantImage: { type: String, default: "" },
    fssaiDoc: { type: String, default: "" },
    gstDoc: { type: String, default: "" },
    panDoc: { type: String, default: "" },
    bankDoc: { type: String, default: "" },
    loginId: { type: String, trim: true, lowercase: true, unique: true, sparse: true },
    password: { type: String, default: "" },
    commissionPercent: { type: Number, default: 10, min: 0, max: 100 },
    walletBalance: { type: Number, default: 0 },
    totalCommissionPaid: { type: Number, default: 0 },
    totalOnlineSales: { type: Number, default: 0 },
    status: { type: String, enum: ["Pending", "Approved", "Rejected"], default: "Pending" },
  },
  { timestamps: true }
);

restaurantSchema.pre("save", async function () {
  if (!this.restaurantRef) {
    this.restaurantRef = `RST-${Date.now().toString().slice(-6)}`;
  }
  if (this.isModified("password") && this.password) {
    const salt = await bcrypt.genSalt(10);
    this.password = await bcrypt.hash(this.password, salt);
  }
});

export default mongoose.model("Restaurant", restaurantSchema);
