import express from "express";
import {
  updateAccount,
  updatePassword,
} from "../controllers/authController.js";
import { protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.put("/account", updateAccount);
router.put("/password", updatePassword);

export default router;
