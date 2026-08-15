import Attendance from "../models/Attendance.js";
import Employee from "../models/Employee.js";
import { sendCsv, sendPdf } from "../utils/exportUtils.js";
import { clampPagination, sanitizeText } from "../utils/requestUtils.js";

const startOfDay = (date = new Date()) => {
    const value = new Date(date);
    value.setHours(0, 0, 0, 0);
    return value;
};

const computeDayType = (hours) => {
    if (hours >= 7.5) return "Full Day";
    if (hours >= 5) return "Three Quarter Day";
    if (hours >= 3) return "Half Day";
    return "Short Day";
};

const expectedTime = (date, hour) => {
    const value = startOfDay(date);
    value.setHours(hour, 0, 0, 0);
    return value;
};

const getWorkingDays = (from, to) => {
    let total = 0;
    const cursor = startOfDay(from);
    const end = startOfDay(to);
    while (cursor <= end) {
        const day = cursor.getDay();
        if (day !== 0 && day !== 6) total += 1;
        cursor.setDate(cursor.getDate() + 1);
    }
    return total;
};

const attendanceSort = (sort) => (sort === "oldest" ? { date: 1, createdAt: 1 } : { date: -1, createdAt: -1 });

// POST /api/attendance/check-in
export const checkIn = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        const now = new Date();
        const today = startOfDay(now);
        const existing = await Attendance.findOne({ employeeId: employee._id, date: today });
        if (existing?.checkIn) return res.status(400).json({ message: "Already checked in today" });

        const scheduledStart = expectedTime(today, employee.workStartHour);
        const lateMinutes = Math.max(0, Math.floor((now - scheduledStart) / (1000 * 60)));
        const isLate = lateMinutes > 15;

        const record = existing || new Attendance({ employeeId: employee._id, date: today });
        record.checkIn = now;
        record.isLate = isLate;
        record.lateMinutes = isLate ? lateMinutes : 0;
        record.status = isLate ? "LATE" : "PRESENT";
        await record.save();
        return res.status(201).json(record);
    } catch (err) {
        return next(err);
    }
};

// POST /api/attendance/check-out
export const checkOut = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        const today = startOfDay();
        const record = await Attendance.findOne({ employeeId: employee._id, date: today });
        if (!record?.checkIn) return res.status(400).json({ message: "You have not checked in today" });
        if (record.checkOut) return res.status(400).json({ message: "Already checked out today" });

        const now = new Date();
        const scheduledEnd = expectedTime(today, employee.workEndHour);
        const earlyCheckoutMinutes = Math.max(0, Math.floor((scheduledEnd - now) / (1000 * 60)));
        const hours = (now - record.checkIn) / (1000 * 60 * 60);

        record.checkOut = now;
        record.workingHours = Number(hours.toFixed(2));
        record.dayType = computeDayType(hours);
        record.earlyCheckout = earlyCheckoutMinutes > 15;
        record.earlyCheckoutMinutes = record.earlyCheckout ? earlyCheckoutMinutes : 0;
        await record.save();
        return res.json(record);
    } catch (err) {
        return next(err);
    }
};

// GET /api/attendance/me
export const getMyAttendance = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });
        const records = await Attendance.find({ employeeId: employee._id }).sort({ date: -1 });
        return res.json(records);
    } catch (err) {
        return next(err);
    }
};

// GET /api/attendance/me/summary?month=1&year=2026
export const getMyAttendanceSummary = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        const now = new Date();
        const month = Number(req.query.month) || now.getMonth() + 1;
        const year = Number(req.query.year) || now.getFullYear();
        const monthStart = new Date(year, month - 1, 1);
        const monthEnd = new Date(year, month, 0, 23, 59, 59, 999);
        const records = await Attendance.find({ employeeId: employee._id, date: { $gte: monthStart, $lte: monthEnd } });
        const presentDays = records.filter((record) => record.checkIn).length;
        const lateDays = records.filter((record) => record.isLate).length;
        const totalWorkingHours = Number(records.reduce((sum, record) => sum + (record.workingHours || 0), 0).toFixed(2));
        const endForExpectedDays = month === now.getMonth() + 1 && year === now.getFullYear() ? now : monthEnd;
        const expectedWorkingDays = getWorkingDays(monthStart, endForExpectedDays);
        const attendancePercentage = expectedWorkingDays ? Number(((presentDays / expectedWorkingDays) * 100).toFixed(1)) : 0;
        const today = await Attendance.findOne({ employeeId: employee._id, date: startOfDay() });

        return res.json({
            month,
            year,
            presentDays,
            lateDays,
            totalWorkingHours,
            expectedWorkingDays,
            attendancePercentage,
            today,
        });
    } catch (err) {
        return next(err);
    }
};

// GET /api/attendance/export?format=csv|pdf
export const exportAttendance = async (req, res, next) => {
    try {
        const format = String(req.query.format || "csv").toLowerCase();
        if (!["csv", "pdf"].includes(format)) return res.status(400).json({ message: "Export format must be csv or pdf" });
        const query = {};
        if (req.query.date) query.date = startOfDay(new Date(req.query.date));
        if (req.query.status) query.status = req.query.status;
        if (req.query.department) {
            const employees = await Employee.find({ department: sanitizeText(req.query.department, 100), isDeleted: false }).select("_id");
            query.employeeId = { $in: employees.map((employee) => employee._id) };
        }
        const records = await Attendance.find(query)
            .populate({ path: "employeeId", select: "firstName lastName department" })
            .sort(attendanceSort(req.query.sort));
        const headers = [
            { key: "employee", label: "Employee" },
            { key: "department", label: "Department" },
            { key: "date", label: "Date" },
            { key: "checkIn", label: "Check In" },
            { key: "checkOut", label: "Check Out" },
            { key: "hours", label: "Hours" },
            { key: "status", label: "Status" },
        ];
        const rows = records.map((record) => ({
            employee: record.employeeId ? `${record.employeeId.firstName} ${record.employeeId.lastName}` : "—",
            department: record.employeeId?.department || "—",
            date: new Date(record.date).toLocaleDateString(),
            checkIn: record.checkIn ? new Date(record.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—",
            checkOut: record.checkOut ? new Date(record.checkOut).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }) : "—",
            hours: record.workingHours ?? "—",
            status: record.status,
        }));
        return format === "csv" ? sendCsv(res, "attendance", headers, rows) : sendPdf(res, "attendance", "Attendance Report", headers, rows);
    } catch (err) {
        return next(err);
    }
};

// GET /api/attendance (admin; supports date, department, status, employeeId, sort, page, limit)
export const getAllAttendance = async (req, res, next) => {
    try {
        const { date, employeeId, department, status, sort = "newest" } = req.query;
        const query = {};
        if (employeeId) query.employeeId = employeeId;
        if (status) query.status = status;
        if (date) query.date = startOfDay(new Date(date));
        if (department) {
            const employees = await Employee.find({ department: sanitizeText(department, 100), isDeleted: false }).select("_id");
            query.employeeId = { $in: employees.map((employee) => employee._id) };
        }

        const usePagination = req.query.page !== undefined || req.query.limit !== undefined;
        const populate = { path: "employeeId", select: "firstName lastName department position" };
        if (!usePagination) {
            const records = await Attendance.find(query).populate(populate).sort(attendanceSort(sort));
            return res.json(records);
        }

        const { page, limit, skip } = clampPagination(req.query.page, req.query.limit, 100);
        const [records, total] = await Promise.all([
            Attendance.find(query).populate(populate).sort(attendanceSort(sort)).skip(skip).limit(limit),
            Attendance.countDocuments(query),
        ]);
        return res.json({ data: records, total, page, limit, pages: Math.max(1, Math.ceil(total / limit)) });
    } catch (err) {
        return next(err);
    }
};
