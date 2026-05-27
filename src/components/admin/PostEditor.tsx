"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useEditor, EditorContent } from "@tiptap/react";
import StarterKit from "@tiptap/starter-kit";
import { Link as TiptapLink } from "@tiptap/extension-link";
import Image from "@tiptap/extension-image";
import { Button } from "@/components/ui/Button";
import { cn } from "@/lib/utils";

interface PostData {
  id?: string;
  title: string;
  slug?: string;
  excerpt: string;
  content: string;
  category: string;
  published: boolean;
  featured: boolean;
  coverImage: string;
  publishedAt: string;
}

interface PostEditorProps {
  mode: "new" | "edit";
  post?: PostData;
}

const CATEGORIES = [
  { value: "FAITH", label: "Faith" },
  { value: "MUSIC_INDUSTRY", label: "Music Industry" },
  { value: "TECHNOLOGY", label: "Technology" },
  { value: "LIFE", label: "Life" },
  { value: "ENTREPRENEURSHIP", label: "Entrepreneurship" },
];

const inputClass =
  "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

function parseEditorContent(content: string) {
  if (!content) return "";
  try {
    return JSON.parse(content);
  } catch {
    return content;
  }
}

export function PostEditor({ mode, post }: PostEditorProps) {
  const router = useRouter();
  const [title, setTitle] = useState(post?.title ?? "");
  const [excerpt, setExcerpt] = useState(post?.excerpt ?? "");
  const [category, setCategory] = useState(post?.category ?? "FAITH");
  const [published, setPublished] = useState(post?.published ?? false);
  const [featured, setFeatured] = useState(post?.featured ?? false);
  const [coverImage, setCoverImage] = useState(post?.coverImage ?? "");
  const [publishedAt, setPublishedAt] = useState(post?.publishedAt ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [lastSaved, setLastSaved] = useState<Date | null>(null);
  const [isDirty, setIsDirty] = useState(false);

  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      TiptapLink.configure({ openOnClick: false }),
      Image,
    ],
    content: parseEditorContent(post?.content ?? ""),
    onUpdate: () => setIsDirty(true),
    editorProps: {
      attributes: {
        class: "post-content min-h-[400px] focus:outline-none px-0",
      },
    },
  });

  useEffect(() => {
    if (!isDirty) return;

    const handler = (e: BeforeUnloadEvent) => {
      e.preventDefault();
      e.returnValue = "";
    };

    window.addEventListener("beforeunload", handler);
    return () => window.removeEventListener("beforeunload", handler);
  }, [isDirty]);

  async function handleSave(publishOverride?: boolean) {
    if (!title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError("");

    const content = JSON.stringify(editor?.getJSON() ?? {});
    const isPublished =
      publishOverride !== undefined ? publishOverride : published;

    try {
      if (mode === "new") {
        const res = await fetch("/api/writing", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            excerpt,
            content,
            category,
            published: isPublished,
            featured,
            coverImage,
            publishedAt,
          }),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create post");
        setIsDirty(false);
        router.push(`/admin/writing/${data.slug}`);
        router.refresh();
      } else {
        const res = await fetch(`/api/writing/${post!.slug}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            title,
            excerpt,
            content,
            category,
            published: isPublished,
            featured,
            coverImage,
            publishedAt,
          }),
        });
        if (!res.ok) throw new Error("Failed to update post");
        setLastSaved(new Date());
        setIsDirty(false);
        if (publishOverride !== undefined) setPublished(isPublished);
        router.refresh();
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Save failed";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <div className="max-w-screen-lg">
      <div className="flex items-center justify-between mb-6 pb-6 border-b border-half border-navy-600">
        <div className="flex items-center gap-3">
          <button
            type="button"
            onClick={() => router.push("/admin/writing")}
            className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors flex items-center gap-2"
          >
            ← Back
          </button>
          {lastSaved && (
            <span className="font-body text-label-xs text-navy-600 uppercase-track">
              Saved {lastSaved.toLocaleTimeString()}
            </span>
          )}
        </div>
        <div className="flex items-center gap-3">
          {error && (
            <p className="font-body text-body-sm text-red-400">{error}</p>
          )}
          <Button
            variant="outline"
            size="sm"
            loading={saving}
            onClick={() => handleSave(false)}
          >
            Save draft
          </Button>
          <Button
            variant="primary"
            size="sm"
            loading={saving}
            onClick={() => handleSave(true)}
          >
            {published ? "Update" : "Publish"}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_280px] gap-8">
        <div className="space-y-5">
          <input
            type="text"
            value={title}
            onChange={(e) => { setTitle(e.target.value); setIsDirty(true); }}
            placeholder="Post title"
            className="w-full bg-transparent border-none text-cream-600 font-display font-light focus:outline-none placeholder:text-navy-600"
            style={{ fontSize: "clamp(24px, 3vw, 36px)" }}
          />

          <textarea
            rows={2}
            value={excerpt}
            onChange={(e) => { setExcerpt(e.target.value); setIsDirty(true); }}
            placeholder="Brief excerpt (shown on index and SEO)"
            className={cn(inputClass, "resize-none")}
          />

          {editor && (
            <div className="flex flex-wrap gap-1 border border-half border-navy-600 p-2 bg-navy-900">
              {[
                {
                  label: "B",
                  action: () => editor.chain().focus().toggleBold().run(),
                  active: editor.isActive("bold"),
                },
                {
                  label: "I",
                  action: () => editor.chain().focus().toggleItalic().run(),
                  active: editor.isActive("italic"),
                },
                {
                  label: "H2",
                  action: () =>
                    editor.chain().focus().toggleHeading({ level: 2 }).run(),
                  active: editor.isActive("heading", { level: 2 }),
                },
                {
                  label: "H3",
                  action: () =>
                    editor.chain().focus().toggleHeading({ level: 3 }).run(),
                  active: editor.isActive("heading", { level: 3 }),
                },
                {
                  label: "UL",
                  action: () =>
                    editor.chain().focus().toggleBulletList().run(),
                  active: editor.isActive("bulletList"),
                },
                {
                  label: "OL",
                  action: () =>
                    editor.chain().focus().toggleOrderedList().run(),
                  active: editor.isActive("orderedList"),
                },
                {
                  label: "\"",
                  action: () =>
                    editor.chain().focus().toggleBlockquote().run(),
                  active: editor.isActive("blockquote"),
                },
                {
                  label: "—",
                  action: () =>
                    editor.chain().focus().setHorizontalRule().run(),
                  active: false,
                },
              ].map((btn) => (
                <button
                  key={btn.label}
                  type="button"
                  onClick={btn.action}
                  className={cn(
                    "px-3 py-1.5 font-body text-body-sm transition-colors duration-150",
                    btn.active
                      ? "bg-gold-600 text-navy-700"
                      : "text-navy-400 hover:text-cream-600 hover:bg-navy-800"
                  )}
                >
                  {btn.label}
                </button>
              ))}
            </div>
          )}

          <div className="bg-navy-900 border border-half border-navy-600 p-6 min-h-[500px]">
            <EditorContent editor={editor} />
          </div>
        </div>

        <div className="space-y-5">
          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Category
            </label>
            <select
              value={category}
              onChange={(e) => { setCategory(e.target.value); setIsDirty(true); }}
              className={cn(inputClass, "cursor-pointer")}
            >
              {CATEGORIES.map((c) => (
                <option key={c.value} value={c.value}>
                  {c.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Published date
            </label>
            <input
              type="date"
              value={publishedAt}
              onChange={(e) => { setPublishedAt(e.target.value); setIsDirty(true); }}
              className={inputClass}
            />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Cover image URL
            </label>
            <input
              type="text"
              value={coverImage}
              onChange={(e) => { setCoverImage(e.target.value); setIsDirty(true); }}
              placeholder="/uploads/images/filename.jpg"
              className={inputClass}
            />
          </div>

          <div className="space-y-3 pt-2">
            {[
              { label: "Published", value: published, setter: setPublished },
              { label: "Featured post", value: featured, setter: setFeatured },
            ].map((toggle) => (
              <label
                key={toggle.label}
                className="flex items-center justify-between cursor-pointer"
              >
                <span className="font-body text-body-sm text-navy-300">
                  {toggle.label}
                </span>
                <button
                  type="button"
                  role="switch"
                  aria-checked={toggle.value}
                  onClick={() => { toggle.setter(!toggle.value); setIsDirty(true); }}
                  className={cn(
                    "relative w-10 h-5 rounded-full transition-colors duration-200",
                    toggle.value ? "bg-gold-600" : "bg-navy-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200",
                      toggle.value ? "translate-x-5" : "translate-x-0"
                    )}
                  />
                </button>
              </label>
            ))}
          </div>

          {mode === "edit" && post?.slug && (
            <a
              href={`/writing/${post.slug}`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors flex items-center gap-2"
            >
              View on site ↗
            </a>
          )}
        </div>
      </div>
    </div>
  );
}
