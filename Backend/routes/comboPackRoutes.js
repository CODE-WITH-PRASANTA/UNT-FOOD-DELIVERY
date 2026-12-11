import express from "express";
import {
  getComboPacks,
  getComboPackById,
  createComboPack,
  updateComboPack,
  toggleComboPackStatus,
  toggleComboPackFeatured,
  deleteComboPack,
} from "../controllers/comboPackController.js";
import { uploadComboPackImages, processComboPackImages } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getComboPacks);
router.get("/:id", getComboPackById);
router.post("/", uploadComboPackImages, processComboPackImages, createComboPack);
router.put("/:id", uploadComboPackImages, processComboPackImages, updateComboPack);
router.patch("/:id/status", toggleComboPackStatus);
router.patch("/:id/featured", toggleComboPackFeatured);
router.delete("/:id", deleteComboPack);

export default router;
