import mongoose from "mongoose";

const leaveSchema = new mongoose.Schema(
    {
        employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true },
        type: { type: String, enum: ["ANNUAL", "CASUAL", "SICK", "UNPAID"], required: true },
        startDate: { type: Date, required: true },
        endDate: { type: Date, required: true },
        reason: { type: String, required: true },
        status: { type: String, enum: ["PENDING", "APPROVED", "REJECTED"], default: "PENDING" },
    },
    { timestamps: true }
);

export default mongoose.model("Leave", leaveSchema);
