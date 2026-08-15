import cron from "node-cron";
import Employee from "../models/Employee.js";
import Attendance from "../models/Attendance.js";
import emailService from "../services/emailService.js";
import notificationService from "../services/notificationService.js";
import announcementService from "../services/announcementService.js";
import { checkoutReminderTemplate } from "../utils/emailTemplates.js";

const startOfDay = (date = new Date()) => {
    const value = new Date(date);
    value.setHours(0, 0, 0, 0);
    return value;
};

const scheduleOptions = process.env.CRON_TIMEZONE ? { timezone: process.env.CRON_TIMEZONE } : undefined;

// Weekdays at 11:30: remind active employees who have not checked in.
const attendanceReminderJob = () => {
    cron.schedule(
        "30 11 * * 1-5",
        async () => {
            try {
                const today = startOfDay();
                const employees = await Employee.find({ isDeleted: false, employmentStatus: "ACTIVE" });
                const records = await Attendance.find({ date: today, checkIn: { $ne: null } }).select("employeeId");
                const checkedInIds = new Set(records.map((record) => String(record.employeeId)));
                const missingEmployees = employees.filter((employee) => !checkedInIds.has(String(employee._id)));

                await Promise.all(
                    missingEmployees.map(async (employee) => {
                        await Promise.all([
                            emailService.sendAttendanceReminder(employee),
                            notificationService.create({
                                recipient: employee.userId,
                                type: "ATTENDANCE_REMINDER",
                                title: "Attendance reminder",
                                message: "You have not checked in today. Please record your attendance.",
                                link: "/employee/attendance",
                                metadata: { date: today.toISOString().slice(0, 10) },
                            }),
                        ]);
                    })
                );
                console.log(`[cron] attendance reminders processed for ${missingEmployees.length} employee(s)`);
            } catch (error) {
                console.error("[cron] attendance reminder failed:", error.message);
            }
        },
        scheduleOptions
    );
};

// Every 15 minutes: remind employees with an open attendance session older than one hour.
const checkoutReminderJob = () => {
    cron.schedule(
        "*/15 * * * *",
        async () => {
            try {
                const today = startOfDay();
                const oneHourAgo = new Date(Date.now() - 60 * 60 * 1000);
                const openSessions = await Attendance.find({
                    date: today,
                    checkIn: { $ne: null, $lte: oneHourAgo },
                    checkOut: null,
                }).populate("employeeId");

                await Promise.all(
                    openSessions.map((record) => {
                        const employee = record.employeeId;
                        if (!employee?.email) return null;
                        return emailService.sendAndLog({
                            to: employee.email,
                            subject: "Checkout Reminder",
                            templateName: "checkoutReminder",
                            html: checkoutReminderTemplate(employee, record),
                            metadata: { employeeId: employee._id, attendanceId: record._id },
                        });
                    })
                );
                if (openSessions.length) console.log(`[cron] checkout reminders processed for ${openSessions.length} employee(s)`);
            } catch (error) {
                console.error("[cron] checkout reminder failed:", error.message);
            }
        },
        scheduleOptions
    );
};

// Every minute: deliver announcements that have reached their scheduled time.
const scheduledAnnouncementJob = () => {
    cron.schedule(
        "* * * * *",
        async () => {
            try {
                const delivered = await announcementService.dispatchDueAnnouncements();
                if (delivered.length) console.log(`[cron] delivered ${delivered.length} scheduled announcement(s)`);
            } catch (error) {
                console.error("[cron] scheduled announcement delivery failed:", error.message);
            }
        },
        scheduleOptions
    );
};

export const startCronJobs = () => {
    attendanceReminderJob();
    checkoutReminderJob();
    scheduledAnnouncementJob();
    console.log("Cron jobs scheduled: attendance, checkout, and scheduled announcements");
};
