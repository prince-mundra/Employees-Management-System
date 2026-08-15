import Notification from "../models/Notification.js";

class NotificationService {
    async create({ recipient, type, title, message, link = "", metadata = {} }) {
        if (!recipient || !type || !title || !message) {
            throw new Error("recipient, type, title, and message are required for a notification");
        }

        return Notification.create({
            recipient,
            type,
            title,
            message,
            link,
            metadata,
        });
    }

    async createForMany({ recipients, type, title, message, link = "", metadata = {} }) {
        const uniqueRecipients = [...new Set(recipients.map(String))];
        if (!uniqueRecipients.length) return [];

        return Notification.insertMany(
            uniqueRecipients.map((recipient) => ({
                recipient,
                type,
                title,
                message,
                link,
                metadata,
            }))
        );
    }

    async markRead(notificationId, recipientId) {
        return Notification.findOneAndUpdate(
            { _id: notificationId, recipient: recipientId },
            { isRead: true },
            { new: true }
        );
    }

    async markAllRead(recipientId) {
        return Notification.updateMany({ recipient: recipientId, isRead: false }, { isRead: true });
    }

    async remove(notificationId, recipientId) {
        return Notification.findOneAndDelete({ _id: notificationId, recipient: recipientId });
    }
}

export default new NotificationService();
