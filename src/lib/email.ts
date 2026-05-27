import nodemailer from "nodemailer";
import { prisma } from "@/lib/prisma";

async function getSmtpConfig() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: {
        in: ["smtpHost", "smtpPort", "smtpUser", "smtpPassword"],
      },
    },
  });

  const config: Record<string, string> = {};
  settings.forEach((s) => (config[s.key] = s.value));

  return {
    host:     config.smtpHost     || process.env.SMTP_HOST     || "",
    port:     parseInt(config.smtpPort || process.env.SMTP_PORT || "587"),
    user:     config.smtpUser     || process.env.SMTP_USER     || "",
    password: config.smtpPassword || process.env.SMTP_PASSWORD || "",
  };
}

async function getEmailConfig() {
  const keys = ["emailFrom", "emailReplyTo", "smtpUser", "orderEmailSubject"];
  const settings = await prisma.siteSetting.findMany({
    where: { key: { in: keys } },
  });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return {
    from:              `"${s.emailFrom || "Chinonso Daniel"}" <${s.smtpUser || process.env.SMTP_USER || "noreply@chinonso.me"}>`,
    replyTo:           s.emailReplyTo || s.smtpUser || "hello@chinonso.me",
    orderEmailSubject: s.orderEmailSubject || "Your download:",
  };
}

export async function createTransporter() {
  const smtp = await getSmtpConfig();

  return nodemailer.createTransport({
    host:   smtp.host,
    port:   smtp.port,
    secure: smtp.port === 465,
    auth: {
      user: smtp.user,
      pass: smtp.password,
    },
    tls: {
      rejectUnauthorized: false,
    },
  });
}

export async function sendDownloadEmail({
  to,
  buyerName,
  bookTitle,
  downloadUrl,
  expiresAt,
}: {
  to:          string;
  buyerName:   string;
  bookTitle:   string;
  downloadUrl: string;
  expiresAt:   Date;
}) {
  const transporter = await createTransporter();
  const expiryStr   = expiresAt.toLocaleDateString("en-NG", {
    weekday: "long",
    year:    "numeric",
    month:   "long",
    day:     "numeric",
    hour:    "2-digit",
    minute:  "2-digit",
  });

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Your download is ready</title>
</head>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d1726;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">
                chinonso.me
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <div style="width:40px;height:1px;background:#c9a163;"></div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 16px 0;">
              <h1 style="margin:0;font-size:32px;font-weight:300;color:#efe7d5;line-height:1.1;font-family:Georgia,serif;">
                Your book is ready,<br />
                <em style="color:#c9a163;">${buyerName.split(" ")[0]}.</em>
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0 0 16px;font-size:15px;font-weight:300;color:#6e84a8;line-height:1.7;">
                Thank you for purchasing <strong style="color:#efe7d5;">${bookTitle}</strong>.
                Your download link is ready below.
              </p>
              <p style="margin:0;font-size:13px;font-weight:300;color:#3d5278;line-height:1.6;">
                This link expires on <strong style="color:#6e84a8;">${expiryStr}</strong> and
                allows up to 3 downloads. Keep this email safe.
              </p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 40px 0;">
              <a href="${downloadUrl}"
                style="display:inline-block;background:#c9a163;color:#22314c;font-size:11px;font-weight:500;letter-spacing:0.16em;text-transform:uppercase;text-decoration:none;padding:16px 32px;">
                Download your book
              </a>
            </td>
          </tr>
          <tr>
            <td style="border-top:1px solid #1e2d45;padding:32px 0 0 0;">
              <p style="margin:0;font-size:11px;color:#2d3f60;line-height:1.6;">
                If the button doesn't work, copy and paste this link into your browser:<br />
                <a href="${downloadUrl}" style="color:#3d5278;">${downloadUrl}</a>
              </p>
              <p style="margin:16px 0 0;font-size:11px;color:#2d3f60;">
                © ${new Date().getFullYear()} Okafor Chinonso Daniel · chinonso.me
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const emailConfig = await getEmailConfig();

  await transporter.sendMail({
    from:    emailConfig.from,
    replyTo: emailConfig.replyTo,
    to,
    subject: `${emailConfig.orderEmailSubject} ${bookTitle}`,
    html,
  });
}

export async function sendOrderConfirmationEmail({
  to,
  buyerName,
  bookTitle,
  amount,
  currency,
  paymentMethod,
}: {
  to:            string;
  buyerName:     string;
  bookTitle:     string;
  amount:        string;
  currency:      string;
  paymentMethod: string;
}) {
  const transporter = await createTransporter();

  const isPending = paymentMethod === "BANK_TRANSFER";

  const html = `
<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <title>Order received</title>
</head>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="background:#0d1726;padding:40px 20px;">
    <tr>
      <td align="center">
        <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0;font-size:13px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">chinonso.me</p>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <div style="width:40px;height:1px;background:#c9a163;"></div>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 16px 0;">
              <h1 style="margin:0;font-size:28px;font-weight:300;color:#efe7d5;line-height:1.2;font-family:Georgia,serif;">
                ${isPending ? "Order received." : "Payment confirmed."}
              </h1>
            </td>
          </tr>
          <tr>
            <td style="padding:0 0 32px 0;">
              <p style="margin:0 0 12px;font-size:15px;font-weight:300;color:#6e84a8;line-height:1.7;">
                Hi ${buyerName.split(" ")[0]}, your order for <strong style="color:#efe7d5;">${bookTitle}</strong> has been received.
              </p>
              ${isPending
                ? `<p style="margin:0;font-size:13px;color:#3d5278;line-height:1.6;">
                    Your bank transfer is being verified. Once confirmed, you'll receive a download link within 24 hours.
                   </p>`
                : `<p style="margin:0;font-size:13px;color:#3d5278;line-height:1.6;">
                    Your download link will arrive in a separate email shortly.
                   </p>`
              }
            </td>
          </tr>
          <tr>
            <td style="background:#1c2840;padding:24px;margin:0 0 32px 0;">
              <table width="100%" cellpadding="0" cellspacing="0">
                <tr>
                  <td style="font-size:11px;letter-spacing:0.14em;text-transform:uppercase;color:#3d5278;padding-bottom:16px;">Order summary</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Book</td>
                  <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${bookTitle}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Amount</td>
                  <td style="font-size:13px;color:#c9a163;text-align:right;padding:6px 0;">${amount} ${currency}</td>
                </tr>
                <tr>
                  <td style="font-size:13px;color:#6e84a8;padding:6px 0;">Payment</td>
                  <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${paymentMethod === "BANK_TRANSFER" ? "Bank Transfer" : "Paystack"}</td>
                </tr>
              </table>
            </td>
          </tr>
          <tr>
            <td style="border-top:1px solid #1e2d45;padding:24px 0 0 0;">
              <p style="margin:0;font-size:11px;color:#2d3f60;">
                © ${new Date().getFullYear()} Okafor Chinonso Daniel · chinonso.me
              </p>
            </td>
          </tr>
        </table>
      </td>
    </tr>
  </table>
</body>
</html>
  `.trim();

  const emailConfig = await getEmailConfig();

  await transporter.sendMail({
    from:    emailConfig.from,
    replyTo: emailConfig.replyTo,
    to,
    subject: `Order received: ${bookTitle}`,
    html,
  });
}
