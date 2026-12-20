import nodemailer from "nodemailer";
import config from "../config/config.js";

const BREVO_URL = "https://api.brevo.com/v3/smtp/email";

// Local development: Mailtrap over SMTP. Created on first use, so production never needs these settings.
let smtpTransporter;
const getSmtpTransporter = () => {
    smtpTransporter ??= nodemailer.createTransport({
        host: config.MAILTRAP_HOST,
        port: Number(config.MAILTRAP_PORT),
        secure: false,
        auth: { user: config.MAILTRAP_USER, pass: config.MAILTRAP_PASS },
    });
    return smtpTransporter;
};


const sendWithBrevo = async ({ to, subject, text, html }) => {
    const res = await fetch(BREVO_URL, {
        method: "POST",
        headers: {
            "api-key": config.BREVO_API_KEY,
            "content-type": "application/json",
            accept: "application/json",
        },
        body: JSON.stringify({
            sender: { name: config.MAIL_FROM_NAME, email: config.MAIL_FROM_EMAIL },
            to: [{ email: to }],
            subject,
            textContent: text,
            htmlContent: html,
        }),
        signal: AbortSignal.timeout(10_000), 
    });

    if (!res.ok) throw new Error(`Brevo responded ${res.status}: ${await res.text()}`);
    return (await res.json()).messageId;
};

const sendWithSmtp = async ({ to, subject, text, html }) => {
    const info = await getSmtpTransporter().sendMail({
        from: config.MAILTRAP_SENDER,
        to,
        subject,
        text,
        html,
    });
    return info.messageId;
};


const deliver = (message) => (config.BREVO_API_KEY ? sendWithBrevo(message) : sendWithSmtp(message));

export const sendVerificationEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Please verify your email",
        text: `Verify your email: ${link}\n\nThis link expires in 30 minutes.`,
        html: `
            <p>Welcome! Click below to verify your email.</p>
            <p>This link expires in 30 minutes.</p>
            <p><a href="${link}">Verify email</a></p>
        `,
    });

export const sendPasswordResetEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Reset your password",
        text: `Reset your password: ${link}\n\nThis link expires in 15 minutes. If you didn't request this, ignore this email.`,
        html: `
            <p>Click below to reset your password.</p>
            <p>This link expires in 15 minutes.</p>
            <p><a href="${link}">Reset password</a></p>
            <p>If you didn't request this, you can ignore this email.</p>
        `,
    });