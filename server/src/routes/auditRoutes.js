import { Router } from "express";
import { getAuditLogs } from "../controllers/auditController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = Router();

router.get("/", protect, authorize("ADMIN"), getAuditLogs);

export default router;
