import { Router } from "express";
import { createPayslip, exportPayslips, getAllPayslips, getMyPayslips } from "../controllers/payslipController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, authorize("ADMIN"), createPayslip);
router.get("/export", protect, authorize("ADMIN"), exportPayslips);
router.get("/", protect, authorize("ADMIN"), getAllPayslips);
router.get("/me", protect, getMyPayslips);

export default router;
