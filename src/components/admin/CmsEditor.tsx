"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface CmsField {
  page: string;
  section: string;
  key: string;
  label: string;
  type: "text" | "textarea";
  currentValue: string;
}

interface CmsEditorProps {
  fields: CmsField[];
}

function groupByPage(fields: CmsField[]) {
  const groups: Record<string, CmsField[]> = {};
  fields.forEach((f) => {
    if (!groups[f.page]) groups[f.page] = [];
    groups[f.page].push(f);
  });
  return groups;
}

export function CmsEditor({ fields }: CmsEditorProps) {
  const [values, setValues] = useState<Record<string, string>>(
    Object.fromEntries(
      fields.map((f) => [`${f.page}::${f.section}::${f.key}`, f.currentValue])
    )
  );
  const [saving, setSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState("");
  const [activePage, setActivePage] = useState("home");

  const groups = groupByPage(fields);
  const pages = Object.keys(groups);

  const inputClass =
    "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

  async function handleSave() {
    setSaving(true);
    setSaved(false);
    setError("");

    const payload = fields.map((f) => ({
      page: f.page,
      section: f.section,
      key: f.key,
      value: values[`${f.page}::${f.section}::${f.key}`] ?? "",
    }));

    try {
      const res = await fetch("/api/cms", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Save failed");
      setSaved(true);
      setTimeout(() => setSaved(false), 3000);
    } catch {
      setError("Failed to save. Please try again.");
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-[860px] space-y-6">
      <div className="flex gap-2 border-b border-half border-navy-600 pb-4">
        {pages.map((page) => (
          <button
            key={page}
            type="button"
            onClick={() => setActivePage(page)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              activePage === page
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {page.charAt(0).toUpperCase() + page.slice(1)}
          </button>
        ))}
      </div>

      <div className="space-y-6">
        {(groups[activePage] ?? []).map((field) => {
          const fieldKey = `${field.page}::${field.section}::${field.key}`;
          return (
            <div key={fieldKey}>
              <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-1">
                {field.label}
              </label>
              <p className="font-body text-label-xs text-navy-600 uppercase-track mb-2">
                {field.page} / {field.section} / {field.key}
              </p>
              {field.type === "textarea" ? (
                <textarea
                  rows={4}
                  value={values[fieldKey] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [fieldKey]: e.target.value }))
                  }
                  className={cn(inputClass, "resize-y leading-relaxed")}
                />
              ) : (
                <input
                  type="text"
                  value={values[fieldKey] ?? ""}
                  onChange={(e) =>
                    setValues((v) => ({ ...v, [fieldKey]: e.target.value }))
                  }
                  className={inputClass}
                />
              )}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-4 pt-4">
        <Button
          variant="primary"
          size="md"
          loading={saving}
          onClick={handleSave}
        >
          Save changes
        </Button>
        {saved && (
          <p className="font-body text-body-sm text-green-400">Saved.</p>
        )}
        {error && (
          <p className="font-body text-body-sm text-red-400">{error}</p>
        )}
      </div>
    </div>
  );
}
