import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";
import nodemailer from "nodemailer";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const LOGO_PATH = path.resolve(__dirname, "../../Frontend/src/assets/footer.png");

const createTransporter = () => {
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!user || !pass) return null;

  if (process.env.SMTP_HOST) {
    return nodemailer.createTransport({
      host: process.env.SMTP_HOST,
      port: Number(process.env.SMTP_PORT || 587),
      secure: process.env.SMTP_SECURE === "true",
      auth: { user, pass },
    });
  }

  return nodemailer.createTransport({
    service: "gmail",
    auth: { user, pass },
  });
};

const getFromAddress = () =>
  process.env.SMTP_FROM ||
  (process.env.SMTP_FROM_EMAIL
    ? `"${process.env.SMTP_FROM_NAME || "UNT Food Delivery"}" <${process.env.SMTP_FROM_EMAIL}>`
    : `"UNT Food Delivery" <${process.env.SMTP_USER}>`);

const getLogoAttachment = () =>
  fs.existsSync(LOGO_PATH)
    ? [{ filename: "unt-logo.png", path: LOGO_PATH, cid: "untlogo" }]
    : [];

const buildEmailLayout = ({ heading, subheading, bodyHtml }) => `
  <div style="margin:0;padding:32px 16px;background-color:#f4f6fb;font-family:'Segoe UI',Arial,sans-serif;color:#0f172a;">
    <table role="presentation" cellpadding="0" cellspacing="0" width="100%" style="max-width:580px;margin:0 auto;background:#ffffff;border-radius:18px;overflow:hidden;border:1px solid #e2e8f0;box-shadow:0 12px 32px rgba(15,23,42,0.08);">
      <tr>
        <td style="background:linear-gradient(135deg,#0f172a 0%,#1e293b 100%);padding:28px 32px;text-align:center;border-bottom:4px solid #ff6b2c;">
          ${fs.existsSync(LOGO_PATH) ? `<img src="cid:untlogo" alt="UNT Food Delivery" style="height:56px;width:auto;display:block;margin:0 auto 12px;" />` : ""}
          <h1 style="margin:0;font-size:21px;font-weight:700;color:#ffffff;letter-spacing:0.2px;">${heading}</h1>
          ${subheading ? `<p style="margin:6px 0 0;font-size:13px;color:#cbd5e1;">${subheading}</p>` : ""}
        </td>
      </tr>
      <tr>
        <td style="padding:30px 32px;">
          ${bodyHtml}
        </td>
      </tr>
      <tr>
        <td style="background:#f8fafc;padding:18px 32px;border-top:1px solid #e2e8f0;text-align:center;">
          <p style="margin:0;font-size:12px;color:#64748b;">
            &copy; ${new Date().getFullYear()} UNT Food Delivery &bull; Delivering Deliciousness
          </p>
        </td>
      </tr>
    </table>
  </div>
`;

export const sendRestaurantCredentialsEmail = async ({
  to,
  restaurantName,
  ownerName,
  loginId,
  tempPassword,
}) => {
  if (!to) return { sent: false, reason: "No recipient email provided" };

  const transporter = createTransporter();
  const loginUrl = `${process.env.CLIENT_URL || "http://localhost:5173"}/login`;

  if (!transporter) {
    console.warn(
      `[Mailer] SMTP not configured. Restaurant credentials for ${to}: Login ID=${loginId}, Temp Password=${tempPassword}`
    );
    return { sent: false, reason: "SMTP credentials not configured in .env" };
  }

  const html = buildEmailLayout({
    heading: "Welcome to UNT Food Delivery",
    subheading: "Your Restaurant Partner Account is Ready",
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155;">
        Hello <strong>${ownerName || restaurantName || "Partner"}</strong>,
      </p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
        Your restaurant <strong>${restaurantName || "Partner Account"}</strong> has been registered on <strong>UNT Food Delivery</strong>. Use the auto-generated credentials below to sign in to your dashboard:
      </p>
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:12px;padding:18px 20px;margin:0 0 20px;">
        <p style="margin:0 0 10px;font-size:14px;color:#0f172a;">
          <strong>Login ID:</strong>
          <span style="display:inline-block;background:#ffffff;border:1px solid #fdba74;border-radius:6px;padding:3px 10px;margin-left:6px;font-family:monospace;font-size:14px;color:#c2410c;">${loginId}</span>
        </p>
        <p style="margin:0;font-size:14px;color:#0f172a;">
          <strong>Temporary Password:</strong>
          <span style="display:inline-block;background:#ffffff;border:1px solid #fdba74;border-radius:6px;padding:3px 10px;margin-left:6px;font-family:monospace;font-size:14px;color:#c2410c;">${tempPassword}</span>
        </p>
      </div>
      <p style="margin:0 0 22px;font-size:13px;color:#64748b;line-height:1.5;">
        For your security, you will be prompted to set a new password on your first login.
      </p>
      <div style="text-align:center;">
        <a href="${loginUrl}" style="display:inline-block;padding:12px 28px;background:linear-gradient(135deg,#ff6b2c,#f97316);color:#ffffff;text-decoration:none;border-radius:10px;font-weight:700;font-size:14px;">
          Sign In to Dashboard
        </a>
      </div>
    `,
  });

  try {
    await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject: "Welcome to UNT Food Delivery — Your Restaurant Partner Credentials",
      html,
      attachments: getLogoAttachment(),
    });
    return { sent: true };
  } catch (err) {
    console.error("[Mailer] Failed to send credentials email:", err.message);
    return { sent: false, reason: err.message };
  }
};

export const sendPasswordResetOtpEmail = async ({ to, name, otp }) => {
  if (!to) return { sent: false, reason: "No recipient email provided" };

  const transporter = createTransporter();
  if (!transporter) {
    console.warn(`[Mailer] SMTP not configured. Password Reset OTP for ${to}: ${otp}`);
    return { sent: false, reason: "SMTP credentials not configured in .env" };
  }

  const html = buildEmailLayout({
    heading: "Password Reset Verification",
    subheading: "One-Time Password (OTP) Request",
    bodyHtml: `
      <p style="margin:0 0 14px;font-size:15px;line-height:1.6;color:#334155;">
        Hello <strong>${name || "User"}</strong>,
      </p>
      <p style="margin:0 0 20px;font-size:14px;line-height:1.6;color:#475569;">
        We received a request to reset the password for your <strong>UNT Food Delivery</strong> account. Enter the 6-digit OTP below to verify and set your new password:
      </p>
      <div style="background:#fff7ed;border:1px solid #fed7aa;border-radius:14px;padding:22px;text-align:center;margin:0 0 20px;">
        <span style="display:block;font-size:12px;font-weight:700;color:#9a3412;text-transform:uppercase;letter-spacing:1px;margin-bottom:8px;">
          Your Verification OTP
        </span>
        <span style="display:inline-block;font-family:monospace;font-size:32px;font-weight:800;letter-spacing:8px;color:#ea580c;background:#ffffff;padding:10px 22px;border-radius:10px;border:1px dashed #fb923c;">
          ${otp}
        </span>
      </div>
      <p style="margin:0;font-size:13px;color:#64748b;line-height:1.6;">
        This OTP is valid for <strong>10 minutes</strong>. If you did not request a password reset, you can safely ignore this email.
      </p>
    `,
  });

  try {
    await transporter.sendMail({
      from: getFromAddress(),
      to,
      subject: "UNT Food Delivery — Password Reset OTP Verification",
      html,
      attachments: getLogoAttachment(),
    });
    return { sent: true };
  } catch (err) {
    console.error("[Mailer] Failed to send OTP email:", err.message);
    return { sent: false, reason: err.message };
  }
};
