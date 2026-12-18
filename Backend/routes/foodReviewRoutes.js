import express from "express";
import {
  getFoodReviews,
  getMyRestaurantReviews,
  createFoodReview,
  togglePublishReview,
  deleteFoodReview,
} from "../controllers/foodReviewController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = express.Router();

router.get("/", getFoodReviews);
router.get("/my", protect, getMyRestaurantReviews);
router.post("/", createFoodReview);
router.patch("/:id/publish", protect, togglePublishReview);
router.delete("/:id", protect, deleteFoodReview);

export default router;
