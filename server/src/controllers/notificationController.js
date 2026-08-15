import EmailLog from "../models/EmailLog.js";
import Employee from "../models/Employee.js";
import Notification from "../models/Notification.js";
import emailService from "../services/emailService.js";
import notificationService from "../services/notificationService.js";
import { clampPagination, escapeRegex, isValidObjectId, sanitizeText } from "../utils/requestUtils.js";

// GET /api/notifications
export const getMyNotifications = async (req, res, next) => {
    try {
        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 50);
        const [notifications, total, unreadCount] = await Promise.all([
            Notification.find({ recipient: req.user._id }).sort({ createdAt: -1 }).skip(skip).limit(limit),
            Notification.countDocuments({ recipient: req.user._id }),
            Notification.countDocuments({ recipient: req.user._id, isRead: false }),
        ]);

        res.json({ notifications, total, unreadCount, page, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        next(err);
    }
};

// GET /api/notifications/unread-count
export const getUnreadNotificationCount = async (req, res, next) => {
    try {
        const unreadCount = await Notification.countDocuments({ recipient: req.user._id, isRead: false });
        res.json({ unreadCount });
    } catch (err) {
        next(err);
    }
};

// PUT /api/notifications/:id/read
export const markNotificationRead = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notification id" });
        const notification = await notificationService.markRead(req.params.id, req.user._id);
        if (!notification) return res.status(404).json({ message: "Notification not found" });
        res.json(notification);
    } catch (err) {
        next(err);
    }
};

// PUT /api/notifications/read-all
export const markAllNotificationsRead = async (req, res, next) => {
    try {
        const result = await notificationService.markAllRead(req.user._id);
        res.json({ message: "Notifications marked as read", modifiedCount: result.modifiedCount });
    } catch (err) {
        next(err);
    }
};

// DELETE /api/notifications/:id
export const deleteNotification = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid notification id" });
        const notification = await notificationService.remove(req.params.id, req.user._id);
        if (!notification) return res.status(404).json({ message: "Notification not found" });
        res.json({ message: "Notification deleted" });
    } catch (err) {
        next(err);
    }
};

// GET /api/notifications/logs (admin)
export const getEmailLogs = async (req, res, next) => {
    try {
        const { status, search } = req.query;
        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const query = {};

        if (status && ["SENT", "FAILED"].includes(status)) query.status = status;
        if (search) {
            const pattern = new RegExp(escapeRegex(String(search)), "i");
            query.$or = [{ recipient: pattern }, { subject: pattern }, { template: pattern }];
        }

        const [logs, total] = await Promise.all([
            EmailLog.find(query).sort({ createdAt: -1 }).skip(skip).limit(limit),
            EmailLog.countDocuments(query),
        ]);

        res.json({ logs, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        next(err);
    }
};

// POST /api/notifications/logs/:id/resend (admin)
export const resendEmailLog = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid email log id" });
        const log = await emailService.resendLog(req.params.id);
        res.json({ message: "Email resend queued", log });
    } catch (err) {
        next(err);
    }
};

// POST /api/notifications/broadcast (admin)
export const broadcastEmail = async (req, res, next) => {
    try {
        const title = sanitizeText(req.body.title, 140);
        const message = sanitizeText(req.body.message, 3000);
        const target = req.body.target || "ALL";
        const department = sanitizeText(req.body.department, 100);
        const employeeId = req.body.employeeId;

        if (!title || !message) return res.status(400).json({ message: "Title and message are required" });

        const query = { isDeleted: false };
        if (target === "ACTIVE") query.employmentStatus = "ACTIVE";
        if (target === "DEPARTMENT") {
            if (!department) return res.status(400).json({ message: "Department is required" });
            query.department = department;
        }
        if (target === "EMPLOYEE") {
            if (!isValidObjectId(employeeId)) return res.status(400).json({ message: "A valid employee is required" });
            query._id = employeeId;
        }
        if (!["ALL", "ACTIVE", "DEPARTMENT", "EMPLOYEE"].includes(target)) {
            return res.status(400).json({ message: "Invalid broadcast target" });
        }

        const employees = await Employee.find(query).select("userId email");
        const results = await Promise.all(
            employees.map((employee) =>
                emailService.sendAdminBroadcast(employee.email, title, message, {
                    target,
                    createdBy: req.user._id,
                })
            )
        );

        await notificationService.createForMany({
            recipients: employees.map((employee) => employee.userId),
            type: "ADMIN_ANNOUNCEMENT",
            title,
            message,
            link: "/employee",
            metadata: { target, createdBy: req.user._id },
        });

        const successCount = results.filter((result) => result.success).length;
        res.status(201).json({
            message: `Announcement sent to ${successCount} of ${employees.length} employees`,
            successCount,
            total: employees.length,
        });
    } catch (err) {
        next(err);
    }
};
