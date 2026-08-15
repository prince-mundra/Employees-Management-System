import { Router } from "express";
import { forgotPassword, login, me, register, resetPassword } from "../controllers/authController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.post("/login", login);
router.post("/register", protect, authorize("ADMIN"), register);
router.post("/forgot-password", forgotPassword);
router.post("/reset-password/:token", resetPassword);
router.get("/me", protect, me);

export default router;
