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

// Table-based, inline-CSS email layout aligned with the SnipLink Transit Terminal dark theme
const emailLayout = ({
    preheader,
    eyebrow,
    badge,
    heading,
    body,
    ctaLabel,
    ctaUrl,
    footnote,
}) => `<!doctype html>
<html lang="en">
<head>
<meta charset="utf-8" />
<meta name="viewport" content="width=device-width, initial-scale=1" />
<meta name="color-scheme" content="dark" />
<meta name="supported-color-schemes" content="dark" />
<title>${heading}</title>
</head>
<body style="margin:0;padding:0;background-color:#0b0d10;font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,Helvetica,Arial,sans-serif;color:#f3f6fa;">
  <div style="display:none;max-height:0;overflow:hidden;opacity:0;mso-hide:all;">${preheader}</div>
  <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b0d10;padding:36px 16px;">
    <tr>
      <td align="center">
        <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="max-width:560px;background-color:#14181f;border:1px solid #2b3442;border-radius:14px;overflow:hidden;">

          <!-- Terminal Header Bar -->
          <tr>
            <td style="padding:18px 28px;background-color:#1c222b;border-bottom:1px solid #2b3442;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="vertical-align:middle;">
                    <table role="presentation" cellpadding="0" cellspacing="0" border="0">
                      <tr>
                        <td style="vertical-align:middle;padding-right:10px;">
                          <span style="display:inline-block;padding:4px 8px;border-radius:4px;background-color:#22c55e;color:#0b0d10;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;font-weight:700;letter-spacing:0.08em;">SL-01</span>
                        </td>
                        <td style="vertical-align:middle;font-size:19px;font-weight:700;letter-spacing:-0.02em;color:#f3f6fa;">
                          Snip<span style="color:#e9341d;">Link</span>
                        </td>
                      </tr>
                    </table>
                  </td>
                  <td align="right" style="vertical-align:middle;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;letter-spacing:0.08em;color:#22c55e;">
                    &#9679;&nbsp;LIVE
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Eyebrow + Expiry Badge -->
          <tr>
            <td style="padding:28px 28px 10px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td style="font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;font-weight:600;letter-spacing:0.12em;text-transform:uppercase;color:#f59e0b;">
                    ${eyebrow}
                  </td>
                  <td align="right">
                    <span style="display:inline-block;padding:3px 8px;border-radius:4px;background-color:#3a2607;border:1px solid #6b4509;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:10px;font-weight:600;letter-spacing:0.08em;text-transform:uppercase;color:#f59e0b;">${badge}</span>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Heading -->
          <tr>
            <td style="padding:4px 28px 12px 28px;">
              <h1 style="margin:0;font-size:26px;line-height:1.25;font-weight:700;letter-spacing:-0.02em;color:#f3f6fa;">${heading}</h1>
            </td>
          </tr>

          <!-- Body -->
          <tr>
            <td style="padding:0 28px 24px 28px;font-size:15px;line-height:1.65;color:#9fb0c4;">
              ${body}
            </td>
          </tr>

          <!-- CTA Button -->
          <tr>
            <td style="padding:0 28px 28px 28px;">
              <a href="${ctaUrl}" style="display:inline-block;padding:13px 26px;border-radius:8px;background-color:#22c55e;color:#0b0d10;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:13px;font-weight:700;letter-spacing:0.08em;text-transform:uppercase;text-decoration:none;">${ctaLabel}&nbsp;&rarr;</a>
            </td>
          </tr>

          <!-- Fallback Route Box -->
          <tr>
            <td style="padding:0 28px 24px 28px;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0" style="background-color:#0b0d10;border:1px solid #2b3442;border-radius:8px;">
                <tr>
                  <td style="padding:12px 14px;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;line-height:1.5;color:#8e9bae;">
                    <span style="display:block;margin-bottom:4px;font-size:10px;letter-spacing:0.1em;text-transform:uppercase;color:#f59e0b;">Direct Link Fallback</span>
                    <a href="${ctaUrl}" style="color:#22c55e;text-decoration:none;word-break:break-all;">${ctaUrl}</a>
                  </td>
                </tr>
              </table>
            </td>
          </tr>

          <!-- Footnote -->
          <tr>
            <td style="padding:0 28px 26px 28px;font-size:12px;line-height:1.6;color:#718096;">
              ${footnote}
            </td>
          </tr>

          <!-- Footer Strip -->
          <tr>
            <td style="padding:14px 28px;background-color:#0f1318;border-top:1px solid #2b3442;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:10px;letter-spacing:0.08em;text-transform:uppercase;color:#718096;">
              <table role="presentation" width="100%" cellpadding="0" cellspacing="0" border="0">
                <tr>
                  <td>SnipLink // SL-01</td>
                  <td align="right" style="color:#22c55e;">SYSTEM NOMINAL</td>
                </tr>
              </table>
            </td>
          </tr>

        </table>

        <p style="margin:16px 0 0 0;font-family:'SFMono-Regular',Consolas,'Liberation Mono',Menlo,monospace;font-size:11px;line-height:1.5;color:#5a6678;">
          Sent by SnipLink Link Control Center &middot; Automated security message
        </p>
      </td>
    </tr>
  </table>
</body>
</html>`;

export const sendVerificationEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Verify your SnipLink account",
        text: `Verify your SnipLink email: ${link}\n\nThis link expires in 30 minutes.\n\nIf you didn't create an account, you can safely ignore this email.`,
        html: emailLayout({
            preheader: "Confirm your email address to activate your SnipLink account.",
            eyebrow: "Account Activation",
            badge: "Expires in 30m",
            heading: "Verify your email",
            body: `
              <p style="margin:0 0 12px 0;">Welcome to <strong style="color:#f3f6fa;">SnipLink</strong>. Confirm your email address below to activate your account and unlock permanent routes, custom aliases, and click telemetry.</p>
              <p style="margin:0;">For your security, this verification link is single-use and expires in <strong style="color:#f3f6fa;">30 minutes</strong>.</p>
            `,
            ctaLabel: "Verify Email",
            ctaUrl: link,
            footnote: "Didn't create a SnipLink account? You can safely ignore this email—no account will be activated.",
        }),
    });

export const sendPasswordResetEmail = (email, link) =>
    deliver({
        to: email,
        subject: "Reset your SnipLink password",
        text: `Reset your SnipLink password: ${link}\n\nThis link expires in 15 minutes. If you didn't request this, ignore this email.`,
        html: emailLayout({
            preheader: "Choose a new password for your SnipLink account using the link below.",
            eyebrow: "Security Notice",
            badge: "Expires in 15m",
            heading: "Reset your password",
            body: `
              <p style="margin:0 0 12px 0;">We received a request to reset the password for your <strong style="color:#f3f6fa;">SnipLink</strong> account. Use the button below to choose a new password.</p>
              <p style="margin:0;">This link expires in <strong style="color:#f3f6fa;">15 minutes</strong>. After resetting, all existing sessions will be signed out automatically.</p>
            `,
            ctaLabel: "Reset Password",
            ctaUrl: link,
            footnote: "Didn't request a password reset? You can safely ignore this email. Your password will remain unchanged.",
        }),
    });
