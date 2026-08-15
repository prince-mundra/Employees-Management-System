import { Router } from "express";
import { checkIn, checkOut, exportAttendance, getMyAttendance, getMyAttendanceSummary, getAllAttendance } from "../controllers/attendanceController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.post("/check-in", protect, checkIn);
router.post("/check-out", protect, checkOut);
router.get("/me/summary", protect, getMyAttendanceSummary);
router.get("/me", protect, getMyAttendance);
router.get("/export", protect, authorize("ADMIN"), exportAttendance);
router.get("/", protect, authorize("ADMIN"), getAllAttendance);

export default router;
