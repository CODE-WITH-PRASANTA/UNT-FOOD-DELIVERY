import Order from "../models/Order.js";

export const getAllOrders = async (req, res) => {
  try {
    const filter = {};
    if (req.query.status) filter.status = req.query.status;
    if (req.query.email) filter.customerEmail = req.query.email;

    const orders = await Order.find(filter).sort({ createdAt: -1 });
    res.json({ success: true, count: orders.length, data: orders });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getOrderById = async (req, res) => {
  try {
    const order = await Order.findById(req.params.id);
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
    } = req.body;

    if (!customerName || !deliveryAddress || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({
        success: false,
        message: "Customer name, delivery address, and at least one item are required",
      });
    }

    const order = await Order.create({
      customerName,
      customerEmail: customerEmail || "",
      customerPhone: customerPhone || "",
      deliveryAddress,
      items,
      subtotal: Number(subtotal) || 0,
      discount: Number(discount) || 0,
      deliveryFee: deliveryFee !== undefined ? Number(deliveryFee) : 49,
      tax: Number(tax) || 0,
      totalAmount: Number(totalAmount) || 0,
      couponCode: couponCode || "",
      paymentMethod: paymentMethod || "COD",
      user: req.user ? req.user._id : null,
    });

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
    res.json({ success: true, message: "Order updated", data: order });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const getOrderStats = async (req, res) => {
  try {
    const orders = await Order.find();
    const totalOrders = orders.length;
    const totalRevenue = orders
      .filter((o) => o.status !== "cancelled" && o.status !== "refunded")
      .reduce((sum, o) => sum + (o.totalAmount || 0), 0);
    const pendingOrders = orders.filter((o) => o.status === "pending").length;
    const deliveredOrders = orders.filter((o) => o.status === "delivered").length;
    const refundedOrders = orders.filter((o) => o.status === "refunded").length;

    res.json({
      success: true,
      data: { totalOrders, totalRevenue, pendingOrders, deliveredOrders, refundedOrders },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
