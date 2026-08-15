import Payslip from "../models/Payslip.js";
import Employee from "../models/Employee.js";
import auditService from "../services/auditService.js";
import emailService from "../services/emailService.js";
import notificationService from "../services/notificationService.js";
import { sendCsv, sendPdf } from "../utils/exportUtils.js";
import { clampPagination } from "../utils/requestUtils.js";

const months = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
const payslipSort = (sort) => (sort === "oldest" ? { year: 1, month: 1 } : { year: -1, month: -1 });

const getPayslipQuery = (queryParams) => {
    const query = {};
    if (queryParams.month) query.month = Number(queryParams.month);
    if (queryParams.year) query.year = Number(queryParams.year);
    if (queryParams.employeeId) query.employeeId = queryParams.employeeId;
    return query;
};

// POST /api/payslips (admin generates a payslip)
export const createPayslip = async (req, res, next) => {
    try {
        const { employeeId, month, year, basicSalary, allowances, deductions } = req.body;
        if (!employeeId || !month || !year) return res.status(400).json({ message: "employeeId, month, and year are required" });
        if (Number(month) < 1 || Number(month) > 12) return res.status(400).json({ message: "Month must be between 1 and 12" });

        const employee = await Employee.findOne({ _id: employeeId, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee not found" });

        const basic = basicSalary ?? employee.basicSalary;
        const extra = allowances ?? employee.allowances;
        const deductionsValue = deductions ?? employee.deductions;
        const netSalary = Number(basic) + Number(extra) - Number(deductionsValue);
        if (netSalary < 0) return res.status(400).json({ message: "Net salary cannot be negative" });

        if (await Payslip.findOne({ employeeId, month, year })) {
            return res.status(409).json({ message: "Payslip already exists for this month" });
        }

        const payslip = await Payslip.create({
            employeeId,
            month: Number(month),
            year: Number(year),
            basicSalary: Number(basic),
            allowances: Number(extra),
            deductions: Number(deductionsValue),
            netSalary,
        });

        await Promise.all([
            emailService.sendPayslipGenerated(employee, payslip),
            notificationService.create({
                recipient: employee.userId,
                type: "PAYSLIP_GENERATED",
                title: "Payslip generated",
                message: `Your payslip for ${months[payslip.month - 1]} ${payslip.year} is ready to view.`,
                link: "/employee/payslips",
                metadata: { payslipId: payslip._id },
            }),
            auditService.record({
                actor: req.user._id,
                action: "PAYSLIP_GENERATED",
                entityType: "Payslip",
                entityId: payslip._id,
                description: `Generated payslip for ${employee.firstName} ${employee.lastName}`,
                ipAddress: req.ip,
            }),
        ]);

        return res.status(201).json(payslip);
    } catch (err) {
        return next(err);
    }
};

// GET /api/payslips (admin; supports month, year, employeeId, sort, page, limit)
export const getAllPayslips = async (req, res, next) => {
    try {
        const query = getPayslipQuery(req.query);
        const populate = { path: "employeeId", select: "firstName lastName department position email" };
        const usePagination = req.query.page !== undefined || req.query.limit !== undefined;
        if (!usePagination) {
            const payslips = await Payslip.find(query).populate(populate).sort(payslipSort(req.query.sort));
            return res.json(payslips);
        }
        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const [payslips, total] = await Promise.all([
            Payslip.find(query).populate(populate).sort(payslipSort(req.query.sort)).skip(skip).limit(limit),
            Payslip.countDocuments(query),
        ]);
        return res.json({ data: payslips, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        return next(err);
    }
};

// GET /api/payslips/export?format=csv|pdf
export const exportPayslips = async (req, res, next) => {
    try {
        const format = String(req.query.format || "csv").toLowerCase();
        if (!["csv", "pdf"].includes(format)) return res.status(400).json({ message: "Export format must be csv or pdf" });
        const payslips = await Payslip.find(getPayslipQuery(req.query))
            .populate({ path: "employeeId", select: "firstName lastName department" })
            .sort(payslipSort(req.query.sort));
        const headers = [
            { key: "employee", label: "Employee" },
            { key: "department", label: "Department" },
            { key: "period", label: "Period" },
            { key: "basicSalary", label: "Basic Salary" },
            { key: "allowances", label: "Allowances" },
            { key: "deductions", label: "Deductions" },
            { key: "netSalary", label: "Net Salary" },
        ];
        const rows = payslips.map((payslip) => ({
            employee: payslip.employeeId ? `${payslip.employeeId.firstName} ${payslip.employeeId.lastName}` : "—",
            department: payslip.employeeId?.department || "—",
            period: `${months[payslip.month - 1]} ${payslip.year}`,
            basicSalary: payslip.basicSalary,
            allowances: payslip.allowances,
            deductions: payslip.deductions,
            netSalary: payslip.netSalary,
        }));
        return format === "csv" ? sendCsv(res, "payslips", headers, rows) : sendPdf(res, "payslips", "Payroll Report", headers, rows);
    } catch (err) {
        return next(err);
    }
};

// GET /api/payslips/me
export const getMyPayslips = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });
        const payslips = await Payslip.find({ employeeId: employee._id }).sort({ year: -1, month: -1 });
        return res.json(payslips);
    } catch (err) {
        return next(err);
    }
};
