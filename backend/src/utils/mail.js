import nodemailer from "nodemailer";

const transporter = nodemailer.createTransport({
  host: process.env.MAILTRAP_HOST,
  port: Number(process.env.MAILTRAP_PORT),
  secure: false, // true only for port 465
  auth: {
    user: process.env.MAILTRAP_USER,
    pass: process.env.MAILTRAP_PASS,
  },
});

export const sendVerificationEmail = async (user, token) => {
  const link = `${process.env.BASE_URL}/api/v1/auth/verify-email/${token}`;

  const info = await transporter.sendMail({
    from: process.env.MAILTRAP_SENDER,
    to: user.email,
    subject: "Please verify your email",
    text: `Hi ${user.userName}, verify your email: ${link}`,
    html: `
      <p>Hi ${user.userName},</p>
      <p>Click below to verify your email. This link expires in 1 hour.</p>
      <p><a href="${link}">Verify email</a></p>
    `,
  });

  return info.messageId;
};