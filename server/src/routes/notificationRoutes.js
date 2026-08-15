import express from "express";
import {
    broadcastEmail,
    deleteNotification,
    getEmailLogs,
    getMyNotifications,
    getUnreadNotificationCount,
    markAllNotificationsRead,
    markNotificationRead,
    resendEmailLog,
} from "../controllers/notificationController.js";
import { authorize, protect } from "../middleware/auth.js";

const router = express.Router();

router.use(protect);

router.get("/", getMyNotifications);
router.get("/unread-count", getUnreadNotificationCount);
router.put("/read-all", markAllNotificationsRead);
router.put("/:id/read", markNotificationRead);
router.delete("/:id", deleteNotification);

router.get("/logs", authorize("ADMIN"), getEmailLogs);
router.post("/logs/:id/resend", authorize("ADMIN"), resendEmailLog);
router.post("/broadcast", authorize("ADMIN"), broadcastEmail);

export default router;
