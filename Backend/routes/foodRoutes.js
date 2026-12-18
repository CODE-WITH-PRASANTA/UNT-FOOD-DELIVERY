import express from "express";
import {
  getFoods,
  getFoodById,
  createFood,
  updateFood,
  toggleFoodStatus,
  toggleFoodFeatured,
  toggleFoodSponsored,
  deleteFood,
} from "../controllers/foodController.js";
import { uploadFoodImages, processFoodImages } from "../middleware/uploadMiddleware.js";

const router = express.Router();

router.get("/", getFoods);
router.get("/:id", getFoodById);
router.post("/", uploadFoodImages, processFoodImages, createFood);
router.put("/:id", uploadFoodImages, processFoodImages, updateFood);
router.patch("/:id/status", toggleFoodStatus);
router.patch("/:id/featured", toggleFoodFeatured);
router.patch("/:id/sponsored", toggleFoodSponsored);
router.delete("/:id", deleteFood);

export default router;
