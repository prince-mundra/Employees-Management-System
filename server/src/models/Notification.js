import mongoose from "mongoose";

const notificationSchema = new mongoose.Schema(
    {
        recipient: {
            type: mongoose.Schema.Types.ObjectId,
            ref: "User",
            required: true,
            index: true,
        },
        type: {
            type: String,
            enum: [
                "LEAVE_APPROVED",
                "LEAVE_REJECTED",
                "ATTENDANCE_REMINDER",
                "PAYSLIP_GENERATED",
                "PROFILE_UPDATED",
                "PASSWORD_CHANGED",
                "ADMIN_ANNOUNCEMENT",
                "WELCOME",
            ],
            required: true,
            index: true,
        },
        title: {
            type: String,
            required: true,
            trim: true,
            maxlength: 140,
        },
        message: {
            type: String,
            required: true,
            trim: true,
            maxlength: 1000,
        },
        link: {
            type: String,
            default: "",
            trim: true,
        },
        isRead: {
            type: Boolean,
            default: false,
            index: true,
        },
        metadata: {
            type: mongoose.Schema.Types.Mixed,
            default: {},
        },
    },
    { timestamps: true }
);

notificationSchema.index({ recipient: 1, isRead: 1, createdAt: -1 });

export default mongoose.model("Notification", notificationSchema);
