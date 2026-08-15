import { Router } from "express";
import { getAdminAnalytics, getAdminDashboard, getEmployeeDashboard } from "../controllers/dashboardController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/admin", protect, authorize("ADMIN"), getAdminDashboard);
router.get("/admin/analytics", protect, authorize("ADMIN"), getAdminAnalytics);
router.get("/employee", protect, authorize("EMPLOYEE"), getEmployeeDashboard);

export default router;
