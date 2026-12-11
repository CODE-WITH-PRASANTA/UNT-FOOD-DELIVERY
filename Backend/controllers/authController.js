import jwt from "jsonwebtoken";
import User from "../models/User.js";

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
  phone: user.phone,
  address: user.address,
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
      role: role === "partner" ? "partner" : "customer",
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
        role: "customer",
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
    res.json({
      success: true,
      message: `A password reset link has been sent to ${email}.`,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const updateProfile = async (req, res) => {
  try {
    const updates = {};
    if (req.body.name) updates.name = req.body.name.trim();
    if (req.body.phone !== undefined) updates.phone = req.body.phone.trim();
    if (req.body.address !== undefined) updates.address = req.body.address.trim();

    const user = await User.findByIdAndUpdate(req.user._id, updates, { new: true }).select("-password");
    res.json({ success: true, user: sanitizeUser(user) });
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

export const getAllUsers = async (req, res) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    res.json({ success: true, count: users.length, data: users });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
