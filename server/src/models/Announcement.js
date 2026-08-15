import mongoose from "mongoose";

const announcementSchema = new mongoose.Schema(
    {
        title: { type: String, required: true, trim: true, maxlength: 140 },
        message: { type: String, required: true, trim: true, maxlength: 3000 },
        target: {
            type: String,
            enum: ["ALL", "ACTIVE", "DEPARTMENT", "EMPLOYEE"],
            default: "ALL",
            index: true,
        },
        department: { type: String, default: "", trim: true },
        employee: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", default: null },
        sendEmail: { type: Boolean, default: true },
        sendNotification: { type: Boolean, default: true },
        scheduledAt: { type: Date, default: null, index: true },
        status: {
            type: String,
            enum: ["SCHEDULED", "SENDING", "SENT", "FAILED", "CANCELLED"],
            default: "SCHEDULED",
            index: true,
        },
        sentAt: { type: Date, default: null },
        createdBy: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true },
        deliverySummary: {
            total: { type: Number, default: 0 },
            emailSuccess: { type: Number, default: 0 },
            notificationCount: { type: Number, default: 0 },
            error: { type: String, default: "" },
        },
    },
    { timestamps: true }
);

announcementSchema.index({ status: 1, scheduledAt: 1 });

export default mongoose.model("Announcement", announcementSchema);
