import Announcement from "../models/Announcement.js";
import announcementService from "../services/announcementService.js";
import auditService from "../services/auditService.js";
import { clampPagination, isValidObjectId, sanitizeText } from "../utils/requestUtils.js";

export const createAnnouncement = async (req, res, next) => {
    try {
        const title = sanitizeText(req.body.title, 140);
        const message = sanitizeText(req.body.message, 3000);
        const target = req.body.target || "ALL";
        const department = sanitizeText(req.body.department, 100);
        const employee = req.body.employee;
        const scheduledAt = req.body.scheduledAt ? new Date(req.body.scheduledAt) : null;

        if (!title || !message) return res.status(400).json({ message: "Title and message are required" });
        if (!["ALL", "ACTIVE", "DEPARTMENT", "EMPLOYEE"].includes(target)) {
            return res.status(400).json({ message: "Invalid announcement target" });
        }
        if (target === "DEPARTMENT" && !department) return res.status(400).json({ message: "Department is required" });
        if (target === "EMPLOYEE" && !isValidObjectId(employee)) return res.status(400).json({ message: "A valid employee is required" });
        if (scheduledAt && Number.isNaN(scheduledAt.getTime())) return res.status(400).json({ message: "Invalid scheduled time" });

        const isScheduled = scheduledAt && scheduledAt > new Date();
        const announcement = await Announcement.create({
            title,
            message,
            target,
            department: target === "DEPARTMENT" ? department : "",
            employee: target === "EMPLOYEE" ? employee : null,
            sendEmail: req.body.sendEmail !== false,
            sendNotification: req.body.sendNotification !== false,
            scheduledAt: isScheduled ? scheduledAt : null,
            status: isScheduled ? "SCHEDULED" : "SENDING",
            createdBy: req.user._id,
        });

        if (isScheduled) {
            await auditService.record({
                actor: req.user._id,
                action: "ANNOUNCEMENT_SENT",
                entityType: "Announcement",
                entityId: announcement._id,
                description: `Scheduled announcement: ${announcement.title}`,
                ipAddress: req.ip,
            });
            return res.status(201).json(announcement);
        }

        const delivered = await announcementService.deliver(announcement);
        await auditService.record({
            actor: req.user._id,
            action: "ANNOUNCEMENT_SENT",
            entityType: "Announcement",
            entityId: delivered._id,
            description: `Sent announcement: ${delivered.title}`,
            ipAddress: req.ip,
        });
        return res.status(201).json(delivered);
    } catch (err) {
        next(err);
    }
};

export const getAnnouncements = async (req, res, next) => {
    try {
        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 50);
        const [announcements, total] = await Promise.all([
            Announcement.find().populate("createdBy", "email name").populate("employee", "firstName lastName email").sort({ createdAt: -1 }).skip(skip).limit(limit),
            Announcement.countDocuments(),
        ]);
        res.json({ announcements, total, page, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        next(err);
    }
};

export const cancelAnnouncement = async (req, res, next) => {
    try {
        if (!isValidObjectId(req.params.id)) return res.status(400).json({ message: "Invalid announcement id" });
        const announcement = await Announcement.findOneAndUpdate(
            { _id: req.params.id, status: "SCHEDULED" },
            { status: "CANCELLED" },
            { new: true }
        );
        if (!announcement) return res.status(404).json({ message: "Scheduled announcement not found" });
        res.json(announcement);
    } catch (err) {
        next(err);
    }
};
