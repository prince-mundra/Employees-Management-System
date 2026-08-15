import mongoose from "mongoose";

const attendanceSchema = new mongoose.Schema(
    {
        employeeId: { type: mongoose.Schema.Types.ObjectId, ref: "Employee", required: true, index: true },
        date: { type: Date, required: true, index: true },
        checkIn: { type: Date, default: null },
        checkOut: { type: Date, default: null },
        status: { type: String, enum: ["PRESENT", "ABSENT", "LATE"], default: "PRESENT", index: true },
        workingHours: { type: Number, default: null, min: 0 },
        dayType: {
            type: String,
            enum: ["Full Day", "Three Quarter Day", "Half Day", "Short Day"],
            default: null,
        },
        isLate: { type: Boolean, default: false },
        lateMinutes: { type: Number, default: 0, min: 0 },
        earlyCheckout: { type: Boolean, default: false },
        earlyCheckoutMinutes: { type: Number, default: 0, min: 0 },
    },
    { timestamps: true }
);

attendanceSchema.index({ employeeId: 1, date: 1 }, { unique: true });
attendanceSchema.index({ date: -1, status: 1 });

export default mongoose.model("Attendance", attendanceSchema);
