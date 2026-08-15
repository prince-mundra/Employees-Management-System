const escapeHtml = (value = "") =>
    String(value)
        .replace(/&/g, "&amp;")
        .replace(/</g, "&lt;")
        .replace(/>/g, "&gt;")
        .replace(/"/g, "&quot;")
        .replace(/'/g, "&#039;");

const formatDate = (value) => new Date(value).toLocaleDateString(undefined, { year: "numeric", month: "short", day: "numeric" });

const baseTemplate = ({ preheader = "", title, content, action }) => `
<!doctype html>
<html lang="en">
<head>
  <meta charset="utf-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1" />
  <title>${escapeHtml(title)}</title>
</head>
<body style="margin:0;padding:0;background:#f1f5f9;color:#0f172a;font-family:Arial,Helvetica,sans-serif;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;color:transparent;">${escapeHtml(preheader)}</div>
  <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="background:#f1f5f9;padding:32px 16px;">
    <tr><td align="center">
      <table role="presentation" width="100%" cellspacing="0" cellpadding="0" border="0" style="max-width:600px;background:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
        <tr><td style="background:#0f172a;padding:28px 32px;">
          <p style="margin:0;color:#a5b4fc;font-size:12px;font-weight:700;letter-spacing:1.2px;text-transform:uppercase;">Employee Management System</p>
          <h1 style="margin:8px 0 0;color:#ffffff;font-size:24px;line-height:1.25;">${escapeHtml(title)}</h1>
        </td></tr>
        <tr><td style="padding:32px;">
          ${content}
          ${action ? `<p style="margin:28px 0 0;"><a href="${escapeHtml(action.href)}" style="display:inline-block;background:#4f46e5;color:#ffffff;padding:12px 20px;border-radius:8px;text-decoration:none;font-size:14px;font-weight:700;">${escapeHtml(action.label)}</a></p>` : ""}
        </td></tr>
        <tr><td style="padding:20px 32px;background:#f8fafc;border-top:1px solid #e2e8f0;">
          <p style="margin:0;color:#64748b;font-size:12px;line-height:1.5;">This is an automated message from Employee Management System. Please contact your administrator if you need assistance.</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>`;

const greeting = (name) => `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Hello ${escapeHtml(name || "there")},</p>`;

export const attendanceReminderTemplate = (employee) =>
    baseTemplate({
        preheader: "Remember to record your attendance today.",
        title: "Attendance reminder",
        content: `${greeting(employee.firstName)}<p style="margin:0;font-size:16px;line-height:1.6;">Our records show that you have not checked in today. Please record your attendance as soon as possible, or contact your administrator if you need help.</p>`,
    });

export const checkoutReminderTemplate = (employee, attendance) =>
    baseTemplate({
        preheader: "Your attendance session is still open.",
        title: "Checkout reminder",
        content: `${greeting(employee.firstName)}<p style="margin:0;font-size:16px;line-height:1.6;">You checked in at <strong>${escapeHtml(new Date(attendance.checkIn).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }))}</strong> and have not checked out. Please complete your checkout when your workday ends.</p>`,
    });

export const leaveApplicationNoticeTemplate = (employee, leave) =>
    baseTemplate({
        preheader: "A leave request needs administrative review.",
        title: "New leave request",
        content: `<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">A new ${escapeHtml(leave.type)} leave request has been submitted by <strong>${escapeHtml(`${employee.firstName} ${employee.lastName}`)}</strong>.</p><div style="background:#f8fafc;border:1px solid #e2e8f0;border-radius:8px;padding:16px;font-size:14px;line-height:1.7;"><strong>Requested dates:</strong> ${escapeHtml(formatDate(leave.startDate))} – ${escapeHtml(formatDate(leave.endDate))}<br /><strong>Reason:</strong> ${escapeHtml(leave.reason)}</div>`,
    });

export const leaveStatusUpdateTemplate = (employee, leave) => {
    const approved = leave.status === "APPROVED";
    return baseTemplate({
        preheader: `Your leave request has been ${approved ? "approved" : "rejected"}.`,
        title: `Leave request ${approved ? "approved" : "rejected"}`,
        content: `${greeting(employee.firstName)}<p style="margin:0;font-size:16px;line-height:1.6;">Your <strong>${escapeHtml(leave.type)}</strong> leave request for <strong>${escapeHtml(formatDate(leave.startDate))} – ${escapeHtml(formatDate(leave.endDate))}</strong> has been <strong style="color:${approved ? "#047857" : "#be123c"};">${approved ? "approved" : "rejected"}</strong>.</p>`,
    });
};

export const payslipGeneratedTemplate = (employee, payslip) =>
    baseTemplate({
        preheader: "Your new payslip is ready to view.",
        title: "Payslip generated",
        content: `${greeting(employee.firstName)}<p style="margin:0 0 16px;font-size:16px;line-height:1.6;">Your payslip for <strong>${escapeHtml(`${payslip.month}/${payslip.year}`)}</strong> is now available in the employee portal.</p><div style="background:#eef2ff;border-radius:8px;padding:16px;"><p style="margin:0;color:#4338ca;font-size:12px;font-weight:700;text-transform:uppercase;letter-spacing:.8px;">Net salary</p><p style="margin:4px 0 0;color:#312e81;font-size:24px;font-weight:700;">$${escapeHtml(payslip.netSalary)}</p></div>`,
    });

export const welcomeTemplate = (person, role) =>
    baseTemplate({
        preheader: "Your Employee Management System account is ready.",
        title: "Welcome to EMS",
        content: `${greeting(person.firstName || person.name || person.email)}<p style="margin:0;font-size:16px;line-height:1.6;">Your ${escapeHtml(role.toLowerCase())} account has been created successfully. You can now sign in and start using the portal.</p>`,
    });

export const passwordResetTemplate = (user, resetLink) =>
    baseTemplate({
        preheader: "Use this secure link to reset your account password.",
        title: "Reset your password",
        content: `${greeting(user.name || user.email)}<p style="margin:0;font-size:16px;line-height:1.6;">We received a request to reset the password for your account. This link expires in one hour. If you did not make this request, you can safely ignore this email.</p>`,
        action: { href: resetLink, label: "Reset password" },
    });

export const adminBroadcastTemplate = (title, message) =>
    baseTemplate({
        preheader: title,
        title,
        content: `<p style="margin:0;font-size:16px;line-height:1.7;white-space:pre-line;">${escapeHtml(message)}</p>`,
    });
