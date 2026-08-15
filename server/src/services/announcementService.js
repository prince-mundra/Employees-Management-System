import Announcement from "../models/Announcement.js";
import Employee from "../models/Employee.js";
import emailService from "./emailService.js";
import notificationService from "./notificationService.js";

class AnnouncementService {
    async getRecipients(announcement) {
        const query = { isDeleted: false };
        if (announcement.target === "ACTIVE") query.employmentStatus = "ACTIVE";
        if (announcement.target === "DEPARTMENT") query.department = announcement.department;
        if (announcement.target === "EMPLOYEE") query._id = announcement.employee;
        return Employee.find(query).select("_id userId email");
    }

    async deliver(announcement) {
        const recipients = await this.getRecipients(announcement);
        const summary = { total: recipients.length, emailSuccess: 0, notificationCount: 0, error: "" };

        try {
            if (announcement.sendEmail && recipients.length) {
                const results = await Promise.all(
                    recipients.map((employee) =>
                        emailService.sendAdminBroadcast(employee.email, announcement.title, announcement.message, {
                            announcementId: announcement._id,
                            createdBy: announcement.createdBy,
                        })
                    )
                );
                summary.emailSuccess = results.filter((result) => result.success).length;
            }

            if (announcement.sendNotification && recipients.length) {
                const notifications = await notificationService.createForMany({
                    recipients: recipients.map((employee) => employee.userId),
                    type: "ADMIN_ANNOUNCEMENT",
                    title: announcement.title,
                    message: announcement.message,
                    link: "/employee",
                    metadata: { announcementId: announcement._id, createdBy: announcement.createdBy },
                });
                summary.notificationCount = notifications.length;
            }

            announcement.status = "SENT";
            announcement.sentAt = new Date();
            announcement.deliverySummary = summary;
            await announcement.save();
            return announcement;
        } catch (error) {
            announcement.status = "FAILED";
            announcement.deliverySummary = { ...summary, error: error.message || "Announcement delivery failed" };
            await announcement.save();
            throw error;
        }
    }

    async dispatchDueAnnouncements() {
        const delivered = [];
        while (true) {
            const announcement = await Announcement.findOneAndUpdate(
                { status: "SCHEDULED", scheduledAt: { $lte: new Date() } },
                { status: "SENDING" },
                { new: true, sort: { scheduledAt: 1 } }
            );
            if (!announcement) break;

            try {
                delivered.push(await this.deliver(announcement));
            } catch (error) {
                console.error("[announcement] scheduled delivery failed:", error.message);
            }
        }
        return delivered;
    }
}

export default new AnnouncementService();
