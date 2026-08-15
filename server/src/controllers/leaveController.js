import Leave from "../models/Leave.js";
import Employee from "../models/Employee.js";
import User from "../models/User.js";
import auditService from "../services/auditService.js";
import emailService from "../services/emailService.js";
import notificationService from "../services/notificationService.js";
import { leaveApplicationNoticeTemplate } from "../utils/emailTemplates.js";
import { sendCsv, sendPdf } from "../utils/exportUtils.js";
import { clampPagination, sanitizeText } from "../utils/requestUtils.js";

const leaveSort = (sort) => (sort === "oldest" ? { createdAt: 1 } : { createdAt: -1 });

const dayBounds = (input) => {
    const start = new Date(input);
    start.setHours(0, 0, 0, 0);
    const end = new Date(start);
    end.setHours(23, 59, 59, 999);
    return { start, end };
};

// POST /api/leaves
export const applyLeave = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        const { type, startDate, endDate, reason } = req.body;
        if (!type || !startDate || !endDate || !reason) {
            return res.status(400).json({ message: "type, startDate, endDate, and reason are required" });
        }
        if (new Date(startDate) > new Date(endDate)) return res.status(400).json({ message: "End date must be on or after start date" });

        const leave = await Leave.create({
            employeeId: employee._id,
            type,
            startDate,
            endDate,
            reason: sanitizeText(reason, 1000),
        });

        const admins = await User.find({ role: "ADMIN" });
        const html = leaveApplicationNoticeTemplate(employee, leave);
        await Promise.all(
            admins.map((admin) =>
                emailService.sendAndLog({
                    to: admin.email,
                    subject: "New Leave Application",
                    templateName: "leaveApplicationNotice",
                    html,
                    metadata: { employeeId: employee._id, leaveId: leave._id },
                })
            )
        );

        return res.status(201).json(leave);
    } catch (err) {
        return next(err);
    }
};

// GET /api/leaves/me
export const getMyLeaves = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });
        const leaves = await Leave.find({ employeeId: employee._id }).sort({ createdAt: -1 });
        return res.json(leaves);
    } catch (err) {
        return next(err);
    }
};

// GET /api/leaves (admin; supports status, department, date, sort, page, limit)
export const getAllLeaves = async (req, res, next) => {
    try {
        const { status, department, date, sort = "newest" } = req.query;
        const query = {};
        if (status) query.status = status;
        if (date) {
            const { start, end } = dayBounds(date);
            query.startDate = { $lte: end };
            query.endDate = { $gte: start };
        }
        if (department) {
            const employees = await Employee.find({ department: sanitizeText(department, 100), isDeleted: false }).select("_id");
            query.employeeId = { $in: employees.map((employee) => employee._id) };
        }

        const usePagination = req.query.page !== undefined || req.query.limit !== undefined;
        const populate = { path: "employeeId", select: "firstName lastName department position email userId" };
        if (!usePagination) {
            const leaves = await Leave.find(query).populate(populate).sort(leaveSort(sort));
            return res.json(leaves);
        }

        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const [leaves, total] = await Promise.all([
            Leave.find(query).populate(populate).sort(leaveSort(sort)).skip(skip).limit(limit),
            Leave.countDocuments(query),
        ]);
        return res.json({ data: leaves, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        return next(err);
    }
};

// GET /api/leaves/export?format=csv|pdf
export const exportLeaves = async (req, res, next) => {
    try {
        const format = String(req.query.format || "csv").toLowerCase();
        if (!["csv", "pdf"].includes(format)) return res.status(400).json({ message: "Export format must be csv or pdf" });
        const query = {};
        if (req.query.status) query.status = req.query.status;
        if (req.query.department) {
            const employees = await Employee.find({ department: sanitizeText(req.query.department, 100), isDeleted: false }).select("_id");
            query.employeeId = { $in: employees.map((employee) => employee._id) };
        }
        const leaves = await Leave.find(query)
            .populate({ path: "employeeId", select: "firstName lastName department" })
            .sort(leaveSort(req.query.sort));
        const headers = [
            { key: "employee", label: "Employee" },
            { key: "department", label: "Department" },
            { key: "type", label: "Type" },
            { key: "startDate", label: "Start Date" },
            { key: "endDate", label: "End Date" },
            { key: "status", label: "Status" },
            { key: "reason", label: "Reason" },
        ];
        const rows = leaves.map((leave) => ({
            employee: leave.employeeId ? `${leave.employeeId.firstName} ${leave.employeeId.lastName}` : "—",
            department: leave.employeeId?.department || "—",
            type: leave.type,
            startDate: new Date(leave.startDate).toLocaleDateString(),
            endDate: new Date(leave.endDate).toLocaleDateString(),
            status: leave.status,
            reason: leave.reason,
        }));
        return format === "csv" ? sendCsv(res, "leave-requests", headers, rows) : sendPdf(res, "leave-requests", "Leave Requests Report", headers, rows);
    } catch (err) {
        return next(err);
    }
};

// PUT /api/leaves/:id/status (admin approves/rejects)
export const updateLeaveStatus = async (req, res, next) => {
    try {
        const { status } = req.body;
        if (!["APPROVED", "REJECTED"].includes(status)) {
            return res.status(400).json({ message: "status must be APPROVED or REJECTED" });
        }
        const leave = await Leave.findById(req.params.id).populate("employeeId");
        if (!leave) return res.status(404).json({ message: "Leave application not found" });

        leave.status = status;
        await leave.save();

        const employee = leave.employeeId;
        if (employee?.email) {
            await Promise.all([
                emailService.sendLeaveUpdate(employee, leave, status === "APPROVED"),
                notificationService.create({
                    recipient: employee.userId,
                    type: status === "APPROVED" ? "LEAVE_APPROVED" : "LEAVE_REJECTED",
                    title: `Leave request ${status.toLowerCase()}`,
                    message: `Your ${leave.type.toLowerCase()} leave request has been ${status.toLowerCase()}.`,
                    link: "/employee/leaves",
                    metadata: { leaveId: leave._id },
                }),
                auditService.record({
                    actor: req.user._id,
                    action: status === "APPROVED" ? "LEAVE_APPROVED" : "LEAVE_REJECTED",
                    entityType: "Leave",
                    entityId: leave._id,
                    description: `${status === "APPROVED" ? "Approved" : "Rejected"} leave request for ${employee.firstName} ${employee.lastName}`,
                    ipAddress: req.ip,
                }),
            ]);
        }

        return res.json(leave);
    } catch (err) {
        return next(err);
    }
};
