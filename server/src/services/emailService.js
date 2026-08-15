import nodemailer from "nodemailer";
import EmailLog from "../models/EmailLog.js";
import {
    adminBroadcastTemplate,
    attendanceReminderTemplate,
    leaveStatusUpdateTemplate,
    passwordResetTemplate,
    payslipGeneratedTemplate,
    welcomeTemplate,
} from "../utils/emailTemplates.js";

let transporter;

const getTransporter = () => {
    if (transporter) return transporter;
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER || !process.env.SMTP_PASS) return null;

    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: Number(process.env.SMTP_PORT) === 465,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
    return transporter;
};

class EmailService {
    async sendAndLog({ to, subject, templateName, html, metadata = {}, retryOf = null }) {
        if (!to || !subject || !templateName || !html) {
            throw new Error("Email recipient, subject, template name, and HTML are required");
        }

        const mailer = getTransporter();
        let status = "SENT";
        let error = "";

        try {
            if (!mailer) {
                status = "SIMULATED";
                console.log(`[EmailService:simulated] To: ${to} | Subject: ${subject}`);
            } else {
                await mailer.sendMail({
                    from: process.env.SMTP_FROM || "Employee Management System <no-reply@ems.local>",
                    to,
                    subject,
                    html,
                });
            }
        } catch (sendError) {
            status = "FAILED";
            error = sendError.message || "Email provider rejected the message";
            console.error(`[EmailService] Delivery failed for ${to}:`, error);
        }

        const log = await EmailLog.create({
            recipient: to,
            subject,
            template: templateName,
            html,
            status,
            error,
            metadata,
            retryOf,
        });

        return { success: status === "SENT" || status === "SIMULATED", status, error, log };
    }

    async sendAttendanceReminder(employee) {
        return this.sendAndLog({
            to: employee.email,
            subject: "Attendance Reminder",
            templateName: "attendanceReminder",
            html: attendanceReminderTemplate(employee),
            metadata: { employeeId: employee._id },
        });
    }

    async sendLeaveUpdate(employee, leave, approved) {
        return this.sendAndLog({
            to: employee.email,
            subject: `Leave Request ${approved ? "Approved" : "Rejected"}`,
            templateName: approved ? "leaveApproved" : "leaveRejected",
            html: leaveStatusUpdateTemplate(employee, leave),
            metadata: { employeeId: employee._id, leaveId: leave._id, status: leave.status },
        });
    }

    async sendPayslipGenerated(employee, payslip) {
        return this.sendAndLog({
            to: employee.email,
            subject: `Payslip Generated for ${payslip.month}/${payslip.year}`,
            templateName: "payslipGenerated",
            html: payslipGeneratedTemplate(employee, payslip),
            metadata: { employeeId: employee._id, payslipId: payslip._id },
        });
    }

    async sendWelcome(user, employee, role) {
        return this.sendAndLog({
            to: user.email,
            subject: "Welcome to Employee Management System",
            templateName: "welcome",
            html: welcomeTemplate(employee || user, role),
            metadata: { userId: user._id, role },
        });
    }

    async sendPasswordReset(user, resetLink) {
        return this.sendAndLog({
            to: user.email,
            subject: "Password Reset Request",
            templateName: "passwordReset",
            html: passwordResetTemplate(user, resetLink),
            metadata: { userId: user._id },
        });
    }

    async sendAdminBroadcast(recipientEmail, title, message, metadata = {}) {
        return this.sendAndLog({
            to: recipientEmail,
            subject: title,
            templateName: "adminBroadcast",
            html: adminBroadcastTemplate(title, message),
            metadata: { type: "broadcast", ...metadata },
        });
    }

    async resendLog(logId) {
        const log = await EmailLog.findById(logId);
        if (!log) throw new Error("Email log not found");

        return this.sendAndLog({
            to: log.recipient,
            subject: log.subject,
            templateName: log.template,
            html: log.html,
            metadata: { ...log.metadata, resentFrom: log._id },
            retryOf: log._id,
        });
    }
}

export default new EmailService();
