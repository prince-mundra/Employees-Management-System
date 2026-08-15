import Employee from "../models/Employee.js";
import Department from "../models/Department.js";
import Attendance from "../models/Attendance.js";
import Leave from "../models/Leave.js";
import Payslip from "../models/Payslip.js";
import Notification from "../models/Notification.js";
import AuditLog from "../models/AuditLog.js";

const startOfDay = (date = new Date()) => {
    const value = new Date(date);
    value.setHours(0, 0, 0, 0);
    return value;
};

const monthKey = (date) => `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
const monthLabel = (date) => date.toLocaleDateString(undefined, { month: "short", year: "numeric" });

const getMonthWindow = (count = 6) => {
    const months = [];
    const now = new Date();
    for (let index = count - 1; index >= 0; index -= 1) {
        const date = new Date(now.getFullYear(), now.getMonth() - index, 1);
        months.push({ key: monthKey(date), label: monthLabel(date), date });
    }
    return months;
};

const weekdayCount = (start, end) => {
    let count = 0;
    const cursor = new Date(start);
    while (cursor <= end) {
        if (cursor.getDay() !== 0 && cursor.getDay() !== 6) count += 1;
        cursor.setDate(cursor.getDate() + 1);
    }
    return count;
};

// GET /api/dashboard/admin
export const getAdminDashboard = async (req, res, next) => {
    try {
        const today = startOfDay();
        const monthStart = new Date(today.getFullYear(), today.getMonth(), 1);
        const [totalEmployees, totalDepartments, todayAttendance, pendingLeaves, payrollThisMonth, latestEmployees, recentActivities, unreadNotifications] = await Promise.all([
            Employee.countDocuments({ isDeleted: false }),
            Department.countDocuments(),
            Attendance.countDocuments({ date: today, checkIn: { $ne: null } }),
            Leave.countDocuments({ status: "PENDING" }),
            Payslip.aggregate([{ $match: { createdAt: { $gte: monthStart } } }, { $group: { _id: null, total: { $sum: "$netSalary" } } }]),
            Employee.find({ isDeleted: false }).select("firstName lastName department position createdAt").sort({ createdAt: -1 }).limit(5),
            AuditLog.find().populate("actor", "email name").sort({ createdAt: -1 }).limit(8),
            Notification.countDocuments({ recipient: req.user._id, isRead: false }),
        ]);

        return res.json({
            role: "ADMIN",
            totalEmployees,
            totalDepartments,
            todayAttendance,
            pendingLeaves,
            payrollThisMonth: payrollThisMonth[0]?.total || 0,
            latestEmployees,
            recentActivities,
            unreadNotifications,
        });
    } catch (err) {
        return next(err);
    }
};

// GET /api/dashboard/admin/analytics
export const getAdminAnalytics = async (req, res, next) => {
    try {
        const months = getMonthWindow(6);
        const start = months[0].date;
        const activeEmployeeCount = await Employee.countDocuments({ isDeleted: false, employmentStatus: "ACTIVE" });
        const [employeeGrowthRows, attendanceRows, leaveRows, departmentRows, payrollRows] = await Promise.all([
            Employee.aggregate([
                { $match: { isDeleted: false, createdAt: { $gte: start } } },
                { $group: { _id: { year: { $year: "$createdAt" }, month: { $month: "$createdAt" } }, count: { $sum: 1 } } },
            ]),
            Attendance.aggregate([
                { $match: { date: { $gte: start }, checkIn: { $ne: null } } },
                { $group: { _id: { year: { $year: "$date" }, month: { $month: "$date" } }, count: { $sum: 1 } } },
            ]),
            Leave.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
            Employee.aggregate([
                { $match: { isDeleted: false } },
                { $group: { _id: "$department", count: { $sum: 1 } } },
                { $sort: { count: -1 } },
            ]),
            Payslip.aggregate([
                { $match: { createdAt: { $gte: start } } },
                { $group: { _id: { year: "$year", month: "$month" }, total: { $sum: "$netSalary" } } },
            ]),
        ]);

        const toMonthMap = (rows, valueKey) =>
            new Map(rows.map((row) => [`${row._id.year}-${String(row._id.month).padStart(2, "0")}`, row[valueKey]]));
        const employeeMap = toMonthMap(employeeGrowthRows, "count");
        const attendanceMap = toMonthMap(attendanceRows, "count");
        const payrollMap = toMonthMap(payrollRows, "total");
        let cumulativeEmployees = await Employee.countDocuments({ isDeleted: false, createdAt: { $lt: start } });

        const employeeGrowth = months.map((month) => {
            cumulativeEmployees += employeeMap.get(month.key) || 0;
            return { month: month.label, employees: cumulativeEmployees, joined: employeeMap.get(month.key) || 0 };
        });
        const attendanceTrend = months.map((month) => ({ month: month.label, records: attendanceMap.get(month.key) || 0 }));
        const payrollExpenses = months.map((month) => ({ month: month.label, amount: payrollMap.get(month.key) || 0 }));
        const monthlyAttendancePercentage = months.map((month) => {
            const end = new Date(month.date.getFullYear(), month.date.getMonth() + 1, 0);
            const now = new Date();
            const effectiveEnd = end > now ? now : end;
            const possible = Math.max(1, weekdayCount(month.date, effectiveEnd) * Math.max(1, activeEmployeeCount));
            const records = attendanceMap.get(month.key) || 0;
            return { month: month.label, percentage: Number(((records / possible) * 100).toFixed(1)) };
        });

        return res.json({
            employeeGrowth,
            attendanceTrend,
            leaveStatistics: leaveRows.map((row) => ({ name: row._id, value: row.count })),
            departmentDistribution: departmentRows.map((row) => ({ name: row._id || "Unassigned", value: row.count })),
            payrollExpenses,
            monthlyAttendancePercentage,
        });
    } catch (err) {
        return next(err);
    }
};

// GET /api/dashboard/employee
export const getEmployeeDashboard = async (req, res, next) => {
    try {
        const employee = await Employee.findOne({ userId: req.user._id, isDeleted: false });
        if (!employee) return res.status(404).json({ message: "Employee profile not found" });

        const now = new Date();
        const today = startOfDay(now);
        const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
        const [currentMonthAttendance, pendingLeaves, upcomingLeaves, latestPayslip, todayAttendance, unreadNotifications] = await Promise.all([
            Attendance.countDocuments({ employeeId: employee._id, date: { $gte: monthStart }, checkIn: { $ne: null } }),
            Leave.countDocuments({ employeeId: employee._id, status: "PENDING" }),
            Leave.find({ employeeId: employee._id, status: "APPROVED", endDate: { $gte: today } }).sort({ startDate: 1 }).limit(3),
            Payslip.findOne({ employeeId: employee._id }).sort({ year: -1, month: -1 }),
            Attendance.findOne({ employeeId: employee._id, date: today }),
            Notification.countDocuments({ recipient: req.user._id, isRead: false }),
        ]);

        return res.json({
            currentMonthAttendance,
            pendingLeaves,
            upcomingLeaves,
            todayAttendance,
            unreadNotifications,
            latestPayslip: latestPayslip ? { netSalary: latestPayslip.netSalary, month: latestPayslip.month, year: latestPayslip.year } : null,
            employee: {
                firstName: employee.firstName,
                lastName: employee.lastName,
                position: employee.position,
                department: employee.department,
            },
        });
    } catch (err) {
        return next(err);
    }
};
