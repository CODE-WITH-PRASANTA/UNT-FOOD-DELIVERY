import jwt from "jsonwebtoken";
import Food from "../models/Food.js";
import FoodReview from "../models/FoodReview.js";
import User from "../models/User.js";

const JWT_SECRET = process.env.JWT_SECRET || "unt_food_delivery_super_secret_key_2026";

export const recalculateFoodRating = async (foodId) => {
  if (!foodId) return { rating: 0, count: 0 };
  const published = await FoodReview.find({ food: foodId, isPublished: true }).select("rating");
  const count = published.length;
  const avg =
    count > 0
      ? Math.round((published.reduce((sum, r) => sum + Number(r.rating || 0), 0) / count) * 10) / 10
      : 0;
  await Food.findByIdAndUpdate(foodId, { rating: avg, reviews: String(count) });
  return { rating: avg, count };
};

export const getFoodReviews = async (req, res) => {
  try {
    const filter = {};
    if (req.query.food) filter.food = req.query.food;
    if (req.query.restaurant) filter.restaurant = req.query.restaurant;
    if (req.query.publishedOnly === "true") filter.isPublished = true;

    const items = await FoodReview.find(filter)
      .populate("food", "name category image images rating reviews")
      .populate("restaurant", "restaurantName city")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const getMyRestaurantReviews = async (req, res) => {
  try {
    const restId = req.user?.restaurant || req.query.restaurant;
    if (!restId && req.user?.role !== "admin") {
      return res.status(400).json({ success: false, message: "Restaurant account not linked" });
    }
    const filter = req.user?.role === "admin" && !restId ? {} : { restaurant: restId };
    const items = await FoodReview.find(filter)
      .populate("food", "name category image images rating reviews")
      .populate("restaurant", "restaurantName city")
      .sort({ createdAt: -1 });

    res.json({ success: true, count: items.length, data: items });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const createFoodReview = async (req, res) => {
  try {
    const foodId = req.body.foodId || req.body.food;
    const rating = Number(req.body.rating);
    const comment = (req.body.comment || "").trim();
    let customerName = (req.body.customerName || "").trim();
    let customerEmail = (req.body.customerEmail || "").trim();
    let userId = null;

    const cookieToken = req.cookies?.unt_token;
    const authHeader = req.headers.authorization || "";
    const token = cookieToken || (authHeader.startsWith("Bearer ") ? authHeader.slice(7) : null);
    if (token) {
      try {
        const decoded = jwt.verify(token, JWT_SECRET);
        if (decoded?.id && decoded.id !== "env-admin") {
          const u = await User.findById(decoded.id).select("name email");
          if (u) {
            userId = u._id;
            if (!customerName) customerName = u.name || "";
            if (!customerEmail) customerEmail = u.email || "";
          }
        }
      } catch {
        /* ignore invalid optional token */
      }
    }

    if (!foodId) {
      return res.status(400).json({ success: false, message: "Food ID is required" });
    }
    const food = await Food.findById(foodId).select("_id restaurant name");
    if (!food) {
      return res.status(404).json({ success: false, message: "Food not found" });
    }
    if (!food.restaurant) {
      return res.status(400).json({ success: false, message: "This food is not linked to a restaurant" });
    }
    if (!Number.isFinite(rating) || rating < 1 || rating > 5) {
      return res.status(400).json({ success: false, message: "Rating must be between 1 and 5" });
    }
    if (comment.length < 3) {
      return res.status(400).json({ success: false, message: "Review comment must be at least 3 characters" });
    }
    if (!customerName) {
      return res.status(400).json({ success: false, message: "Your name is required" });
    }

    const review = await FoodReview.create({
      food: food._id,
      restaurant: food.restaurant,
      user: userId,
      customerName,
      customerEmail,
      rating,
      comment,
      isPublished: false,
    });

    res.status(201).json({
      success: true,
      message: "Thank you for your review! We truly appreciate your feedback.",
      data: review,
    });
  } catch (error) {
    res.status(400).json({ success: false, message: error.message });
  }
};

export const togglePublishReview = async (req, res) => {
  try {
    const review = await FoodReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    const isRestRole = req.user?.role === "restaurant" || req.user?.role === "partner";
    if (isRestRole && String(review.restaurant) !== String(req.user.restaurant)) {
      return res.status(403).json({ success: false, message: "Not authorized for this restaurant review" });
    }

    review.isPublished =
      typeof req.body?.isPublished === "boolean" ? req.body.isPublished : !review.isPublished;
    await review.save();

    const stats = await recalculateFoodRating(review.food);

    res.json({
      success: true,
      message: review.isPublished ? "Review published" : "Review unpublished",
      data: review,
      foodRating: stats.rating,
      foodReviewsCount: stats.count,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};

export const deleteFoodReview = async (req, res) => {
  try {
    const review = await FoodReview.findById(req.params.id);
    if (!review) {
      return res.status(404).json({ success: false, message: "Review not found" });
    }

    const isRestRole = req.user?.role === "restaurant" || req.user?.role === "partner";
    if (isRestRole && String(review.restaurant) !== String(req.user.restaurant)) {
      return res.status(403).json({ success: false, message: "Not authorized for this restaurant review" });
    }

    const foodId = review.food;
    await review.deleteOne();
    const stats = await recalculateFoodRating(foodId);

    res.json({
      success: true,
      message: "Review deleted",
      foodRating: stats.rating,
      foodReviewsCount: stats.count,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: error.message });
  }
};
