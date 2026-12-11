import { Router } from "express";
import {
  getSavedAddresses,
  createSavedAddress,
  updateSavedAddress,
  deleteSavedAddress,
} from "../controllers/savedAddressController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.get("/", protect, getSavedAddresses);
router.post("/", protect, createSavedAddress);
router.put("/:id", protect, updateSavedAddress);
router.delete("/:id", protect, deleteSavedAddress);

export default router;
