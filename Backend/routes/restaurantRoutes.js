import { Router } from "express";
import {
  getRestaurants,
  getRestaurantById,
  createRestaurant,
  updateRestaurant,
  updateRestaurantStatus,
  deleteRestaurant,
} from "../controllers/restaurantController.js";
import {
  uploadRestaurantDocs,
  processRestaurantDocs,
} from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getRestaurants);
router.get("/:id", getRestaurantById);
router.post("/", uploadRestaurantDocs, processRestaurantDocs, createRestaurant);
router.put("/:id", uploadRestaurantDocs, processRestaurantDocs, updateRestaurant);
router.patch("/:id/status", updateRestaurantStatus);
router.delete("/:id", deleteRestaurant);

export default router;
