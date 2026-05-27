"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

type Tab = "smtp" | "payment" | "social" | "seo" | "site" | "password";

interface SettingsPanelProps {
  settings: Record<string, string>;
}

const inputClass =
  "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

function FieldInput({
  field,
  values,
  set,
}: {
  field: { key: string; label: string; placeholder?: string; type?: string };
  values: Record<string, string>;
  set: (key: string, value: string) => void;
}) {
  return (
    <div>
      <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
        {field.label}
      </label>
      <input
        type={field.type ?? "text"}
        value={values[field.key] ?? ""}
        onChange={(e) => set(field.key, e.target.value)}
        placeholder={field.placeholder}
        className={inputClass}
        autoComplete="off"
      />
    </div>
  );
}

function ImageSettingField({
  label,
  settingKey,
  value,
  onChange,
}: {
  label: string;
  settingKey: string;
  value: string;
  onChange: (key: string, val: string) => void;
}) {
  const [uploading, setUploading] = useState(false);
  const hasImage = value.trim() !== "";

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", "IMAGE");

    try {
      const res = await fetch("/api/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onChange(settingKey, data.url);
      }
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  }

  return (
    <div>
      <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
        {label}
      </label>

      {hasImage && (
        <div className="relative w-full h-32 bg-navy-900 border border-half border-navy-600 mb-2 overflow-hidden">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={value}
            alt={label}
            className="w-full h-full object-cover object-center"
            onError={(e) => {
              (e.target as HTMLImageElement).style.display = "none";
            }}
          />
          <div className="absolute bottom-2 right-2">
            <span className="font-body text-label-xs text-navy-300 bg-navy-900 bg-opacity-80 px-2 py-1 uppercase-track">
              Current image
            </span>
          </div>
        </div>
      )}

      <input
        type="text"
        value={value}
        onChange={(e) => onChange(settingKey, e.target.value)}
        placeholder="https://chinonso.me/uploads/images/filename.jpg"
        className={inputClass}
      />

      <div className="mt-2">
        <input
          type="file"
          accept="image/jpeg,image/png,image/webp"
          id={`upload-${settingKey}`}
          className="hidden"
          onChange={handleUpload}
        />
        <label
          htmlFor={`upload-${settingKey}`}
          className={cn(
            "inline-flex items-center gap-2 font-body text-label-xs uppercase-track px-4 py-2.5 border border-half border-navy-600 text-navy-400 hover:border-gold-600 hover:text-gold-600 cursor-pointer transition-colors duration-150",
            uploading && "opacity-50 pointer-events-none"
          )}
        >
          {uploading ? "Uploading…" : "Upload new image"}
        </label>
        <p className="font-body text-label-xs text-navy-600 mt-1 uppercase-track">
          JPG, PNG or WebP · Max 5MB
        </p>
      </div>
    </div>
  );
}

export function SettingsPanel({ settings: initial }: SettingsPanelProps) {
  const [tab, setTab] = useState<Tab>("smtp");
  const [values, setValues] = useState<Record<string, string>>(initial);
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");

  const [pwForm, setPwForm] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });
  const [pwSaving, setPwSaving] = useState(false);
  const [pwMsg, setPwMsg] = useState("");

  function set(key: string, value: string) {
    setValues((v) => ({ ...v, [key]: value }));
  }

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");

    const payload = Object.entries(values).map(([key, value]) => ({ key, value }));

    try {
      const res = await fetch("/api/settings", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Failed to save settings.");
    } finally {
      setSaving(false);
    }
  }

  async function handlePasswordChange() {
    setPwSaving(true);
    setPwMsg("");

    try {
      const res = await fetch("/api/settings/password", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(pwForm),
      });
      const data = await res.json();
      if (!res.ok) {
        const msg =
          typeof data.error === "object"
            ? Object.values(data.error).flat().join(", ")
            : data.error;
        throw new Error(msg);
      }
      setPwMsg("Password changed successfully.");
      setPwForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: unknown) {
      setPwMsg(err instanceof Error ? err.message : "Password change failed.");
    } finally {
      setPwSaving(false);
    }
  }

  const tabs: { key: Tab; label: string }[] = [
    { key: "smtp", label: "Email (SMTP)" },
    { key: "payment", label: "Payment" },
    { key: "social", label: "Social links" },
    { key: "seo", label: "SEO" },
    { key: "site", label: "Site" },
    { key: "password", label: "Password" },
  ];

  return (
    <div className="max-w-[720px] space-y-6">
      <div className="flex flex-wrap gap-2 border-b border-half border-navy-600 pb-4">
        {tabs.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => setTab(t.key)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              tab === t.key
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      {tab === "smtp" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Configure your Webuzo SMTP settings for outgoing email (order confirmations,
            download links, contact notifications).
          </p>
          {[
            { key: "smtpHost", label: "SMTP host", placeholder: "mail.chinonso.me", type: "text" },
            { key: "smtpPort", label: "SMTP port", placeholder: "587", type: "text" },
            { key: "smtpUser", label: "SMTP username", placeholder: "noreply@chinonso.me", type: "email" },
            {
              key: "smtpPassword",
              label: "SMTP password",
              placeholder: "Leave blank to keep current",
              type: "password",
            },
            { key: "emailFrom", label: "From name", placeholder: "Chinonso Daniel", type: "text" },
            { key: "emailReplyTo", label: "Reply-to address", placeholder: "hello@chinonso.me", type: "email" },
            { key: "orderEmailSubject", label: "Order email subject prefix", placeholder: "Your download:", type: "text" },
            {
              key: "contactNotifyEmail",
              label: "Contact form notification email",
              placeholder: "Defaults to SMTP username if empty",
              type: "email",
            },
          ].map((field) => (
            <FieldInput key={field.key} field={field} values={values} set={set} />
          ))}
        </div>
      )}

      {tab === "payment" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Paystack API keys and bank transfer details. Changes take effect immediately.
          </p>
          {[
            { key: "paystackPublicKey", label: "Paystack public key", placeholder: "pk_live_…", type: "text" },
            {
              key: "paystackSecretKey",
              label: "Paystack secret key",
              placeholder: "Leave blank to keep current",
              type: "password",
            },
            { key: "bankName", label: "Bank name", placeholder: "e.g. Zenith Bank", type: "text" },
            { key: "bankAccountName", label: "Account name", placeholder: "Okafor Chinonso Daniel", type: "text" },
            { key: "bankAccountNumber", label: "Account number", placeholder: "0123456789", type: "text" },
            { key: "downloadTokenExpiry", label: "Download link expiry (hours)", placeholder: "48", type: "text" },
            { key: "downloadMaxAttempts", label: "Max downloads per token", placeholder: "3", type: "text" },
          ].map((field) => (
            <FieldInput key={field.key} field={field} values={values} set={set} />
          ))}
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Bank transfer instructions
            </label>
            <textarea
              value={values.bankTransferInstructions ?? ""}
              onChange={(e) => set("bankTransferInstructions", e.target.value)}
              rows={4}
              placeholder="Instructions shown on the bank transfer pending screen"
              className={cn(inputClass, "resize-none")}
            />
          </div>
        </div>
      )}

      {tab === "social" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Social media links. Leave blank to hide from the connect page.
          </p>
          {[
            { key: "twitterUrl", label: "Twitter / X URL", placeholder: "https://twitter.com/yourhandle" },
            { key: "instagramUrl", label: "Instagram URL", placeholder: "https://instagram.com/yourhandle" },
            { key: "linkedinUrl", label: "LinkedIn URL", placeholder: "https://linkedin.com/in/yourprofile" },
            { key: "facebookUrl", label: "Facebook URL", placeholder: "https://facebook.com/yourpage" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
                {field.label}
              </label>
              <input
                type="url"
                value={values[field.key] ?? ""}
                onChange={(e) => set(field.key, e.target.value)}
                placeholder={field.placeholder}
                className={inputClass}
              />
            </div>
          ))}
        </div>
      )}

      {tab === "seo" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Default SEO metadata. Used as fallback when page-specific meta is not set.
          </p>
          {[
            { key: "siteTitle", label: "Site title", placeholder: "Chinonso Daniel", type: "text" },
            { key: "siteTagline", label: "Tagline", placeholder: "Faith. Industry. Legacy.", type: "text" },
            {
              key: "siteDescription",
              label: "Meta description",
              placeholder: "Gospel music executive, founder of SonsHub Media…",
              type: "text",
            },
            { key: "contactEmail", label: "Contact email", placeholder: "hello@chinonso.me", type: "email" },
            { key: "googleAnalyticsId", label: "Google Analytics ID (GA4)", placeholder: "G-XXXXXXXXXX", type: "text" },
          ].map((field) => (
            <FieldInput key={field.key} field={field} values={values} set={set} />
          ))}
          <ImageSettingField
            label="Social share image (OG image)"
            settingKey="ogImageUrl"
            value={values.ogImageUrl ?? ""}
            onChange={set}
          />
        </div>
      )}

      {tab === "site" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            General site controls, image paths, and footer content.
          </p>
          <div>
            <label className="flex items-center gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={values.maintenanceMode === "true"}
                onChange={(e) => set("maintenanceMode", e.target.checked ? "true" : "false")}
                className="sr-only"
              />
              <span
                className={cn(
                  "relative w-10 h-5 rounded-full transition-colors duration-200",
                  values.maintenanceMode === "true" ? "bg-gold-600" : "bg-navy-600"
                )}
              >
                <span
                  className={cn(
                    "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200",
                    values.maintenanceMode === "true" ? "translate-x-5" : "translate-x-0"
                  )}
                />
              </span>
              <span className="font-body text-body-sm text-cream-600">Maintenance mode</span>
            </label>
            <p className="font-body text-label-xs text-navy-500 mt-2">
              When enabled, only signed-in admins can view the public site.
            </p>
          </div>
          <ImageSettingField
            label="Welcome screen image"
            settingKey="welcomeImageSrc"
            value={values.welcomeImageSrc ?? ""}
            onChange={set}
          />
          <ImageSettingField
            label="Hero panel image"
            settingKey="heroImageSrc"
            value={values.heroImageSrc ?? ""}
            onChange={set}
          />
          <ImageSettingField
            label="About page image"
            settingKey="aboutImageSrc"
            value={values.aboutImageSrc ?? ""}
            onChange={set}
          />
          {[
            { key: "footerTagline", label: "Footer tagline", placeholder: "Gospel music executive…" },
            { key: "copyrightName", label: "Copyright name", placeholder: "Okafor Chinonso Daniel" },
          ].map((field) => (
            <FieldInput key={field.key} field={field} values={values} set={set} />
          ))}
        </div>
      )}

      {tab === "password" && (
        <div className="space-y-5">
          <p className="font-body text-body-sm text-navy-400 leading-relaxed">
            Change your admin password. Use a strong password of at least 8 characters.
          </p>
          {[
            { key: "currentPassword", label: "Current password" },
            { key: "newPassword", label: "New password" },
            { key: "confirmPassword", label: "Confirm password" },
          ].map((field) => (
            <div key={field.key}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
                {field.label}
              </label>
              <input
                type="password"
                value={pwForm[field.key as keyof typeof pwForm]}
                onChange={(e) => setPwForm((f) => ({ ...f, [field.key]: e.target.value }))}
                placeholder="••••••••"
                className={inputClass}
                autoComplete="new-password"
              />
            </div>
          ))}
          {pwMsg && (
            <p
              className={cn(
                "font-body text-body-sm",
                pwMsg.includes("success") ? "text-green-400" : "text-red-400"
              )}
            >
              {pwMsg}
            </p>
          )}
          <Button variant="primary" size="md" loading={pwSaving} onClick={handlePasswordChange}>
            Change password
          </Button>
        </div>
      )}

      {tab !== "password" && (
        <div className="flex items-center gap-4 pt-4 border-t border-half border-navy-600">
          <Button variant="primary" size="md" loading={saving} onClick={handleSave}>
            Save settings
          </Button>
          {saved && <p className="font-body text-body-sm text-green-400">Saved.</p>}
          {error && <p className="font-body text-body-sm text-red-400">{error}</p>}
        </div>
      )}
    </div>
  );
}
