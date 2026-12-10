import { Router } from "express";
import {
  getTestimonials,
  createTestimonial,
  toggleTestimonialStatus,
  deleteTestimonial,
} from "../controllers/testimonialController.js";
import {
  uploadTestimonialImage,
  processTestimonialImage,
} from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getTestimonials);
router.post("/", uploadTestimonialImage, processTestimonialImage, createTestimonial);
router.patch("/:id/status", toggleTestimonialStatus);
router.delete("/:id", deleteTestimonial);

export default router;
