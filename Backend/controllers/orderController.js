import crypto from "crypto";
import jwt from "jsonwebtoken";
import Order from "../models/Order.js";
import Restaurant from "../models/Restaurant.js";
import Food from "../models/Food.js";
import PromoCode from "../models/PromoCode.js";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "unt_food_delivery_super_secret_key_2026";

const getRequesterUser = async (req) => {
  if (req.user) return req.user;
  const cookieToken = req.cookies?.unt_token;
  const authHeader = req.headers?.authorization || "";
  const token = cookieToken || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null);
  if (!token) return null;
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    if (decoded?.id === "env-admin") return { role: "admin" };
    if (!decoded?.id) return null;
    return await User.findById(decoded.id).select("_id role");
  } catch {
    return null;
  }
};

const isRestrictedOrderRole = (user) => {
  const role = String(user?.role || "").toLowerCase();
  return role === "restaurant" || role === "partner" || role === "admin";
};

const settleOnlineCommission = async (order) => {
  if (
    !order ||
    order.commissionSettled ||
    !order.restaurant ||
    order.paymentMethod === "COD"
  ) {
    return order;
  }

  const restaurant = await Restaurant.findById(order.restaurant);
  if (!restaurant) return order;

  restaurant.walletBalance = (restaurant.walletBalance || 0) + (order.restaurantEarning || 0);
  restaurant.totalCommissionPaid = (restaurant.totalCommissionPaid || 0) + (order.commissionAmount || 0);
  restaurant.totalOnlineSales =
    (restaurant.totalOnlineSales || 0) + (order.restaurantEarning || 0) + (order.commissionAmount || 0);
  await restaurant.save();

  order.commissionSettled = true;
  await order.save();
  return order;
};

export const getAllOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.email) filter.customerEmail = req.query.email;
    if (req.query.restaurant) filter.restaurant = req.query.restaurant;

    const orders = await Order.find(filter)
      .populate("restaurant", "restaurantName ownerName city commissionPercent")
      .sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id).populate(
      "restaurant",
      "restaurantName commissionPercent"
    );
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }
    res.json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createOrder = async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (isRestrictedOrderRole(requester)) {
      return res.status(403).json({
        success: false,
        message: "Restaurant accounts cannot place food orders. Please login with a customer account.",
      });
    }
    const {
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      items,
      subtotal,
      discount,
      deliveryFee,
      tax,
      totalAmount,
      couponCode,
      paymentMethod,
      paymentStatus,
      restaurant: restaurantId,
    } = req.body;

    if (!customerName || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer name, delivery address, and at least one item are required",
      });
    }

    const sub = Number(subtotal) || 0;
    const disc = Number(discount) || 0;
    const total = Number(totalAmount) || 0;
    const baseAmount = Math.max(0, sub - disc) || total;

    let commissionPercent = 0;
    let validRestaurantId = null;

    if (restaurantId) {
      const restDoc = await Restaurant.findById(restaurantId);
      if (restDoc) {
        validRestaurantId = restDoc._id;
        commissionPercent = Number(restDoc.commissionPercent ?? 10);
      }
    }

    const commissionAmount = Math.round(baseAmount * (commissionPercent / 100));
    const restaurantEarning = Math.max(0, baseAmount - commissionAmount);

    const order = await Order.create({
      customerName,
      customerEmail: customerEmail || "",
      customerPhone: customerPhone || "",
      deliveryAddress,
      items,
      subtotal: sub,
      discount: disc,
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 49,
      tax: Number(tax) || 0,
      totalAmount: total,
      couponCode: couponCode || "",
      paymentMethod: paymentMethod || "ONLINE",
      paymentStatus: paymentStatus || "pending",
      restaurant: validRestaurantId,
      commissionPercent,
      commissionAmount,
      restaurantEarning,
      user: req.user ? req.user._id : null,
    });

    if (order.couponCode) {
      await PromoCode.updateOne(
        { code: order.couponCode.trim().toUpperCase() },
        { $inc: { usedCount: 1 } }
      );
    }

    if (order.paymentMethod !== "COD" && order.paymentStatus === "paid" && order.restaurant) {
      await settleOnlineCommission(order);
    }

    res.status(201).json({ success: true, message: "Order placed successfully", data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const updateOrderStatus = async (req, res) => {
  try {
    const { status, paymentStatus } = req.body;
    const updates = {};
    if (status) updates.status = status;
    if (paymentStatus) updates.paymentStatus = paymentStatus;

    const order = await Order.findByIdAndUpdate(req.params.id, updates, {
      new: true,
      runValidators: true,
    });
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    if (
      order.paymentMethod !== "COD" &&
      (order.paymentStatus === "paid" || order.status === "delivered") &&
      order.restaurant &&
      !order.commissionSettled
    ) {
      await settleOnlineCommission(order);
    }

    res.json({ success: true, message: "Order updated", data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const createRazorpayOrder = async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (isRestrictedOrderRole(requester)) {
      return res.status(403).json({
        success: false,
        message: "Restaurant accounts cannot place food orders. Please login with a customer account.",
      });
    }
    const amountRupees = Number(req.body.amount);
    if (!Number.isFinite(amountRupees) || amountRupees <= 0) {
      return res.status(400).json({ success: false, message: "Valid order amount is required" });
    }

    const keyId = process.env.RAZORPAY_KEY_ID;
    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keyId || !keySecret) {
      return res.status(500).json({ success: false, message: "Razorpay keys are not configured" });
    }

    const authHeader = `Basic ${Buffer.from(`${keyId}:${keySecret}`).toString("base64")}`;
    const rzpRes = await fetch("https://api.razorpay.com/v1/orders", {
      method: "POST",
      headers: {
        Authorization: authHeader,
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        amount: Math.round(amountRupees * 100),
        currency: "INR",
        receipt: `unt_${Date.now()}`,
      }),
    });

    const rzpData = await rzpRes.json().catch(() => ({}));
    if (!rzpRes.ok || !rzpData.id) {
      return res.status(502).json({
        success: false,
        message: rzpData?.error?.description || "Failed to initiate Razorpay order",
      });
    }

    res.json({ success: true, keyId, razorpayOrder: rzpData });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Razorpay order creation failed" });
  }
};

export const verifyRazorpayAndCreateOrder = async (req, res) => {
  try {
    const requester = await getRequesterUser(req);
    if (isRestrictedOrderRole(requester)) {
      return res.status(403).json({
        success: false,
        message: "Restaurant accounts cannot place food orders. Please login with a customer account.",
      });
    }
    const {
      razorpay_order_id,
      razorpay_payment_id,
      razorpay_signature,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      items,
      subtotal,
      discount,
      deliveryFee,
      tax,
      totalAmount,
      couponCode,
      restaurant: restaurantId,
    } = req.body;

    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing Razorpay payment verification fields" });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: "Razorpay secret is not configured" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment verification failed: invalid signature" });
    }

    if (!customerName || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer name, delivery address, and at least one item are required",
      });
    }

    const sub = Number(subtotal) || 0;
    const disc = Number(discount) || 0;
    const total = Number(totalAmount) || 0;
    const baseAmount = Math.max(0, sub - disc) || total;

    let resolvedRestaurantId = restaurantId || null;
    if (!resolvedRestaurantId) {
      for (const item of items) {
        if (item.foodId) {
          const foodDoc = await Food.findById(item.foodId).select("restaurant");
          if (foodDoc?.restaurant) {
            resolvedRestaurantId = foodDoc.restaurant;
            break;
          }
        }
      }
    }

    let commissionPercent = 0;
    let validRestaurantId = null;
    if (resolvedRestaurantId) {
      const restDoc = await Restaurant.findById(resolvedRestaurantId);
      if (restDoc) {
        validRestaurantId = restDoc._id;
        commissionPercent = Number(restDoc.commissionPercent ?? 10);
      }
    }

    const commissionAmount = Math.round(baseAmount * (commissionPercent / 100));
    const restaurantEarning = Math.max(0, baseAmount - commissionAmount);

    const order = await Order.create({
      customerName,
      customerEmail: customerEmail || "",
      customerPhone: customerPhone || "",
      deliveryAddress,
      items,
      subtotal: sub,
      discount: disc,
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 49,
      tax: Number(tax) || 0,
      totalAmount: total,
      couponCode: couponCode || "",
      paymentMethod: "RAZORPAY",
      paymentStatus: "paid",
      status: "confirmed",
      razorpayOrderId: razorpay_order_id,
      razorpayPaymentId: razorpay_payment_id,
      razorpaySignature: razorpay_signature,
      restaurant: validRestaurantId,
      commissionPercent,
      commissionAmount,
      restaurantEarning,
      user: req.user ? req.user._id : null,
    });

    if (order.couponCode) {
      await PromoCode.updateOne(
        { code: order.couponCode.trim().toUpperCase() },
        { $inc: { usedCount: 1 } }
      );
    }

    if (order.restaurant) {
      await settleOnlineCommission(order);
    }

    const populated = await Order.findById(order._id).populate(
      "restaurant",
      "restaurantName ownerName city commissionPercent"
    );

    res.status(201).json({
      success: true,
      message: "Payment verified and order placed successfully",
      data: populated || order,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Could not verify payment" });
  }
};

export const recordFailedRazorpayOrder = async (req, res) => {
  try {
    const {
      razorpay_order_id,
      customerName,
      customerEmail,
      customerPhone,
      deliveryAddress,
      items,
      subtotal,
      discount,
      deliveryFee,
      tax,
      totalAmount,
      couponCode,
      restaurant: restaurantId,
    } = req.body;

    if (!customerName || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer name, delivery address, and at least one item are required",
      });
    }

    const sub = Number(subtotal) || 0;
    const disc = Number(discount) || 0;
    const total = Number(totalAmount) || 0;
    const baseAmount = Math.max(0, sub - disc) || total;

    let resolvedRestaurantId = restaurantId || null;
    if (!resolvedRestaurantId) {
      for (const item of items) {
        if (item.foodId) {
          const foodDoc = await Food.findById(item.foodId).select("restaurant");
          if (foodDoc?.restaurant) {
            resolvedRestaurantId = foodDoc.restaurant;
            break;
          }
        }
      }
    }

    let commissionPercent = 0;
    let validRestaurantId = null;
    if (resolvedRestaurantId) {
      const restDoc = await Restaurant.findById(resolvedRestaurantId);
      if (restDoc) {
        validRestaurantId = restDoc._id;
        commissionPercent = Number(restDoc.commissionPercent ?? 10);
      }
    }

    const commissionAmount = Math.round(baseAmount * (commissionPercent / 100));
    const restaurantEarning = Math.max(0, baseAmount - commissionAmount);

    const order = await Order.create({
      customerName,
      customerEmail: customerEmail || "",
      customerPhone: customerPhone || "",
      deliveryAddress,
      items,
      subtotal: sub,
      discount: disc,
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 49,
      tax: Number(tax) || 0,
      totalAmount: total,
      couponCode: couponCode || "",
      paymentMethod: "RAZORPAY",
      paymentStatus: "failed",
      status: "pending",
      razorpayOrderId: razorpay_order_id || "",
      restaurant: validRestaurantId,
      commissionPercent,
      commissionAmount,
      restaurantEarning,
      user: req.user ? req.user._id : null,
    });

    res.status(201).json({ success: true, data: order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const verifyRetryRazorpayPayment = async (req, res) => {
  try {
    const { razorpay_order_id, razorpay_payment_id, razorpay_signature } = req.body;
    if (!razorpay_order_id || !razorpay_payment_id || !razorpay_signature) {
      return res.status(400).json({ success: false, message: "Missing Razorpay verification fields" });
    }

    const keySecret = process.env.RAZORPAY_KEY_SECRET;
    if (!keySecret) {
      return res.status(500).json({ success: false, message: "Razorpay secret is not configured" });
    }

    const expectedSignature = crypto
      .createHmac("sha256", keySecret)
      .update(`${razorpay_order_id}|${razorpay_payment_id}`)
      .digest("hex");

    if (expectedSignature !== razorpay_signature) {
      return res.status(400).json({ success: false, message: "Payment verification failed: invalid signature" });
    }

    const order = await Order.findById(req.params.id);
    if (!order) {
      return res.status(404).json({ success: false, message: "Order not found" });
    }

    order.paymentMethod = "RAZORPAY";
    order.paymentStatus = "paid";
    order.status = order.status === "pending" ? "confirmed" : order.status;
    order.razorpayOrderId = razorpay_order_id;
    order.razorpayPaymentId = razorpay_payment_id;
    order.razorpaySignature = razorpay_signature;
    await order.save();

    if (order.restaurant && !order.commissionSettled) {
      await settleOnlineCommission(order);
    }

    const populated = await Order.findById(order._id).populate(
      "restaurant",
      "restaurantName ownerName city commissionPercent"
    );

    res.json({ success: true, message: "Payment verified and order confirmed", data: populated || order });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message || "Payment verification failed" });
  }
};

export const getOrderStats = async (req, res) => {
  try {
    const orders = await Order.find();
    const totalOrders = orders.length;
    const activeOrders = orders.filter((o) => o.status !== "cancelled" && o.status !== "refunded");
    const totalRevenue = activeOrders.reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const totalCommissionRevenue = activeOrders.reduce((sum, o) => sum + (o.commissionAmount || 0), 0);
    const totalRestaurantEarnings = activeOrders.reduce((sum, o) => sum + (o.restaurantEarning || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
    const refundedOrders = orders.filter((o) => o.status === "refunded").length;

    res.json({
      success: true,
      data: {
        totalOrders,
        totalRevenue,
        totalCommissionRevenue,
        totalRestaurantEarnings,
        pendingOrders,
        deliveredOrders,
        refundedOrders,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
