import { Router } from "express";
import {
  getFoodCategories,
  getFoodCategoryById,
  createFoodCategory,
  updateFoodCategory,
  toggleFoodCategoryStatus,
  toggleFoodCategoryFeatured,
  deleteFoodCategory,
} from "../controllers/foodCategoryController.js";
import {
  uploadFoodCategoryImages,
  processFoodCategoryImages,
} from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getFoodCategories);
router.get("/:id", getFoodCategoryById);
router.post("/", uploadFoodCategoryImages, processFoodCategoryImages, createFoodCategory);
router.put("/:id", uploadFoodCategoryImages, processFoodCategoryImages, updateFoodCategory);
router.patch("/:id/status", toggleFoodCategoryStatus);
router.patch("/:id/featured", toggleFoodCategoryFeatured);
router.delete("/:id", deleteFoodCategory);

export default router;
