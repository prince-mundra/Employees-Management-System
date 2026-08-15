import mongoose from "mongoose";

const auditLogSchema = new mongoose.Schema(
    {
        actor: { type: mongoose.Schema.Types.ObjectId, ref: "User", default: null, index: true },
        action: {
            type: String,
            enum: [
                "EMPLOYEE_CREATED",
                "EMPLOYEE_UPDATED",
                "EMPLOYEE_DELETED",
                "LEAVE_APPROVED",
                "LEAVE_REJECTED",
                "PAYSLIP_GENERATED",
                "PASSWORD_CHANGED",
                "PROFILE_UPDATED",
                "ANNOUNCEMENT_SENT",
            ],
            required: true,
            index: true,
        },
        entityType: { type: String, required: true, trim: true },
        entityId: { type: mongoose.Schema.Types.ObjectId, default: null },
        description: { type: String, required: true, trim: true, maxlength: 500 },
        metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
        ipAddress: { type: String, default: "", maxlength: 100 },
    },
    { timestamps: true }
);

auditLogSchema.index({ createdAt: -1, action: 1 });

export default mongoose.model("AuditLog", auditLogSchema);
