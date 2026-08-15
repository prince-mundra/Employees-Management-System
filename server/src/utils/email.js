import nodemailer from "nodemailer";

let transporter = null;

const getTransporter = () => {
    if (transporter) return transporter;
    if (!process.env.SMTP_HOST || !process.env.SMTP_USER) return null;
    transporter = nodemailer.createTransport({
        host: process.env.SMTP_HOST,
        port: Number(process.env.SMTP_PORT) || 587,
        secure: false,
        auth: {
            user: process.env.SMTP_USER,
            pass: process.env.SMTP_PASS,
        },
    });
    return transporter;
};

export const sendEmail = async ({ to, subject, html }) => {
    const t = getTransporter();
    if (!t) {
        console.log(`[email:fallback] To: ${to} | Subject: ${subject}`);
        return { fallback: true };
    }
    try {
        return await t.sendMail({
            from: process.env.SMTP_FROM || "EMS <no-reply@ems.local>",
            to,
            subject,
            html,
        });
    } catch (err) {
        console.error("Email send failed, falling back to console log:", err.message);
        console.log(`[email:fallback] To: ${to} | Subject: ${subject}`);
        return { fallback: true, error: err.message };
    }
};
