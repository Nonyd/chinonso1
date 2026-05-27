"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { motion } from "framer-motion";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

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
  _honeypot:   z.string().max(0).optional(),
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
    } catch (err: unknown) {
      setState("error");
      setErrMsg(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
  };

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
          You&apos;ll receive a confirmation email shortly. I&apos;ll be in touch when the time is right.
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
        <input
          type="text"
          tabIndex={-1}
          autoComplete="off"
          aria-hidden="true"
          style={{ display: "none" }}
          {...form.register("_honeypot")}
        />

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

        {state === "error" && (
          <div className="bg-red-950 border border-half border-red-800 px-4 py-3">
            <p className="font-body text-body-sm text-red-400">{errMsg}</p>
          </div>
        )}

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
            You&apos;ll receive a confirmation to your email
          </p>
        </div>
      </form>
    </div>
  );
}
