import crypto from "crypto";
import User from "../models/User.js";
import Employee from "../models/Employee.js";
import { signToken } from "../utils/jwt.js";
import emailService from "../services/emailService.js";
import auditService from "../services/auditService.js";
import notificationService from "../services/notificationService.js";
import { isValidObjectId, sanitizeText } from "../utils/requestUtils.js";

const publicUser = (user) => ({
    id: user._id,
    email: user.email,
    role: user.role,
    name: user.name || "",
});

// POST /api/auth/login
export const login = async (req, res, next) => {
    try {
        const email = sanitizeText(req.body.email, 254).toLowerCase();
        const { password } = req.body;
        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });

        const user = await User.findOne({ email }).select("+password");
        if (!user || !(await user.comparePassword(password))) {
            return res.status(401).json({ message: "Invalid credentials" });
        }

        const token = signToken({ id: user._id, role: user.role });
        res.json({ token, user: publicUser(user) });
    } catch (err) {
        next(err);
    }
};

// POST /api/auth/register (admin creates an employee login)
export const register = async (req, res, next) => {
    try {
        const email = sanitizeText(req.body.email, 254).toLowerCase();
        const { password, role = "EMPLOYEE", employee = {} } = req.body;
        if (!email || !password) return res.status(400).json({ message: "Email and password are required" });
        if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
        if (!["ADMIN", "EMPLOYEE"].includes(role)) return res.status(400).json({ message: "Invalid role" });

        const existing = await User.findOne({ email });
        if (existing) return res.status(409).json({ message: "Email already in use" });

        const user = await User.create({ email, password, role, name: sanitizeText(employee.name, 100) });
        let employeeProfile = null;

        if (role === "EMPLOYEE" && employee) {
            if (!employee.firstName || !employee.lastName || !employee.department || !employee.position) {
                return res.status(400).json({ message: "Employee first name, last name, department, and position are required" });
            }
            employeeProfile = await Employee.create({
                userId: user._id,
                email: user.email,
                firstName: sanitizeText(employee.firstName, 80),
                lastName: sanitizeText(employee.lastName, 80),
                phone: sanitizeText(employee.phone, 30),
                department: sanitizeText(employee.department, 100),
                position: sanitizeText(employee.position, 100),
                basicSalary: Number(employee.basicSalary) || 0,
                allowances: Number(employee.allowances) || 0,
                deductions: Number(employee.deductions) || 0,
                joinDate: employee.joinDate || Date.now(),
            });
            await emailService.sendWelcome(user, employeeProfile, role);
            await notificationService.create({
                recipient: user._id,
                type: "WELCOME",
                title: "Welcome to Employee Management System",
                message: "Your employee account is ready. You can now access the employee portal.",
                link: "/employee",
            });
        }

        const token = signToken({ id: user._id, role: user.role });
        res.status(201).json({ token, user: publicUser(user), employee: employeeProfile });
    } catch (err) {
        next(err);
    }
};

// POST /api/auth/forgot-password
export const forgotPassword = async (req, res, next) => {
    try {
        const email = sanitizeText(req.body.email, 254).toLowerCase();
        const user = await User.findOne({ email });
        // Return the same response to avoid disclosing account existence.
        if (!user) return res.json({ message: "If an account exists, a password reset email has been sent" });

        const rawToken = crypto.randomBytes(32).toString("hex");
        user.resetPasswordToken = crypto.createHash("sha256").update(rawToken).digest("hex");
        user.resetPasswordExpires = new Date(Date.now() + 60 * 60 * 1000);
        await user.save({ validateBeforeSave: false });

        const resetLink = `${process.env.CLIENT_URL || "http://localhost:5173"}/reset-password/${rawToken}`;
        await emailService.sendPasswordReset(user, resetLink);

        res.json({ message: "If an account exists, a password reset email has been sent" });
    } catch (err) {
        next(err);
    }
};

// POST /api/auth/reset-password/:token
export const resetPassword = async (req, res, next) => {
    try {
        const { password } = req.body;
        if (!password || String(password).length < 8) {
            return res.status(400).json({ message: "Password must be at least 8 characters" });
        }
        const token = crypto.createHash("sha256").update(req.params.token).digest("hex");
        const user = await User.findOne({
            resetPasswordToken: token,
            resetPasswordExpires: { $gt: new Date() },
        }).select("+password +resetPasswordToken +resetPasswordExpires");

        if (!user) return res.status(400).json({ message: "Password reset token is invalid or has expired" });

        user.password = password;
        user.resetPasswordToken = undefined;
        user.resetPasswordExpires = undefined;
        await user.save();

        await Promise.all([
            notificationService.create({
                recipient: user._id,
                type: "PASSWORD_CHANGED",
                title: "Password reset completed",
                message: "Your password has been reset successfully.",
                link: user.role === "ADMIN" ? "/admin/settings" : "/employee/settings",
            }),
            auditService.record({
                actor: user._id,
                action: "PASSWORD_CHANGED",
                entityType: "User",
                entityId: user._id,
                description: "Reset account password",
                ipAddress: req.ip,
            }),
        ]);

        res.json({ message: "Password reset successfully" });
    } catch (err) {
        next(err);
    }
};

// GET /api/auth/me
export const me = async (req, res, next) => {
    try {
        const user = req.user;
        let profile = null;
        if (user.role === "EMPLOYEE") {
            profile = await Employee.findOne({ userId: user._id, isDeleted: false });
        }
        res.json({ user: publicUser(user), employee: profile });
    } catch (err) {
        next(err);
    }
};

// PUT /api/settings/account
export const updateAccount = async (req, res, next) => {
    try {
        const user = await User.findById(req.user._id);
        user.name = sanitizeText(req.body.name, 100);
        await user.save();
        res.json({ message: "Account updated", user: publicUser(user) });
    } catch (err) {
        next(err);
    }
};

// PUT /api/settings/password
export const updatePassword = async (req, res, next) => {
    try {
        const { currentPassword, newPassword } = req.body;
        if (!currentPassword || !newPassword || String(newPassword).length < 8) {
            return res.status(400).json({ message: "Current password and a new password of at least 8 characters are required" });
        }

        const user = await User.findById(req.user._id).select("+password");
        if (!user || !(await user.comparePassword(currentPassword))) {
            return res.status(401).json({ message: "Current password is incorrect" });
        }

        user.password = newPassword;
        await user.save();
        await Promise.all([
            notificationService.create({
                recipient: user._id,
                type: "PASSWORD_CHANGED",
                title: "Password changed",
                message: "Your account password was changed successfully.",
                link: user.role === "ADMIN" ? "/admin/settings" : "/employee/settings",
            }),
            auditService.record({
                actor: user._id,
                action: "PASSWORD_CHANGED",
                entityType: "User",
                entityId: user._id,
                description: "Changed account password",
                ipAddress: req.ip,
            }),
        ]);
        res.json({ message: "Password updated successfully" });
    } catch (err) {
        next(err);
    }
};
