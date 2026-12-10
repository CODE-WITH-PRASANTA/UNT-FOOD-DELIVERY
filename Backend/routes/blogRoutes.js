import { Router } from "express";
import {
  getBlogs,
  getBlogById,
  getBlogBySlug,
  createBlog,
  updateBlog,
  toggleBlogStatus,
  deleteBlog,
} from "../controllers/blogController.js";
import { uploadBlogImage, processBlogImage } from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getBlogs);
router.get("/slug/:slug", getBlogBySlug);
router.get("/:id", getBlogById);
router.post("/", uploadBlogImage, processBlogImage, createBlog);
router.put("/:id", uploadBlogImage, processBlogImage, updateBlog);
router.patch("/:id/status", toggleBlogStatus);
router.delete("/:id", deleteBlog);

export default router;
