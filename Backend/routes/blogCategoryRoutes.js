import { Router } from "express";
import {
  getBlogCategories,
  getBlogCategoryById,
  createBlogCategory,
  updateBlogCategory,
  toggleBlogCategoryStatus,
  deleteBlogCategory,
} from "../controllers/blogCategoryController.js";

const router = Router();

router.get("/", getBlogCategories);
router.get("/:id", getBlogCategoryById);
router.post("/", createBlogCategory);
router.put("/:id", updateBlogCategory);
router.patch("/:id/status", toggleBlogCategoryStatus);
router.delete("/:id", deleteBlogCategory);

export default router;
