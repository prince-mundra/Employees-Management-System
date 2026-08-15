import mongoose from "mongoose";

const employeeSchema = new mongoose.Schema(
    {
        userId: { type: mongoose.Schema.Types.ObjectId, ref: "User", required: true, unique: true, index: true },
        firstName: { type: String, required: true, trim: true, maxlength: 80 },
        lastName: { type: String, required: true, trim: true, maxlength: 80 },
        email: { type: String, required: true, lowercase: true, trim: true, index: true },
        phone: { type: String, default: "", trim: true, maxlength: 30 },
        department: { type: String, required: true, trim: true, index: true },
        position: { type: String, required: true, trim: true },
        basicSalary: { type: Number, default: 0, min: 0 },
        allowances: { type: Number, default: 0, min: 0 },
        deductions: { type: Number, default: 0, min: 0 },
        employmentStatus: {
            type: String,
            enum: ["ACTIVE", "ON_LEAVE", "TERMINATED"],
            default: "ACTIVE",
            index: true,
        },
        joinDate: { type: Date, default: Date.now },
        image: { type: String, default: null, trim: true },
        bio: { type: String, default: "", maxlength: 1000 },
        address: { type: String, default: "", maxlength: 300 },
        emergencyContact: {
            name: { type: String, default: "", maxlength: 100 },
            phone: { type: String, default: "", maxlength: 30 },
            relationship: { type: String, default: "", maxlength: 60 },
        },
        skills: { type: [String], default: [] },
        experience: { type: String, default: "", maxlength: 3000 },
        socialLinks: {
            linkedin: { type: String, default: "", maxlength: 300 },
            github: { type: String, default: "", maxlength: 300 },
            website: { type: String, default: "", maxlength: 300 },
        },
        workStartHour: { type: Number, default: 9, min: 0, max: 23 },
        workEndHour: { type: Number, default: 17, min: 0, max: 23 },
        isDeleted: { type: Boolean, default: false, index: true },
    },
    { timestamps: true }
);

employeeSchema.index({ department: 1, employmentStatus: 1, isDeleted: 1, createdAt: -1 });

employeeSchema.set("toJSON", {
    virtuals: true,
    transform: (_doc, ret) => {
        ret.id = ret._id;
        return ret;
    },
});

export default mongoose.model("Employee", employeeSchema);
