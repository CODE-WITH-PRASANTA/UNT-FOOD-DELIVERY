import jwt from "jsonwebtoken";
import User from "../models/User.js";
import Restaurant from "../models/Restaurant.js";
import { sendPasswordResetOtpEmail } from "../utils/mailer.js";
import { deleteUploadedFile } from "../middleware/uploadMiddleware.js";

const JWT_SECRET = process.env.JWT_SECRET || "unt_food_delivery_super_secret_key_2026";

const signToken = (user) =>
  jwt.sign({ id: user._id, role: user.role }, JWT_SECRET, { expiresIn: "7d" });

const setAuthCookie = (res, token, remember = true) => {
  res.cookie("unt_token", token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    ...(remember ? { maxAge: 7 * 24 * 60 * 60 * 1000 } : {}),
  });
};

const sanitizeUser = (user) => ({
  id: user._id,
  name: user.name,
  username: user.username,
  email: user.email,
  role: user.role,
  restaurant: user.restaurant || null,
  mustResetPassword: Boolean(user.mustResetPassword),
  phone: user.phone,
  address: user.address,
  savedAddresses: user.savedAddresses || [],
  avatar: user.avatar,
  walletBalance: user.walletBalance,
});

export const register = async (req, res) => {
  try {
    const { name, email, password, phone, address, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ success: false, message: "Name, email, and password are required" });
    }

    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return res.status(409).json({ success: false, message: "Email already registered" });
    }

    const user = await User.create({
      name,
      username: name.toLowerCase().replace(/\s+/g, "_"),
      email,
      password,
      phone: phone || "",
      address: address || "",
      role: role === "partner" ? "partner" : "user",
    });

    const token = signToken(user);
    setAuthCookie(res, token, true);
    res.status(201).json({ success: true, token, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const login = async (req, res) => {
  try {
    const { identifier, email, password } = req.body;
    const loginId = (identifier || email || "").trim().toLowerCase();

    if (!loginId || !password) {
      return res.status(400).json({ success: false, message: "Credentials and password are required" });
    }

    const adminEmail = (process.env.ADMIN_EMAIL || "").trim().toLowerCase();
    const adminUsername = (process.env.ADMIN_USERNAME || "").trim().toLowerCase();
    const adminPassword = process.env.ADMIN_PASSWORD || "";
    if (
      adminPassword &&
      (loginId === adminEmail || loginId === adminUsername) &&
      password === adminPassword
    ) {
      const adminUser = {
        id: "env-admin",
        name: process.env.ADMIN_NAME || "Admin",
        username: adminUsername,
        email: adminEmail,
        role: "admin",
      };
      const token = signToken({ _id: adminUser.id, role: "admin" });
      setAuthCookie(res, token, req.body.remember !== false);
      return res.json({ success: true, token, user: adminUser });
    }

    const user = await User.findOne({
      $or: [{ email: loginId }, { username: new RegExp(`^${loginId}$`, "i") }],
    });

    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ success: false, message: "Incorrect username/email or password" });
    }

    const token = signToken(user);
    setAuthCookie(res, token, req.body.remember !== false);
    res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const googleAuth = async (req, res) => {
  try {
    const { name, email, picture } = req.body;
    if (!email) {
      return res.status(400).json({ success: false, message: "Google email is required" });
    }
    const cleanEmail = email.trim().toLowerCase();
    let user = await User.findOne({ email: cleanEmail });
    if (!user) {
      user = await User.create({
        name: (name || cleanEmail.split("@")[0]).trim(),
        username: cleanEmail.split("@")[0],
        email: cleanEmail,
        provider: "google",
        avatar: picture || "",
        role: "user",
      });
    } else if (picture && !user.avatar) {
      user.avatar = picture;
      await user.save();
    }

    const token = signToken(user);
    setAuthCookie(res, token, true);
    res.json({ success: true, token, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const forgotPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    if (!email) {
      return res.status(400).json({ success: false, message: "Email address is required" });
    }
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(404).json({ success: false, message: "No account found with this email" });
    }

    const otp = String(Math.floor(100000 + Math.random() * 900000));
    user.resetOtp = otp;
    user.resetOtpExpires = new Date(Date.now() + 10 * 60 * 1000);
    await user.save();

    const mailResult = await sendPasswordResetOtpEmail({
      to: user.email,
      name: user.name,
      otp,
    });

    if (!mailResult.sent) {
      return res.status(500).json({
        success: false,
        message: "Could not send OTP email. Please check mail configuration.",
      });
    }

    res.json({
      success: true,
      message: `A 6-digit OTP has been sent to ${email}.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyOtpOnly = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const otp = (req.body.otp || "").trim();
    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }
    const user = await User.findOne({ email });
    if (!user || !user.resetOtp || user.resetOtp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (!user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ success: false, message: "OTP has expired. Please request a new one." });
    }
    res.json({ success: true, message: "OTP verified successfully" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyOtpAndResetPassword = async (req, res) => {
  try {
    const email = (req.body.email || "").trim().toLowerCase();
    const otp = (req.body.otp || "").trim();
    const newPassword = req.body.newPassword || "";
    const confirmPassword = req.body.confirmPassword;

    if (!email || !otp) {
      return res.status(400).json({ success: false, message: "Email and OTP are required" });
    }
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const user = await User.findOne({ email });
    if (!user || !user.resetOtp || user.resetOtp !== otp) {
      return res.status(400).json({ success: false, message: "Invalid OTP" });
    }
    if (!user.resetOtpExpires || user.resetOtpExpires.getTime() < Date.now()) {
      return res.status(400).json({ success: false, message: "OTP has expired. Please request a new one." });
    }

    user.password = newPassword;
    user.mustResetPassword = false;
    user.resetOtp = "";
    user.resetOtpExpires = null;
    await user.save();

    if (user.restaurant) {
      const rest = await Restaurant.findById(user.restaurant);
      if (rest) {
        rest.password = newPassword;
        await rest.save();
      }
    }

    res.json({
      success: true,
      message: "Password reset successfully",
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const existing = await User.findById(req.user._id);
    if (!existing) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    if (req.body.name) existing.name = req.body.name.trim();
    if (req.body.phone !== undefined) existing.phone = req.body.phone.trim();
    if (req.body.address !== undefined) existing.address = req.body.address.trim();

    if (req.uploadedImagePath) {
      if (existing.avatar && existing.avatar.startsWith("/uploads/profile/")) {
        await deleteUploadedFile(existing.avatar);
      }
      existing.avatar = req.uploadedImagePath;
    }

    await existing.save();
    res.json({ success: true, user: sanitizeUser(existing) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const logout = async (req, res) => {
  res.clearCookie("unt_token", {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
  });
  res.json({ success: true, message: "Logged out successfully" });
};

export const getProfile = async (req, res) => {
  res.json({ success: true, user: sanitizeUser(req.user) });
};

export const getSession = async (req, res) => {
  try {
    const token =
      req.cookies?.unt_token ||
      (req.headers.authorization?.startsWith("Bearer ")
        ? req.headers.authorization.split(" ")[1]
        : null);
    if (!token) {
      return res.json({ success: true, authenticated: false, user: null });
    }
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.id === "env-admin" && decoded.role === "admin") {
      return res.json({
        success: true,
        authenticated: true,
        user: {
          id: "env-admin",
          name: process.env.ADMIN_NAME || "Admin",
          username: (process.env.ADMIN_USERNAME || "").trim().toLowerCase(),
          email: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
          role: "admin",
        },
      });
    }
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.json({ success: true, authenticated: false, user: null });
    }
    return res.json({ success: true, authenticated: true, user: sanitizeUser(user) });
  } catch {
    return res.json({ success: true, authenticated: false, user: null });
  }
};

export const resetFirstPassword = async (req, res) => {
  try {
    const { newPassword, confirmPassword } = req.body;
    if (!newPassword || newPassword.length < 6) {
      return res.status(400).json({ success: false, message: "New password must be at least 6 characters" });
    }
    if (confirmPassword !== undefined && newPassword !== confirmPassword) {
      return res.status(400).json({ success: false, message: "Passwords do not match" });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ success: false, message: "User not found" });
    }

    user.password = newPassword;
    user.mustResetPassword = false;
    await user.save();

    if (user.restaurant) {
      const rest = await Restaurant.findById(user.restaurant);
      if (rest) {
        rest.password = newPassword;
        await rest.save();
      }
    }

    res.json({
      success: true,
      message: "Password updated successfully",
      user: sanitizeUser(user),
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getSavedAddresses = async (req, res) => {
  try {
    const user = await User.findById(req.user._id).select("savedAddresses");
    if (!user) return res.status(404).json({ success: false, message: "User not found" });
    res.json({ success: true, data: user.savedAddresses || [] });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const addSavedAddress = async (req, res) => {
  try {
    const { label, fullName, phone, address, city, pinCode, isDefault } = req.body;
    if (!address || !address.trim()) {
      return res.status(400).json({ success: false, message: "Address is required" });
    }
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const makeDefault = Boolean(isDefault) || user.savedAddresses.length === 0;
    if (makeDefault) {
      user.savedAddresses.forEach((a) => { a.isDefault = false; });
      user.address = address.trim();
    }

    user.savedAddresses.push({
      label: (label || "Home").trim(),
      fullName: (fullName || user.name || "").trim(),
      phone: (phone || user.phone || "").trim(),
      address: address.trim(),
      city: (city || "").trim(),
      pinCode: (pinCode || "").trim(),
      isDefault: makeDefault,
    });

    await user.save();
    res.status(201).json({ success: true, data: user.savedAddresses, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateSavedAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const { label, fullName, phone, address, city, pinCode, isDefault } = req.body;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const target = user.savedAddresses.id(addressId);
    if (!target) return res.status(404).json({ success: false, message: "Address not found" });

    if (isDefault) {
      user.savedAddresses.forEach((a) => { a.isDefault = false; });
      target.isDefault = true;
    }
    if (label !== undefined) target.label = label.trim() || "Home";
    if (fullName !== undefined) target.fullName = fullName.trim();
    if (phone !== undefined) target.phone = phone.trim();
    if (address !== undefined && address.trim()) target.address = address.trim();
    if (city !== undefined) target.city = city.trim();
    if (pinCode !== undefined) target.pinCode = pinCode.trim();

    if (target.isDefault) user.address = target.address;
    await user.save();
    res.json({ success: true, data: user.savedAddresses, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteSavedAddress = async (req, res) => {
  try {
    const { addressId } = req.params;
    const user = await User.findById(req.user._id);
    if (!user) return res.status(404).json({ success: false, message: "User not found" });

    const target = user.savedAddresses.id(addressId);
    if (!target) return res.status(404).json({ success: false, message: "Address not found" });

    const wasDefault = target.isDefault;
    target.deleteOne();

    if (wasDefault && user.savedAddresses.length > 0) {
      user.savedAddresses[0].isDefault = true;
      user.address = user.savedAddresses[0].address;
    } else if (user.savedAddresses.length === 0) {
      user.address = "";
    }

    await user.save();
    res.json({ success: true, data: user.savedAddresses, user: sanitizeUser(user) });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
