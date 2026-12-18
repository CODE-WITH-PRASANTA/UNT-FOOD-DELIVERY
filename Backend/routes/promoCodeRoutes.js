import express from "express";
import {
  getMyPromoCodes,
  getActivePromoCodes,
  createPromoCode,
  togglePublishPromoCode,
  deletePromoCode,
  validatePromoCode,
} from "../controllers/promoCodeController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/active", getActivePromoCodes);
router.post("/validate", validatePromoCode);
router.get("/my", protect, getMyPromoCodes);
router.post("/", protect, createPromoCode);
router.patch("/:id/publish", protect, togglePublishPromoCode);
router.delete("/:id", protect, deletePromoCode);

export default router;
