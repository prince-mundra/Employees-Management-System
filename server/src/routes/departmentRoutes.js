import { Router } from "express";
import {
    getDepartments,
    createDepartment,
    updateDepartment,
    deleteDepartment,
} from "../controllers/departmentController.js";
import { protect, authorize } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, getDepartments);
router.post("/", protect, authorize("ADMIN"), createDepartment);
router.put("/:id", protect, authorize("ADMIN"), updateDepartment);
router.delete("/:id", protect, authorize("ADMIN"), deleteDepartment);

export default router;
