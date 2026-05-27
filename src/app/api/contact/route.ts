import { NextRequest, NextResponse } from "next/server";
import { prisma } from "@/lib/prisma";
import { z } from "zod";
import { createTransporter } from "@/lib/email";
import { validateOrigin } from "@/lib/csrf";

const contactSchema = z.object({
  name:        z.string().min(2,   "Please enter your name"),
  email:       z.string().email(   "Please enter a valid email address"),
  subject:     z.string().optional(),
  inquiryType: z.enum([
    "GENERAL", "SPEAKING", "CONSULTING", "PRESS", "COLLABORATION", "OTHER"
  ]),
  body: z.string()
    .min(20,  "Please write at least 20 characters")
    .max(2000, "Message is too long (max 2000 characters)"),
  _honeypot: z.string().max(0).optional(),
});

async function getAdminNotificationEmail(): Promise<string> {
  const setting = await prisma.siteSetting.findUnique({
    where: { key: "contactNotifyEmail" },
  });
  if (setting?.value) return setting.value;
  const smtpUser = await prisma.siteSetting.findUnique({ where: { key: "smtpUser" } });
  return smtpUser?.value || process.env.SMTP_USER || "noreply@chinonso.me";
}

const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now    = Date.now();
  const limit  = rateLimitMap.get(ip);
  const window = 60 * 60 * 1000;
  const max    = 3;

  if (!limit || now > limit.resetAt) {
    rateLimitMap.set(ip, { count: 1, resetAt: now + window });
    return false;
  }

  if (limit.count >= max) return true;

  limit.count++;
  return false;
}

async function sendAdminNotification({
  name,
  email,
  inquiryType,
  subject,
  body,
  messageId,
}: {
  name:        string;
  email:       string;
  inquiryType: string;
  subject?:    string;
  body:        string;
  messageId:   string;
}) {
  const transporter   = await createTransporter();
  const adminEmail    = await getAdminNotificationEmail();
  const inquiryLabels: Record<string, string> = {
    GENERAL:       "General",
    SPEAKING:      "Speaking invitation",
    CONSULTING:    "Consulting",
    PRESS:         "Press / media",
    COLLABORATION: "Collaboration",
    OTHER:         "Other",
  };

  await transporter.sendMail({
    from:    `"chinonso.me" <${adminEmail}>`,
    to:      adminEmail,
    subject: `[New message] ${inquiryLabels[inquiryType] ?? inquiryType} — ${name}`,
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;background:#0d1726;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr><td style="padding:0 0 24px;">
          <p style="margin:0;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">
            chinonso.me · New message
          </p>
        </td></tr>
        <tr><td style="padding:0 0 24px;border-bottom:1px solid #1e2d45;">
          <div style="width:32px;height:1px;background:#c9a163;margin-bottom:20px;"></div>
          <h2 style="margin:0;font-size:22px;font-weight:300;color:#efe7d5;font-family:Georgia,serif;">
            ${inquiryLabels[inquiryType] ?? inquiryType}
          </h2>
        </td></tr>
        <tr><td style="padding:24px 0;background:#1c2840;">
          <table width="100%" cellpadding="0" cellspacing="0" style="padding:0 24px;">
            <tr>
              <td style="font-size:11px;color:#3d5278;letter-spacing:0.14em;text-transform:uppercase;padding:6px 0;">From</td>
              <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${name}</td>
            </tr>
            <tr>
              <td style="font-size:11px;color:#3d5278;letter-spacing:0.14em;text-transform:uppercase;padding:6px 0;">Email</td>
              <td style="font-size:13px;color:#c9a163;text-align:right;padding:6px 0;">
                <a href="mailto:${email}" style="color:#c9a163;">${email}</a>
              </td>
            </tr>
            ${subject ? `<tr>
              <td style="font-size:11px;color:#3d5278;letter-spacing:0.14em;text-transform:uppercase;padding:6px 0;">Subject</td>
              <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${subject}</td>
            </tr>` : ""}
            <tr>
              <td style="font-size:11px;color:#3d5278;letter-spacing:0.14em;text-transform:uppercase;padding:6px 0;">Type</td>
              <td style="font-size:13px;color:#efe7d5;text-align:right;padding:6px 0;">${inquiryLabels[inquiryType]}</td>
            </tr>
          </table>
        </td></tr>
        <tr><td style="padding:24px 0;border-bottom:1px solid #1e2d45;">
          <p style="margin:0 0 8px;font-size:11px;color:#3d5278;letter-spacing:0.14em;text-transform:uppercase;">Message</p>
          <p style="margin:0;font-size:14px;color:#b4c4d8;line-height:1.75;white-space:pre-wrap;">${body}</p>
        </td></tr>
        <tr><td style="padding:20px 0 0;">
          <p style="margin:0;font-size:11px;color:#2d3f60;">Message ID: ${messageId}</p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim(),
  });
}

async function sendSenderConfirmation({
  to,
  name,
  inquiryType,
}: {
  to:          string;
  name:        string;
  inquiryType: string;
}) {
  const transporter = await createTransporter();
  const adminEmail  = process.env.SMTP_USER || "noreply@chinonso.me";

  const responses: Record<string, string> = {
    SPEAKING:      "Speaking invitations are reviewed carefully. If it's the right fit, you'll hear back.",
    CONSULTING:    "Consulting enquiries get a personal response. Expect to hear from me within 48 hours.",
    PRESS:         "Press requests are handled directly. You'll receive a response within 24–48 hours.",
    COLLABORATION: "Collaboration conversations are ones I take seriously. I'll be in touch.",
    GENERAL:       "I've received your message and will get back to you when I can.",
    OTHER:         "I've received your message and will get back to you when I can.",
  };

  await transporter.sendMail({
    from:    `"Chinonso Daniel" <${adminEmail}>`,
    to,
    subject: "Message received — chinonso.me",
    html: `
<!DOCTYPE html>
<html>
<body style="margin:0;padding:0;background:#0d1726;font-family:'Helvetica Neue',Helvetica,Arial,sans-serif;">
  <table width="100%" cellpadding="0" cellspacing="0" style="padding:40px 20px;background:#0d1726;">
    <tr><td align="center">
      <table width="560" cellpadding="0" cellspacing="0" style="max-width:560px;width:100%;">
        <tr><td style="padding:0 0 28px;">
          <p style="margin:0;font-size:12px;letter-spacing:0.16em;text-transform:uppercase;color:#3d5278;">chinonso.me</p>
        </td></tr>
        <tr><td style="padding:0 0 28px;">
          <div style="width:32px;height:1px;background:#c9a163;"></div>
        </td></tr>
        <tr><td style="padding:0 0 16px;">
          <h1 style="margin:0;font-size:28px;font-weight:300;color:#efe7d5;line-height:1.2;font-family:Georgia,serif;">
            Message received,<br/>
            <em style="color:#c9a163;">${name.split(" ")[0]}.</em>
          </h1>
        </td></tr>
        <tr><td style="padding:0 0 32px;">
          <p style="margin:0;font-size:15px;font-weight:300;color:#6e84a8;line-height:1.75;">
            ${responses[inquiryType] ?? responses.GENERAL}
          </p>
        </td></tr>
        <tr><td style="border-top:1px solid #1e2d45;padding:24px 0 0;">
          <p style="margin:0;font-size:11px;color:#2d3f60;">
            © ${new Date().getFullYear()} Okafor Chinonso Daniel · chinonso.me
          </p>
        </td></tr>
      </table>
    </td></tr>
  </table>
</body>
</html>
    `.trim(),
  });
}

export async function POST(req: NextRequest) {
  if (!validateOrigin(req)) {
    return NextResponse.json({ error: "Forbidden" }, { status: 403 });
  }

  const ip = req.headers.get("x-forwarded-for")?.split(",")[0]?.trim()
    ?? req.headers.get("x-real-ip")
    ?? "unknown";

  if (isRateLimited(ip)) {
    return NextResponse.json(
      { error: "Too many messages. Please wait before trying again." },
      { status: 429 }
    );
  }

  try {
    const body   = await req.json();
    const parsed = contactSchema.safeParse(body);

    if (!parsed.success) {
      return NextResponse.json(
        { error: "Invalid form data", fields: parsed.error.flatten().fieldErrors },
        { status: 400 }
      );
    }

    const { name, email, subject, inquiryType, body: messageBody, _honeypot } = parsed.data;

    if (_honeypot) {
      return NextResponse.json({ success: true });
    }

    const message = await prisma.message.create({
      data: {
        name,
        email,
        subject:     subject || null,
        inquiryType,
        body:        messageBody,
      },
    });

    try {
      await sendAdminNotification({
        name,
        email,
        inquiryType,
        subject,
        body:      messageBody,
        messageId: message.id,
      });
    } catch (err) {
      console.error("Admin notification failed:", err);
    }

    try {
      await sendSenderConfirmation({ to: email, name, inquiryType });
    } catch (err) {
      console.error("Sender confirmation failed:", err);
    }

    return NextResponse.json({ success: true, messageId: message.id });
  } catch (err) {
    console.error("Contact form error:", err);
    return NextResponse.json({ error: "Server error" }, { status: 500 });
  }
}
