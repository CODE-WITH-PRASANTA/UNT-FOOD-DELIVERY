import { Router } from "express";
import {
  getAllOrders,
  getOrderById,
  createOrder,
  updateOrderStatus,
  getOrderStats,
  createRazorpayOrder,
  verifyRazorpayAndCreateOrder,
  recordFailedRazorpayOrder,
  verifyRetryRazorpayPayment,
} from "../controllers/orderController.js";

const router = Router();

router.get("/stats", getOrderStats);
router.post("/razorpay/create-order", createRazorpayOrder);
router.post("/razorpay/verify", verifyRazorpayAndCreateOrder);
router.post("/razorpay/failed", recordFailedRazorpayOrder);
router.post("/:id/razorpay/verify", verifyRetryRazorpayPayment);
router.get("/", getAllOrders);
router.get("/:id", getOrderById);
router.post("/", createOrder);
router.put("/:id", updateOrderStatus);

export default router;
