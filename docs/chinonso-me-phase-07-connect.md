# chinonso.me — Phase 7: Connect Page + Nodemailer
> Cursor AI Prompt — paste this entire prompt into Cursor composer (Agent mode)

---

## CONTEXT

Phases 1–6 are complete. This is the last public-facing page before the admin dashboard phases begin.

This phase builds the **Connect page** at `/connect` — the contact form with Nodemailer/Webuzo SMTP integration, inquiry type routing, form validation, and message storage in the database.

**What this phase covers:**
1. Connect page (`/connect`) — full layout with contact form
2. Contact form — validated, with inquiry type selector
3. Contact API route — saves to DB, sends notification email to admin, sends confirmation to sender
4. Rate limiting — basic IP-based protection against spam
5. Admin notification email template
6. Social links section

**Design intent:**
- The page should feel like an invitation, not a form
- The form is the secondary element — the copy is primary
- Inquiry types make the form feel intentional and pre-qualified

---

## STEP 1 — CONTACT API ROUTE

Update `src/app/api/contact/route.ts`:

```typescript
import { NextRequest, NextResponse } from "next/server";
import { prisma }   from "@/lib/prisma";
import { z }        from "zod";
import nodemailer   from "nodemailer";
import { createTransporter } from "@/lib/email";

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
});

// Simple in-memory rate limit — resets on server restart
// Good enough for a personal site; upgrade to Redis if needed
const rateLimitMap = new Map<string, { count: number; resetAt: number }>();

function isRateLimited(ip: string): boolean {
  const now    = Date.now();
  const limit  = rateLimitMap.get(ip);
  const window = 60 * 60 * 1000; // 1 hour
  const max    = 3;               // max 3 submissions per hour per IP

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
  const adminEmail    = process.env.SMTP_USER || "noreply@chinonso.me";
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
  // Rate limiting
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

    const { name, email, subject, inquiryType, body: messageBody } = parsed.data;

    // Save to database
    const message = await prisma.message.create({
      data: {
        name,
        email,
        subject:     subject || null,
        inquiryType: inquiryType as any,
        body:        messageBody,
      },
    });

    // Send admin notification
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
      // Don't fail the request if email fails
    }

    // Send sender confirmation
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
```

---

## STEP 2 — CONTACT FORM COMPONENT

Create `src/components/sections/connect/ContactForm.tsx`:

```tsx
"use client";

import { useState }       from "react";
import { useForm }        from "react-hook-form";
import { zodResolver }    from "@hookform/resolvers/zod";
import { z }              from "zod";
import { motion, AnimatePresence } from "framer-motion";
import { Button }         from "@/components/ui/Button";
import { cn }             from "@/lib/utils";

const inquiryTypes = [
  { value: "GENERAL",       label: "General",             desc: "General message or question"         },
  { value: "SPEAKING",      label: "Speaking",            desc: "Conference, event, or podcast invite" },
  { value: "CONSULTING",    label: "Consulting",          desc: "Music industry or web consulting"     },
  { value: "PRESS",         label: "Press",               desc: "Media, interview, or feature"        },
  { value: "COLLABORATION", label: "Collaboration",       desc: "Creative or business partnership"    },
  { value: "OTHER",         label: "Other",               desc: "Something else entirely"             },
] as const;

const formSchema = z.object({
  name:        z.string().min(2,   "Please enter your name"),
  email:       z.string().email(   "Please enter a valid email address"),
  subject:     z.string().optional(),
  inquiryType: z.enum(["GENERAL", "SPEAKING", "CONSULTING", "PRESS", "COLLABORATION", "OTHER"]),
  body:        z.string().min(20, "Please write at least 20 characters").max(2000, "Too long"),
});

type FormData = z.infer<typeof formSchema>;

type FormState = "idle" | "loading" | "success" | "error";

export function ContactForm() {
  const [state,  setState]  = useState<FormState>("idle");
  const [errMsg, setErrMsg] = useState<string>("");

  const form = useForm<FormData>({
    resolver:      zodResolver(formSchema),
    defaultValues: { inquiryType: "GENERAL" },
  });

  const selectedType = form.watch("inquiryType");
  const bodyLength   = form.watch("body")?.length ?? 0;

  const onSubmit = async (data: FormData) => {
    setState("loading");
    setErrMsg("");

    try {
      const res = await fetch("/api/contact", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(data),
      });

      const result = await res.json();

      if (!res.ok) {
        throw new Error(result.error || "Something went wrong");
      }

      setState("success");
      form.reset();
    } catch (err: any) {
      setState("error");
      setErrMsg(err.message || "Something went wrong. Please try again.");
    }
  };

  // Success state
  if (state === "success") {
    return (
      <motion.div
        className="bg-navy-800 border border-half border-navy-600 p-10 text-center"
        initial={{ opacity: 0, y: 16 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: [0.16, 1, 0.3, 1] }}
      >
        <div className="w-12 h-12 border border-half border-gold-600 flex items-center justify-center mx-auto mb-6">
          <div className="w-2 h-2 rounded-full bg-gold-600" aria-hidden="true" />
        </div>
        <div className="flex items-center justify-center gap-3 mb-4">
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">Sent</span>
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
        </div>
        <h3
          className="font-display font-light text-cream-600 mb-3"
          style={{ fontSize: "clamp(24px, 2.5vw, 32px)" }}
        >
          Message received.
        </h3>
        <p className="font-body font-light text-body-md text-navy-300 leading-relaxed max-w-[360px] mx-auto mb-8">
          You'll receive a confirmation email shortly. I'll be in touch when the time is right.
        </p>
        <Button
          variant="outline"
          size="sm"
          onClick={() => setState("idle")}
        >
          Send another message
        </Button>
      </motion.div>
    );
  }

  return (
    <div className="bg-navy-800 border border-half border-navy-600 p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px w-6 bg-gold-600" aria-hidden="true" />
        <span className="font-body text-label-xs text-gold-600 uppercase-track">
          Send a message
        </span>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-7" noValidate>

        {/* Inquiry type */}
        <fieldset>
          <legend className="font-body text-label-xs text-navy-400 uppercase-track mb-4">
            What is this about?
          </legend>
          <div className="grid grid-cols-2 md:grid-cols-3 gap-2">
            {inquiryTypes.map((type) => (
              <label
                key={type.value}
                className={cn(
                  "flex flex-col gap-1 px-4 py-3 border border-half cursor-pointer transition-colors duration-200",
                  selectedType === type.value
                    ? "border-gold-600 bg-navy-700"
                    : "border-navy-600 hover:border-navy-400"
                )}
              >
                <input
                  type="radio"
                  value={type.value}
                  {...form.register("inquiryType")}
                  className="sr-only"
                />
                <span className="font-body text-body-sm text-cream-600">
                  {type.label}
                </span>
                <span className="font-body text-label-xs text-navy-500 leading-snug">
                  {type.desc}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Name + Email row */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div>
            <label
              htmlFor="name"
              className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
            >
              Your name
            </label>
            <input
              id="name"
              type="text"
              placeholder="Full name"
              {...form.register("name")}
              className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
            />
            {form.formState.errors.name && (
              <p className="font-body text-body-sm text-red-400 mt-1">
                {form.formState.errors.name.message}
              </p>
            )}
          </div>

          <div>
            <label
              htmlFor="email"
              className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
            >
              Email address
            </label>
            <input
              id="email"
              type="email"
              placeholder="your@email.com"
              {...form.register("email")}
              className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
            />
            {form.formState.errors.email && (
              <p className="font-body text-body-sm text-red-400 mt-1">
                {form.formState.errors.email.message}
              </p>
            )}
          </div>
        </div>

        {/* Subject — optional */}
        <div>
          <label
            htmlFor="subject"
            className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
          >
            Subject
            <span className="text-navy-600 ml-2">(optional)</span>
          </label>
          <input
            id="subject"
            type="text"
            placeholder="Brief subject line"
            {...form.register("subject")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
          />
        </div>

        {/* Message body */}
        <div>
          <div className="flex items-center justify-between mb-2">
            <label
              htmlFor="body"
              className="font-body text-label-xs text-navy-400 uppercase-track"
            >
              Message
            </label>
            <span className={cn(
              "font-body text-label-xs uppercase-track",
              bodyLength > 1800 ? "text-red-400" : "text-navy-600"
            )}>
              {bodyLength}/2000
            </span>
          </div>
          <textarea
            id="body"
            rows={6}
            placeholder="Write your message here…"
            {...form.register("body")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500 resize-none leading-relaxed"
          />
          {form.formState.errors.body && (
            <p className="font-body text-body-sm text-red-400 mt-1">
              {form.formState.errors.body.message}
            </p>
          )}
        </div>

        {/* Error message */}
        {state === "error" && (
          <div className="bg-red-950 border border-half border-red-800 px-4 py-3">
            <p className="font-body text-body-sm text-red-400">{errMsg}</p>
          </div>
        )}

        {/* Submit */}
        <div className="pt-1">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={state === "loading"}
            className="w-full"
          >
            Send message
          </Button>
          <p className="font-body text-label-xs text-navy-500 uppercase-track text-center mt-3">
            You'll receive a confirmation to your email
          </p>
        </div>
      </form>
    </div>
  );
}
```

---

## STEP 3 — CONNECT PAGE

Update `src/app/(public)/connect/page.tsx`:

```tsx
import type { Metadata } from "next";
import { prisma }        from "@/lib/prisma";
import { ContactForm }   from "@/components/sections/connect/ContactForm";
import { ConnectHero }   from "@/components/sections/connect/ConnectHero";
import { SocialLinks }   from "@/components/sections/connect/SocialLinks";

export const metadata: Metadata = {
  title:       "Connect",
  description: "Send a message to Chinonso Daniel — speaking invitations, consulting, press, collaboration, or general enquiries.",
  openGraph: {
    title:       "Connect — Chinonso Daniel",
    description: "Get in touch. Speaking, consulting, press, collaboration, or general enquiries.",
  },
};

async function getSocialLinks() {
  const settings = await prisma.siteSetting.findMany({
    where: {
      key: { in: ["twitterUrl", "instagramUrl", "linkedinUrl", "facebookUrl"] },
    },
  });
  const s: Record<string, string> = {};
  settings.forEach((x) => (s[x.key] = x.value));
  return s;
}

export default async function ConnectPage() {
  const socials = await getSocialLinks();

  return (
    <>
      <ConnectHero />

      <section
        className="bg-navy-700 py-section border-t border-half border-navy-600"
        aria-labelledby="connect-section-heading"
      >
        <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_560px] gap-16">

            {/* Left — context */}
            <div>
              <div className="flex items-center gap-3 mb-8">
                <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
                <span className="font-body text-label-xs text-gold-600 uppercase-track">
                  Get in touch
                </span>
              </div>

              <h2
                id="connect-section-heading"
                className="font-display font-light text-cream-600 leading-tight mb-6"
                style={{ fontSize: "clamp(28px, 3.5vw, 42px)" }}
              >
                The right conversation<br />
                <span className="italic text-gold-600">finds the right response.</span>
              </h2>

              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed max-w-[420px] mb-10">
                Whether it's a speaking invitation, a consulting conversation, a press enquiry,
                or simply a message — I read every one. The form on the right tells me enough
                to give your message the attention it deserves.
              </p>

              {/* Response times by type */}
              <div className="space-y-0 mb-12">
                {[
                  { type: "Speaking",     time: "Reviewed within 72 hours"    },
                  { type: "Consulting",   time: "Response within 48 hours"    },
                  { type: "Press",        time: "Response within 24–48 hours" },
                  { type: "Collaboration","time": "Response within 72 hours"  },
                  { type: "General",      time: "Response when I can"         },
                ].map((item) => (
                  <div
                    key={item.type}
                    className="flex items-center justify-between py-4 border-b border-half border-navy-600 last:border-b-0"
                  >
                    <span className="font-body text-body-sm text-cream-600">{item.type}</span>
                    <span className="font-body text-label-xs text-navy-500 uppercase-track">{item.time}</span>
                  </div>
                ))}
              </div>

              {/* Social links */}
              <SocialLinks socials={socials} />
            </div>

            {/* Right — form */}
            <ContactForm />
          </div>
        </div>
      </section>
    </>
  );
}
```

---

## STEP 4 — CONNECT HERO

Create `src/components/sections/connect/ConnectHero.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

export function ConnectHero() {
  return (
    <section className="bg-navy-950 border-b border-half border-navy-600 py-section-sm">
      <div className="max-w-screen-2xl mx-auto px-10 md:px-16">
        <motion.div
          className="flex items-center gap-3 mb-6"
          initial={{ opacity: 0, x: -16 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
        >
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            Connect
          </span>
        </motion.div>

        <motion.h1
          className="font-display font-light text-cream-600 leading-none mb-6"
          style={{ fontSize: "clamp(44px, 6vw, 72px)" }}
          initial={{ opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.16, 1, 0.3, 1], delay: 0.1 }}
        >
          I'm listening.
        </motion.h1>

        <motion.p
          className="font-body font-light text-body-xl text-navy-300 max-w-[480px] leading-relaxed"
          initial={{ opacity: 0, y: 16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, ease: [0.16, 1, 0.3, 1], delay: 0.25 }}
        >
          Speaking invitations, consulting enquiries, press requests, collaborations,
          or a message that doesn't fit a category — the door is open.
        </motion.p>
      </div>
    </section>
  );
}
```

---

## STEP 5 — SOCIAL LINKS COMPONENT

Create `src/components/sections/connect/SocialLinks.tsx`:

```tsx
"use client";

import { motion } from "framer-motion";

interface SocialLinksProps {
  socials: Record<string, string>;
}

const socialConfig = [
  {
    key:   "twitterUrl",
    label: "Twitter / X",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M4 4l16 16M4 20L20 4" />
      </svg>
    ),
  },
  {
    key:   "instagramUrl",
    label: "Instagram",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="5" />
        <circle cx="12" cy="12" r="4" />
        <circle cx="17.5" cy="6.5" r="0.5" fill="currentColor" />
      </svg>
    ),
  },
  {
    key:   "linkedinUrl",
    label: "LinkedIn",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <rect x="2" y="2" width="20" height="20" rx="3" />
        <path d="M7 10v7M7 7v.5M12 17v-4a2 2 0 014 0v4M12 10v7" />
      </svg>
    ),
  },
  {
    key:   "facebookUrl",
    label: "Facebook",
    icon:  (
      <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" aria-hidden="true">
        <path d="M18 2h-3a5 5 0 00-5 5v3H7v4h3v8h4v-8h3l1-4h-4V7a1 1 0 011-1h3z" />
      </svg>
    ),
  },
];

export function SocialLinks({ socials }: SocialLinksProps) {
  const activeSocials = socialConfig.filter(
    (s) => socials[s.key] && socials[s.key].trim() !== ""
  );

  if (activeSocials.length === 0) return null;

  return (
    <motion.div
      initial={{ opacity: 0, y: 12 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true }}
      transition={{ duration: 0.7, ease: [0.16, 1, 0.3, 1] }}
    >
      <p className="font-body text-label-xs text-navy-500 uppercase-track mb-4">
        Also here
      </p>
      <div className="flex flex-wrap gap-3">
        {activeSocials.map((social) => (
          <a
            key={social.key}
            href={socials[social.key]}
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-3 px-4 py-3 border border-half border-navy-600 text-navy-300 hover:border-gold-600 hover:text-gold-600 transition-colors duration-300"
            aria-label={`Visit ${social.label}`}
          >
            {social.icon}
            <span className="font-body text-label-xs uppercase-track">{social.label}</span>
          </a>
        ))}
      </div>
    </motion.div>
  );
}
```

---

## STEP 6 — CUSTOM 404 PAGE

Create `src/app/not-found.tsx`:

```tsx
import Link   from "next/link";
import { Button } from "@/components/ui/Button";

export default function NotFound() {
  return (
    <div className="min-h-screen bg-navy-950 flex items-center justify-center px-10 py-20">
      <div className="max-w-[480px] w-full">
        <div className="flex items-center gap-3 mb-8">
          <div className="h-px w-8 bg-gold-600" aria-hidden="true" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">
            404
          </span>
        </div>

        <h1
          className="font-display font-light text-cream-600 leading-tight mb-4"
          style={{ fontSize: "clamp(40px, 5vw, 60px)" }}
        >
          Page not<br />
          <span className="italic text-gold-600">found.</span>
        </h1>

        <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed mb-10 max-w-[360px]">
          This page doesn't exist or may have been moved.
          Let's get you back to somewhere that does.
        </p>

        <div className="flex flex-wrap items-center gap-4">
          <Button variant="primary" size="md" asChild>
            <Link href="/">Go home</Link>
          </Button>
          <Button variant="ghost" size="md" asChild>
            <Link href="/writing">Read something</Link>
          </Button>
        </div>

        {/* Decorative large number */}
        <div
          className="absolute bottom-8 right-16 font-display text-[200px] font-light text-navy-800 leading-none select-none pointer-events-none hidden lg:block"
          aria-hidden="true"
          style={{ zIndex: 0 }}
        >
          404
        </div>
      </div>
    </div>
  );
}
```

---

## STEP 7 — CONNECT COMPONENTS FOLDER

Create the subfolder structure:

```
src/components/sections/connect/
├── ConnectHero.tsx
├── ContactForm.tsx
└── SocialLinks.tsx
```

All three files are created in Steps 2, 4, and 5 above.

---

## STEP 8 — VERIFICATION

1. Run `npm run dev`
2. Open `http://localhost:3000/connect`
3. Verify:
   - Hero renders with "I'm listening." headline
   - Inquiry type selector grid renders (6 options)
   - Form fields render with proper styling
   - Client-side validation fires on submit with empty fields
   - Character counter on textarea works
4. If SMTP is configured in `.env`:
   - Submit a test message
   - Verify admin notification arrives at `noreply@chinonso.me`
   - Verify sender confirmation arrives at the submitted email
   - Check Prisma Studio for the saved message record
5. Open `http://localhost:3000/nonexistent-page` — verify 404 page renders
6. Run `npm run build` — must pass clean

---

## PHASE 7 COMPLETE WHEN:

- [ ] `/connect` page renders with hero, copy, response times, form
- [ ] `ContactForm` validates all fields client-side
- [ ] `ContactForm` submits to `/api/contact`
- [ ] API saves message to `Message` table in DB
- [ ] API sends admin notification email (if SMTP configured)
- [ ] API sends sender confirmation email (if SMTP configured)
- [ ] Success state renders after submission
- [ ] Rate limiting active (3/hour per IP)
- [ ] `SocialLinks` renders only social links that have values in DB settings
- [ ] Custom 404 page renders at any unknown route
- [ ] `npm run build` passes clean

---

## BEFORE LAUNCH

**Social links** — add your actual social URLs to `SiteSetting` via Prisma Studio or the admin settings panel (Phase 10):
- Key: `twitterUrl` → your Twitter/X URL
- Key: `instagramUrl` → your Instagram URL
- Key: `linkedinUrl` → your LinkedIn URL
- Key: `facebookUrl` → your Facebook URL

Social links only render if they have values — leaving one empty simply hides it.

**SMTP test** — before launch, send a real test message through the form with SMTP fully configured. Verify both the admin notification and the sender confirmation land correctly. The inline styles in the email templates are intentional — email clients strip external CSS.

**Rate limit** — the current implementation is in-memory (resets on server restart). It's appropriate for a personal site. If you experience spam, the limit is easily tightened by reducing `max` in the `isRateLimited` function.
