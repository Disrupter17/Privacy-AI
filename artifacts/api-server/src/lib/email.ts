import nodemailer from "nodemailer";

function getTransporter() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;

  if (!host || !user || !pass) return null;

  return nodemailer.createTransport({
    host,
    port: parseInt(process.env.SMTP_PORT ?? "587"),
    secure: process.env.SMTP_SECURE === "true",
    auth: { user, pass },
  });
}

export async function sendOtpEmail(
  to: string,
  name: string,
  otp: string,
  requestType: string
): Promise<boolean> {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "noreply@privacyai.app";
  const transporter = getTransporter();

  if (!transporter) {
    return false;
  }

  try {
    await transporter.sendMail({
      from,
      to,
      subject: "PrivacyAI — Verify your identity for DSAR request",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0D1117;color:#F0F4FF;padding:32px;border-radius:12px;border:1px solid #243044">
          <h2 style="margin:0 0 8px;color:#F0F4FF">Identity Verification</h2>
          <p style="color:#8FA3BF;margin:0 0 24px">Hi ${name}, please use the code below to verify your identity for your <strong style="color:#60A5FA">${requestType}</strong> DSAR request.</p>
          <div style="background:#1A2235;border:1px solid #2E3F58;border-radius:8px;padding:24px;text-align:center;letter-spacing:8px;font-size:32px;font-weight:bold;color:#3B82F6">${otp}</div>
          <p style="color:#5A7090;font-size:12px;margin:16px 0 0">This code expires in 15 minutes. If you did not make this request, please ignore this email.</p>
        </div>
      `,
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendFulfillmentEmail(
  to: string,
  name: string,
  requestType: string,
  data: string
): Promise<boolean> {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "noreply@privacyai.app";
  const transporter = getTransporter();

  if (!transporter) return false;

  try {
    await transporter.sendMail({
      from,
      to,
      subject: "PrivacyAI — Your DSAR request has been fulfilled",
      html: `
        <div style="font-family:sans-serif;max-width:600px;margin:auto;background:#0D1117;color:#F0F4FF;padding:32px;border-radius:12px;border:1px solid #243044">
          <h2 style="margin:0 0 8px;color:#10B981">Request Fulfilled</h2>
          <p style="color:#8FA3BF">Hi ${name}, your <strong style="color:#60A5FA">${requestType}</strong> DSAR request has been approved and fulfilled.</p>
          <div style="background:#1A2235;border:1px solid #2E3F58;border-radius:8px;padding:16px;margin:16px 0">
            <pre style="color:#F0F4FF;font-size:12px;overflow-x:auto;white-space:pre-wrap">${data}</pre>
          </div>
          <p style="color:#5A7090;font-size:12px">PrivacyAI — India's AI Data Privacy Platform</p>
        </div>
      `,
    });
    return true;
  } catch {
    return false;
  }
}

export async function sendDenialEmail(
  to: string,
  name: string,
  requestType: string,
  reason: string
): Promise<boolean> {
  const from = process.env.SMTP_FROM ?? process.env.SMTP_USER ?? "noreply@privacyai.app";
  const transporter = getTransporter();
  if (!transporter) return false;

  try {
    await transporter.sendMail({
      from,
      to,
      subject: "PrivacyAI — Update on your DSAR request",
      html: `
        <div style="font-family:sans-serif;max-width:480px;margin:auto;background:#0D1117;color:#F0F4FF;padding:32px;border-radius:12px;border:1px solid #243044">
          <h2 style="margin:0 0 8px;color:#EF4444">Request Update</h2>
          <p style="color:#8FA3BF">Hi ${name}, your <strong style="color:#60A5FA">${requestType}</strong> DSAR request was reviewed.</p>
          <p style="color:#F0F4FF"><strong>Decision:</strong> Denied</p>
          <p style="color:#8FA3BF"><strong>Reason:</strong> ${reason}</p>
          <p style="color:#5A7090;font-size:12px">If you believe this is incorrect, please contact our Data Protection Officer.</p>
        </div>
      `,
    });
    return true;
  } catch {
    return false;
  }
}
