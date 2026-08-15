import Employee from "../models/Employee.js";
import User from "../models/User.js";
import auditService from "../services/auditService.js";
import emailService from "../services/emailService.js";
import notificationService from "../services/notificationService.js";
import { sendCsv, sendPdf } from "../utils/exportUtils.js";
import { clampPagination, escapeRegex, sanitizeText } from "../utils/requestUtils.js";

const employeeSort = (sort) => {
    if (sort === "oldest") return { createdAt: 1 };
    if (sort === "alphabetical") return { firstName: 1, lastName: 1 };
    return { createdAt: -1 };
};

const publicEmployeeFields = "firstName lastName email phone department position basicSalary allowances deductions employmentStatus joinDate image bio address emergencyContact skills experience socialLinks workStartHour workEndHour";

const cleanProfileFields = (body) => ({
    firstName: sanitizeText(body.firstName, 80),
    lastName: sanitizeText(body.lastName, 80),
    phone: sanitizeText(body.phone, 30),
    bio: sanitizeText(body.bio, 1000),
    image: sanitizeText(body.image, 500) || null,
    address: sanitizeText(body.address, 300),
    emergencyContact: {
        name: sanitizeText(body.emergencyContact?.name, 100),
        phone: sanitizeText(body.emergencyContact?.phone, 30),
        relationship: sanitizeText(body.emergencyContact?.relationship, 60),
    },
    skills: Array.isArray(body.skills) ? body.skills.map((skill) => sanitizeText(skill, 50)).filter(Boolean).slice(0, 25) : [],
    experience: sanitizeText(body.experience, 3000),
    socialLinks: {
        linkedin: sanitizeText(body.socialLinks?.linkedin, 300),
        github: sanitizeText(body.socialLinks?.github, 300),
        website: sanitizeText(body.socialLinks?.website, 300),
    },
});

// GET /api/employees (supports ?page=&limit=&search=&department=&status=&sort=)
export const getEmployees = async (req, res, next) => {
    try {
        const { search, department, status, sort = "newest" } = req.query;
        const query = { isDeleted: false };
        if (department) query.department = sanitizeText(department, 100);
        if (status) query.employmentStatus = status;
        if (search) {
            const pattern = new RegExp(escapeRegex(String(search)), "i");
            query.$or = [{ firstName: pattern }, { lastName: pattern }, { email: pattern }, { position: pattern }];
        }

        const usePagination = req.query.page !== undefined || req.query.limit !== undefined;
        if (!usePagination) {
            const employees = await Employee.find(query).populate("userId", "email role").sort(employeeSort(sort));
            return res.json(employees);
        }

        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const [employees, total] = await Promise.all([
            Employee.find(query).populate("userId", "email role").sort(employeeSort(sort)).skip(skip).limit(limit),
            Employee.countDocuments(query),
        ]);
        return res.json({ data: employees, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        return next(err);
    }
};

// GET /api/employees/export?format=csv|pdf
export const exportEmployees = async (req, res, next) => {
    try {
        const format = String(req.query.format || "csv").toLowerCase();
        if (!["csv", "pdf"].includes(format)) return res.status(400).json({ message: "Export format must be csv or pdf" });

        const query = { isDeleted: false };
        if (req.query.department) query.department = sanitizeText(req.query.department, 100);
        if (req.query.status) query.employmentStatus = req.query.status;
        const employees = await Employee.find(query).sort(employeeSort(req.query.sort));
        const headers = [
            { key: "name", label: "Name" },
            { key: "email", label: "Email" },
            { key: "department", label: "Department" },
            { key: "position", label: "Position" },
            { key: "status", label: "Status" },
            { key: "joinDate", label: "Join Date" },
        ];
        const rows = employees.map((employee) => ({
            name: `${employee.firstName} ${employee.lastName}`,
            email: employee.email,
            department: employee.department,
            position: employee.position,
            status: employee.employmentStatus,
            joinDate: new Date(employee.joinDate).toLocaleDateString(),
        }));
        return format === "csv" ? sendCsv(res, "employees", headers, rows) : sendPdf(res, "employees", "Employee Directory", headers, rows);
    } catch (err) {
        return next(err);
    }
};

// GET /api/employees/:id
export const getEmployee = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false }).populate("userId", "email role");
        if (!employee) return res.status(404).json({ message: "Employee not found" });
        return res.json(employee);
    } catch (err) {
        return next(err);
    }
};

// POST /api/employees (creates User + Employee together)
export const createEmployee = async (req, res, next) => {
    try {
        const { email, password, firstName, lastName, phone, department, position, basicSalary, allowances, deductions, joinDate, bio } = req.body;
        const normalizedEmail = sanitizeText(email, 254).toLowerCase();
        if (!normalizedEmail || !password || !firstName || !lastName || !department || !position) {
            return res.status(400).json({ message: "email, password, firstName, lastName, department, and position are required" });
        }
        if (String(password).length < 8) return res.status(400).json({ message: "Password must be at least 8 characters" });
        if (await User.findOne({ email: normalizedEmail })) return res.status(409).json({ message: "Email already in use" });

        const user = await User.create({ email: normalizedEmail, password, role: "EMPLOYEE" });
        const employee = await Employee.create({
            userId: user._id,
            email: user.email,
            firstName: sanitizeText(firstName, 80),
            lastName: sanitizeText(lastName, 80),
            phone: sanitizeText(phone, 30),
            department: sanitizeText(department, 100),
            position: sanitizeText(position, 100),
            basicSalary: Number(basicSalary) || 0,
            allowances: Number(allowances) || 0,
            deductions: Number(deductions) || 0,
            joinDate: joinDate || Date.now(),
            bio: sanitizeText(bio, 1000),
        });

        await Promise.all([
            emailService.sendWelcome(user, employee, "EMPLOYEE"),
            notificationService.create({
                recipient: user._id,
                type: "WELCOME",
                title: "Welcome to Employee Management System",
                message: "Your employee account is ready. You can now sign in to the portal.",
                link: "/employee",
            }),
            auditService.record({
                actor: req.user._id,
                action: "EMPLOYEE_CREATED",
                entityType: "Employee",
                entityId: employee._id,
                description: `Created employee ${employee.firstName} ${employee.lastName}`,
                metadata: { email: employee.email },
                ipAddress: req.ip,
            }),
        ]);

        return res.status(201).json(employee);
    } catch (err) {
        return next(err);
    }
};

// PUT /api/employees/:id
export const updateEmployee = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        const editable = [
            "firstName", "lastName", "phone", "department", "position", "basicSalary", "allowances", "deductions",
            "employmentStatus", "joinDate", "bio", "image", "address", "emergencyContact", "skills", "experience", "socialLinks",
            "workStartHour", "workEndHour",
        ];
        editable.forEach((field) => {
            if (req.body[field] !== undefined) employee[field] = req.body[field];
        });
        await employee.save();

        await auditService.record({
            actor: req.user._id,
            action: "EMPLOYEE_UPDATED",
            entityType: "Employee",
            entityId: employee._id,
            description: `Updated employee ${employee.firstName} ${employee.lastName}`,
            ipAddress: req.ip,
        });
        return res.json(employee);
    } catch (err) {
        return next(err);
    }
};

// DELETE /api/employees/:id (soft delete)
export const deleteEmployee = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ _id: req.params.id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee not found" });
        employee.isDeleted = true;
        await employee.save();

        await auditService.record({
            actor: req.user._id,
            action: "EMPLOYEE_DELETED",
            entityType: "Employee",
            entityId: employee._id,
            description: `Removed employee ${employee.firstName} ${employee.lastName}`,
            ipAddress: req.ip,
        });
        return res.json({ message: "Employee removed" });
    } catch (err) {
        return next(err);
    }
};

// GET /api/employees/me/profile
export const getMyProfile = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false }).select(publicEmployeeFields);
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });
        return res.json(employee);
    } catch (err) {
        return next(err);
    }
};

// PUT /api/employees/me/profile
export const updateMyProfile = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        Object.assign(employee, cleanProfileFields({ ...employee.toObject(), ...req.body }));
        await employee.save();

        await Promise.all([
            notificationService.create({
                recipient: req.user._id,
                type: "PROFILE_UPDATED",
                title: "Profile updated",
                message: "Your employee profile was updated successfully.",
                link: "/employee/profile",
            }),
            auditService.record({
                actor: req.user._id,
                action: "PROFILE_UPDATED",
                entityType: "Employee",
                entityId: employee._id,
                description: "Updated employee profile",
                ipAddress: req.ip,
            }),
        ]);
        return res.json(employee);
    } catch (err) {
        return next(err);
    }
};
