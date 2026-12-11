import { Router } from "express";
import {
  register,
  login,
  googleAuth,
  logout,
  forgotPassword,
  verifyOtpOnly,
  verifyOtpAndResetPassword,
  getProfile,
  getSession,
  updateProfile,
  resetFirstPassword,
  getAllUsers,
  getSavedAddresses,
  addSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
} from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";
import { uploadProfileAvatar, processProfileAvatar } from "../middleware/uploadMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.post("/google", googleAuth);
router.post("/logout", logout);
router.post("/forgot-password", forgotPassword);
router.post("/verify-otp", verifyOtpOnly);
router.post("/verify-otp-reset", verifyOtpAndResetPassword);
router.get("/session", getSession);
router.get("/profile", protect, getProfile);
router.put("/profile", protect, uploadProfileAvatar, processProfileAvatar, updateProfile);
router.post("/reset-first-password", protect, resetFirstPassword);
router.get("/addresses", protect, getSavedAddresses);
router.post("/addresses", protect, addSavedAddress);
router.put("/addresses/:addressId", protect, updateSavedAddress);
router.delete("/addresses/:addressId", protect, deleteSavedAddress);
router.get("/users", protect, adminOnly, getAllUsers);

export default router;
