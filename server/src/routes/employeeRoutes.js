import { Router } from "express";
import {
    getEmployees,
    exportEmployees,
    getEmployee,
    createEmployee,
    updateEmployee,
    deleteEmployee,
    getMyProfile,
    updateMyProfile,
} from "../controllers/employeeController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/me/profile", protect, getMyProfile);
router.put("/me/profile", protect, updateMyProfile);

router.get("/", protect, authorize("ADMIN"), getEmployees);
router.post("/", protect, authorize("ADMIN"), createEmployee);
router.get("/export", protect, authorize("ADMIN"), exportEmployees);
router.get("/:id", protect, authorize("ADMIN"), getEmployee);
router.put("/:id", protect, authorize("ADMIN"), updateEmployee);
router.delete("/:id", protect, authorize("ADMIN"), deleteEmployee);

export default router;
