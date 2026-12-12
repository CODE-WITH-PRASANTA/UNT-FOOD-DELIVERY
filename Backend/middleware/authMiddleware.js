import jwt from "jsonwebtoken";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "unt_food_delivery_super_secret_key_2026";

export const protect = async (req, res, next) => {
  try {
    const cookieToken = req.cookies?.unt_token;
    const authHeader = req.headers.authorization || "";
    const headerToken = authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null;
    const token = cookieToken || headerToken;

    if (!token) {
      return res.status(401).json({ success: false, message: "Not authorized, token missing" });
    }

    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded.id === "env-admin" && decoded.role === "admin") {
      req.user = {
        _id: "env-admin",
        id: "env-admin",
        name: process.env.ADMIN_NAME || "Admin",
        username: (process.env.ADMIN_USERNAME || "").trim().toLowerCase(),
        email: (process.env.ADMIN_EMAIL || "").trim().toLowerCase(),
        role: "admin",
      };
      return next();
    }
    const user = await User.findById(decoded.id).select("-password");
    if (!user) {
      return res.status(401).json({ success: false, message: "User not found" });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ success: false, message: "Not authorized, invalid token" });
  }
};

export const adminOnly = (req, res, next) => {
  if (!req.user || req.user.role !== "admin") {
    return res.status(403).json({ success: false, message: "Admin access required" });
  }
  next();
};
