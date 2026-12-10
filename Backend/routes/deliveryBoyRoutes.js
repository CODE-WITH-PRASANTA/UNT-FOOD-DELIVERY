import { Router } from "express";
import {
  getDeliveryBoys,
  getDeliveryBoyById,
  createDeliveryBoy,
  updateDeliveryBoy,
  toggleDeliveryBoyStatus,
  deleteDeliveryBoy,
} from "../controllers/deliveryBoyController.js";
import {
  uploadDeliveryBoyImage,
  processDeliveryBoyImage,
} from "../middleware/uploadMiddleware.js";

const router = Router();

router.get("/", getDeliveryBoys);
router.get("/:id", getDeliveryBoyById);
router.post("/", uploadDeliveryBoyImage, processDeliveryBoyImage, createDeliveryBoy);
router.put("/:id", uploadDeliveryBoyImage, processDeliveryBoyImage, updateDeliveryBoy);
router.patch("/:id/status", toggleDeliveryBoyStatus);
router.delete("/:id", deleteDeliveryBoy);

export default router;
