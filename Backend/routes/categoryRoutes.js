import { Router } from "express";
import {
  getCategories,
  getCategoryById,
  createCategory,
  updateCategory,
  deleteCategory,
} from "../controllers/categoryController.js";
import { uploadCategoryImage, processCategoryImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getCategories);
router.get("/:id", getCategoryById);
router.post("/", uploadCategoryImage, processCategoryImage, createCategory);
router.put("/:id", uploadCategoryImage, processCategoryImage, updateCategory);
router.delete("/:id", deleteCategory);

export default router;
