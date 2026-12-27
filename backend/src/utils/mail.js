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

// updated by alpha: shared, table-based email layout (inline styles only) for clean rendering in all clients
const emailLayout = ({ preheader, heading, body, ctaLabel, ctaUrl, footnote }) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#f8fafc;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#0f172a;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#f8fafc;padding:32px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:520px;background-color:#ffffff;border:1px solid #e2e8f0;border-radius:16px;overflow:hidden;">
          <tr>
            <td style="padding:24px 32px 0 32px;">
              <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <span style="display:inline-block;width:32px;height:32px;line-height:32px;text-align:center;border-radius:10px;background-color:#e9341d;color:#ffffff;font-size:16px;font-weight:700;">S</span>
                  </td>
                  <td style="vertical-align:middle;padding-left:10px;font-size:18px;font-weight:700;color:#0f172a;">
                    Snip<span style="color:#e9341d;">Link</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="padding:24px 32px 8px 32px;">
              <h1 style="margin:0;font-size:22px;line-height:1.3;font-weight:700;color:#0f172a;">${heading}</h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 24px 32px;font-size:15px;line-height:1.6;color:#475569;">
              ${body}
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 28px 32px;">
              <a href="${ctaUrl}" style="display:inline-block;padding:12px 22px;border-radius:10px;background-color:#e9341d;color:#ffffff;font-size:15px;font-weight:600;text-decoration:none;">${ctaLabel}</a>
            </td>
          </tr>
          <tr>
            <td style="padding:0 32px 24px 32px;font-size:12px;line-height:1.6;color:#94a3b8;">
              ${footnote}
            </td>
          </tr>
        </table>
        <p style="margin:16px 0 0 0;font-size:12px;line-height:1.5;color:#94a3b8;">
          If the button doesn't work, copy and paste this link into your browser:<br />
          <a href="${ctaUrl}" style="color:#e9341d;word-break:break-all;">${ctaUrl}</a>
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const sendVerificationEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Please verify your email",
        text: `Verify your email: ${link}\n\nThis link expires in 30 minutes.`,
        // updated by alpha: clean, simple verification email template
        html: emailLayout({
            preheader: "Confirm your email address to finish setting up your SnipLink account.",
            heading: "Verify your email",
            body: `
              <p style="margin:0 0 12px 0;">Welcome to SnipLink. Tap the button below to confirm your email address and activate your account.</p>
              <p style="margin:0;">This link expires in 30 minutes.</p>
            `,
            ctaLabel: "Verify email",
            ctaUrl: link,
            footnote: "Didn't create an account? You can safely ignore this email.",
        }),
    });

export const sendPasswordResetEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Reset your password",
        text: `Reset your password: ${link}\n\nThis link expires in 15 minutes. If you didn't request this, ignore this email.`,
        // updated by alpha: clean, simple password reset email template
        html: emailLayout({
            preheader: "Choose a new password for your SnipLink account using the link below.",
            heading: "Reset your password",
            body: `
              <p style="margin:0 0 12px 0;">We received a request to reset the password for your SnipLink account. Tap the button below to choose a new one.</p>
              <p style="margin:0;">This link expires in 15 minutes. If the link has expired, you can request a new one.</p>
            `,
            ctaLabel: "Reset password",
            ctaUrl: link,
            footnote: "Didn't request this? You can safely ignore this email. Your password won't change unless you click the link.",
        }),
    });