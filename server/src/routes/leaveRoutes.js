import { Router } from "express";
import { applyLeave, exportLeaves, getMyLeaves, getAllLeaves, updateLeaveStatus } from "../controllers/leaveController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.post("/", protect, applyLeave);
router.get("/me", protect, getMyLeaves);
router.get("/export", protect, authorize("ADMIN"), exportLeaves);
router.get("/", protect, authorize("ADMIN"), getAllLeaves);
router.put("/:id/status", protect, authorize("ADMIN"), updateLeaveStatus);

export default router;
