import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    username: { type: String, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    password: {
      type: String,
      default: "",
      required: function () {
        return this.provider === "email";
      },
    },
    provider: { type: String, enum: ["email", "google"], default: "email" },
    role: { type: String, enum: ["user", "customer", "admin", "partner", "restaurant"], default: "user" },
    restaurant: { type: mongoose.Schema.Types.ObjectId, ref: "Restaurant", default: null },
    mustResetPassword: { type: Boolean, default: false },
    resetOtp: { type: String, default: "" },
    resetOtpExpires: { type: Date, default: null },
    phone: { type: String, default: "" },
    address: { type: String, default: "" },
    savedAddresses: [
      {
        label: { type: String, trim: true, default: "Home" },
        fullName: { type: String, trim: true, default: "" },
        phone: { type: String, trim: true, default: "" },
        address: { type: String, required: true, trim: true },
        city: { type: String, trim: true, default: "" },
        pinCode: { type: String, trim: true, default: "" },
        isDefault: { type: Boolean, default: false },
      },
    ],
    avatar: { type: String, default: "" },
    walletBalance: { type: Number, default: 0 },
  },
  { timestamps: true }
);

userSchema.pre("save", async function () {
  if (!this.isModified("password") || !this.password) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

userSchema.methods.matchPassword = async function (enteredPassword) {
  if (!this.password) return false;
  return bcrypt.compare(enteredPassword, this.password);
};

export default mongoose.model("User", userSchema);
