import mongoose from "mongoose";

const emailLogSchema = new mongoose.Schema(
    {
        recipient: { type: String, required: true, trim: true, lowercase: true, index: true },
        subject: { type: String, required: true, trim: true, maxlength: 180 },
        template: { type: String, required: true, trim: true, index: true },
        html: { type: String, required: true },
        status: {
            type: String,
            enum: ["SENT", "FAILED", "SIMULATED"],
            default: "SENT",
            index: true,
        },
        error: { type: String, default: "" },
        metadata: { type: mongoose.Schema.Types.Mixed, default: {} },
        retryOf: { type: mongoose.Schema.Types.ObjectId, ref: "EmailLog", default: null },
    },
    { timestamps: true }
);

emailLogSchema.index({ createdAt: -1, status: 1 });

export default mongoose.model("EmailLog", emailLogSchema);
