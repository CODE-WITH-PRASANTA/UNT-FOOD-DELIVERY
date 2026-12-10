import { Router } from "express";
import { register, login, getProfile, getAllUsers } from "../controllers/authController.js";
import { protect, adminOnly } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", register);
router.post("/login", login);
router.get("/profile", protect, getProfile);
router.get("/users", protect, adminOnly, getAllUsers);

export default router;
