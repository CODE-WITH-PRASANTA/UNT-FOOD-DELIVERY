import PromoCode from "../models/PromoCode.js";

const buildPromoLabel = (promo) => {
  if (promo.title) return promo.title;
  if (promo.discountType === "free_delivery") return "Free delivery";
  if (promo.discountType === "percentage") {
    const cap = promo.maxDiscount > 0 ? ` (up to ₹${promo.maxDiscount})` : "";
    return `${promo.discountValue}% off${cap}`;
  }
  return `₹${promo.discountValue} off`;
};

const computeDiscount = (promo, subtotal) => {
  if (promo.discountType === "free_delivery") return 0;
  if (promo.discountType === "percentage") {
    const raw = Math.round((subtotal * Number(promo.discountValue || 0)) / 100);
    return promo.maxDiscount > 0 ? Math.min(raw, Number(promo.maxDiscount)) : raw;
  }
  return Math.min(Number(promo.discountValue || 0), subtotal);
};

export const getMyPromoCodes = async (req, res) => {
  try {
    const restId = req.user?.restaurant || req.query.restaurant;
    if (!restId && req.user?.role !== "admin") {
      return res.status(400).json({ success: false, message: "Restaurant account not linked" });
    }
    const filter = req.user?.role === "admin" && !restId ? {} : { restaurant: restId };
    const items = await PromoCode.find(filter)
      .populate("restaurant", "restaurantName city")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getActivePromoCodes = async (req, res) => {
  try {
    const now = new Date();
    const filter = {
      isPublished: true,
      $or: [{ expiryDate: null }, { expiryDate: { $gte: now } }],
    };
    if (req.query.restaurantIds) {
      const ids = String(req.query.restaurantIds)
        .split(",")
        .map((s) => s.trim())
        .filter(Boolean);
      if (ids.length > 0) filter.restaurant = { $in: ids };
    }
    const items = await PromoCode.find(filter)
      .populate("restaurant", "restaurantName")
      .sort({ createdAt: -1 });

    const usable = items.filter((p) => !(p.usageLimit > 0 && p.usedCount >= p.usageLimit));
    res.json({ success: true, count: usable.length, data: usable });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createPromoCode = async (req, res) => {
  try {
    const restId = req.user?.restaurant || req.body.restaurant;
    if (!restId) {
      return res.status(400).json({ success: false, message: "Restaurant account is required" });
    }

    const code = (req.body.code || "").trim().toUpperCase().replace(/[^A-Z0-9_-]/g, "");
    const title = (req.body.title || "").trim();
    const discountType = ["percentage", "flat", "free_delivery"].includes(req.body.discountType)
      ? req.body.discountType
      : "percentage";
    const discountValue = Number(req.body.discountValue || 0);
    const maxDiscount = Number(req.body.maxDiscount || 0);
    const minOrderAmount = Number(req.body.minOrderAmount || 0);
    const usageLimit = Number(req.body.usageLimit || 0);
    const expiryDate = req.body.expiryDate ? new Date(req.body.expiryDate) : null;
    const isPublished = req.body.isPublished !== undefined ? Boolean(req.body.isPublished) : true;

    if (!code || code.length < 3) {
      return res.status(400).json({ success: false, message: "Promo code must be at least 3 characters" });
    }
    if (discountType !== "free_delivery" && (!Number.isFinite(discountValue) || discountValue <= 0)) {
      return res.status(400).json({ success: false, message: "Discount value must be greater than 0" });
    }
    if (discountType === "percentage" && discountValue > 100) {
      return res.status(400).json({ success: false, message: "Percentage discount cannot exceed 100%" });
    }

    const exists = await PromoCode.findOne({ code });
    if (exists) {
      return res.status(409).json({ success: false, message: `Promo code "${code}" already exists` });
    }

    const promo = await PromoCode.create({
      code,
      title,
      discountType,
      discountValue: discountType === "free_delivery" ? 0 : discountValue,
      maxDiscount: discountType === "percentage" ? Math.max(0, maxDiscount) : 0,
      minOrderAmount: Math.max(0, minOrderAmount),
      expiryDate,
      usageLimit: Math.max(0, usageLimit),
      restaurant: restId,
      isPublished,
    });

    res.status(201).json({ success: true, message: `Promo code "${code}" created`, data: promo });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const togglePublishPromoCode = async (req, res) => {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) {
      return res.status(404).json({ success: false, message: "Promo code not found" });
    }

    const isRestRole = req.user?.role === "restaurant" || req.user?.role === "partner";
    if (isRestRole && String(promo.restaurant) !== String(req.user.restaurant)) {
      return res.status(403).json({ success: false, message: "Not authorized for this promo code" });
    }

    promo.isPublished =
      typeof req.body?.isPublished === "boolean" ? req.body.isPublished : !promo.isPublished;
    await promo.save();

    res.json({
      success: true,
      message: promo.isPublished ? "Promo code published" : "Promo code paused",
      data: promo,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deletePromoCode = async (req, res) => {
  try {
    const promo = await PromoCode.findById(req.params.id);
    if (!promo) {
      return res.status(404).json({ success: false, message: "Promo code not found" });
    }

    const isRestRole = req.user?.role === "restaurant" || req.user?.role === "partner";
    if (isRestRole && String(promo.restaurant) !== String(req.user.restaurant)) {
      return res.status(403).json({ success: false, message: "Not authorized for this promo code" });
    }

    await promo.deleteOne();
    res.json({ success: true, message: "Promo code deleted" });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const validatePromoCode = async (req, res) => {
  try {
    const code = (req.body.code || "").trim().toUpperCase();
    const subtotal = Number(req.body.subtotal || 0);
    const restaurantIds = Array.isArray(req.body.restaurantIds)
      ? req.body.restaurantIds.map(String).filter(Boolean)
      : [];

    if (!code) {
      return res.status(400).json({ success: false, message: "Please enter a promo code." });
    }

    const promo = await PromoCode.findOne({ code }).populate("restaurant", "restaurantName");
    if (!promo || !promo.isPublished) {
      return res.status(404).json({ success: false, message: "Invalid or inactive promo code." });
    }

    if (promo.expiryDate && new Date(promo.expiryDate) < new Date()) {
      return res.status(400).json({ success: false, message: "This promo code has expired." });
    }

    if (promo.usageLimit > 0 && promo.usedCount >= promo.usageLimit) {
      return res.status(400).json({ success: false, message: "This promo code usage limit has been reached." });
    }

    if (
      restaurantIds.length > 0 &&
      promo.restaurant?._id &&
      !restaurantIds.includes(String(promo.restaurant._id))
    ) {
      return res.status(400).json({
        success: false,
        message: `This promo code is only valid for ${promo.restaurant.restaurantName || "its restaurant"}.`,
      });
    }

    if (promo.minOrderAmount > 0 && subtotal < promo.minOrderAmount) {
      return res.status(400).json({
        success: false,
        message: `Add items worth ₹${promo.minOrderAmount.toLocaleString("en-IN")} to use ${code}.`,
      });
    }

    const discountAmount = computeDiscount(promo, subtotal);
    res.json({
      success: true,
      data: {
        id: promo._id,
        code: promo.code,
        title: promo.title,
        label: buildPromoLabel(promo),
        discountType: promo.discountType,
        discountValue: promo.discountValue,
        maxDiscount: promo.maxDiscount,
        minOrderAmount: promo.minOrderAmount,
        freeDelivery: promo.discountType === "free_delivery",
        discountAmount,
        restaurantId: promo.restaurant?._id || null,
        restaurantName: promo.restaurant?.restaurantName || "",
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
