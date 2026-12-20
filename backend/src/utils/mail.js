import nodemailer from "nodemailer";
import config from "../config/config.js";

const transporter = nodemailer.createTransport({
    host: config.MAILTRAP_HOST,
    port: Number(config.MAILTRAP_PORT),
    secure: false, // true only for port 465
    auth: {
        user: config.MAILTRAP_USER,
        pass: config.MAILTRAP_PASS,
    },
});

export const sendVerificationEmail = async (email, link) => {
    const info = await transporter.sendMail({
        from: config.MAILTRAP_SENDER,
        to: email,
        subject: "Please verify your email",
        text: `Verify your email: ${link}\n\nThis link expires in 30 minutes.`,
        html: `
            <p>Welcome! Click below to verify your email.</p>
            <p>This link expires in 30 minutes.</p>
            <p><a href="${link}">Verify email</a></p>
        `,
    });

    return info.messageId;
};

export const sendPasswordResetEmail = async (email, link) => {
    const info = await transporter.sendMail({
        from: config.MAILTRAP_SENDER,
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

    return info.messageId;
};