"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD, cn } from "@/lib/utils";

interface Book {
  id: string;
  title: string;
  slug: string;
  description: string;
  excerpt: string | null;
  coverImage: string | null;
  fileUrl: string;
  priceNgn: number;
  priceUsd: number;
  published: boolean;
  featured: boolean;
  totalSales: number;
  _count: { orders: number };
}

type ViewMode = "list" | "new" | "edit";

const inputClass =
  "w-full bg-navy-950 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500";

export function BooksManager({ books: initialBooks }: { books: Book[] }) {
  const [books, setBooks] = useState(initialBooks);
  const [view, setView] = useState<ViewMode>("list");
  const [editing, setEditing] = useState<Book | null>(null);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState<"cover" | "pdf" | null>(null);

  const emptyForm = {
    title: "",
    description: "",
    excerpt: "",
    coverImage: "",
    fileUrl: "",
    priceNgn: "",
    priceUsd: "",
    published: false,
    featured: false,
  };
  const [form, setForm] = useState(emptyForm);

  function openNew() {
    setForm(emptyForm);
    setEditing(null);
    setView("new");
    setError("");
  }

  function openEdit(book: Book) {
    setForm({
      title: book.title,
      description: book.description,
      excerpt: book.excerpt ?? "",
      coverImage: book.coverImage ?? "",
      fileUrl: book.fileUrl,
      priceNgn: String(book.priceNgn),
      priceUsd: String(book.priceUsd),
      published: book.published,
      featured: book.featured,
    });
    setEditing(book);
    setView("edit");
    setError("");
  }

  async function uploadFile(file: File, type: "cover" | "pdf") {
    setUploading(type);
    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", type === "pdf" ? "BOOK_FILE" : "IMAGE");

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(null);

    if (!res.ok) {
      setError(data.error || "Upload failed");
      return;
    }

    if (type === "cover") setForm((f) => ({ ...f, coverImage: data.url }));
    if (type === "pdf") setForm((f) => ({ ...f, fileUrl: data.relPath }));
  }

  async function handleSave() {
    setError("");
    setSaving(true);

    const payload = {
      title: form.title,
      description: form.description,
      excerpt: form.excerpt || undefined,
      coverImage: form.coverImage || undefined,
      fileUrl: form.fileUrl,
      priceNgn: parseFloat(form.priceNgn),
      priceUsd: parseFloat(form.priceUsd),
      published: form.published,
      featured: form.featured,
    };

    try {
      if (view === "new") {
        const res = await fetch("/api/books", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to create book");
        setBooks((prev) => [
          { ...data, _count: { orders: 0 } },
          ...prev,
        ]);
        setView("list");
      } else if (editing) {
        const res = await fetch(`/api/books/${editing.id}`, {
          method: "PATCH",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify(payload),
        });
        const data = await res.json();
        if (!res.ok) throw new Error(data.error || "Failed to update book");
        setBooks((prev) =>
          prev.map((b) =>
            b.id === editing.id ? { ...b, ...data, _count: b._count } : b
          )
        );
        setView("list");
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Save failed";
      setError(message);
    } finally {
      setSaving(false);
    }
  }

  async function togglePublish(book: Book) {
    if (book.published) {
      const confirmed = confirm(
        `Unpublish "${book.title}"?\n\nThis will hide the book from the public site and its purchase page will return 404.\n\nPending bank transfer orders will still be visible in your Orders panel.\n\nContinue?`
      );
      if (!confirmed) return;
    }

    const res = await fetch(`/api/books/${book.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ published: !book.published }),
    });
    if (res.ok) {
      setBooks((prev) =>
        prev.map((b) =>
          b.id === book.id ? { ...b, published: !book.published } : b
        )
      );
    }
  }

  async function deleteBook(book: Book) {
    if (!confirm(`Delete "${book.title}"? This cannot be undone.`)) return;
    const res = await fetch(`/api/books/${book.id}`, { method: "DELETE" });
    const data = await res.json();
    if (!res.ok) {
      alert(data.error);
      return;
    }
    setBooks((prev) => prev.filter((b) => b.id !== book.id));
  }

  if (view === "new" || view === "edit") {
    return (
      <div className="max-w-[760px] space-y-6">
        <div className="flex items-center justify-between pb-5 border-b border-half border-navy-600">
          <h2 className="font-body text-body-lg font-medium text-cream-600">
            {view === "new" ? "Add new book" : `Edit: ${editing?.title}`}
          </h2>
          <Button variant="outline" size="sm" onClick={() => setView("list")}>
            Cancel
          </Button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Title
            </label>
            <input
              type="text"
              value={form.title}
              onChange={(e) =>
                setForm((f) => ({ ...f, title: e.target.value }))
              }
              placeholder="Book title"
              className={inputClass}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Description
            </label>
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) =>
                setForm((f) => ({ ...f, description: e.target.value }))
              }
              placeholder="Full description"
              className={cn(inputClass, "resize-none")}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Excerpt{" "}
              <span className="text-navy-600">(optional)</span>
            </label>
            <textarea
              rows={2}
              value={form.excerpt}
              onChange={(e) =>
                setForm((f) => ({ ...f, excerpt: e.target.value }))
              }
              placeholder="Short excerpt for listings"
              className={cn(inputClass, "resize-none")}
            />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Price (NGN)
            </label>
            <input
              type="number"
              value={form.priceNgn}
              onChange={(e) =>
                setForm((f) => ({ ...f, priceNgn: e.target.value }))
              }
              placeholder="5000"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Price (USD)
            </label>
            <input
              type="number"
              value={form.priceUsd}
              onChange={(e) =>
                setForm((f) => ({ ...f, priceUsd: e.target.value }))
              }
              placeholder="4"
              className={inputClass}
            />
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              Cover image
            </label>
            <div className="space-y-2">
              <input
                type="file"
                accept="image/*"
                onChange={(e) =>
                  e.target.files?.[0] && uploadFile(e.target.files[0], "cover")
                }
                className="hidden"
                id="cover-upload"
              />
              <label
                htmlFor="cover-upload"
                className={cn(
                  "block font-body text-label-xs uppercase-track px-4 py-3 border border-half border-navy-600 text-navy-400 hover:border-navy-400 cursor-pointer text-center transition-colors",
                  uploading === "cover" && "opacity-50"
                )}
              >
                {uploading === "cover" ? "Uploading…" : "Upload cover image"}
              </label>
              {form.coverImage && (
                <p className="font-body text-label-xs text-green-400 uppercase-track truncate">
                  ✓ {form.coverImage.split("/").pop()}
                </p>
              )}
            </div>
          </div>

          <div>
            <label className="block font-body text-label-xs text-navy-400 uppercase-track mb-2">
              PDF file <span className="text-red-500">*</span>
            </label>
            <div className="space-y-2">
              <input
                type="file"
                accept=".pdf"
                onChange={(e) =>
                  e.target.files?.[0] && uploadFile(e.target.files[0], "pdf")
                }
                className="hidden"
                id="pdf-upload"
              />
              <label
                htmlFor="pdf-upload"
                className={cn(
                  "block font-body text-label-xs uppercase-track px-4 py-3 border border-half border-navy-600 text-navy-400 hover:border-navy-400 cursor-pointer text-center transition-colors",
                  uploading === "pdf" && "opacity-50"
                )}
              >
                {uploading === "pdf" ? "Uploading…" : "Upload PDF"}
              </label>
              {form.fileUrl && (
                <p className="font-body text-label-xs text-green-400 uppercase-track truncate">
                  ✓ {form.fileUrl.split("/").pop()}
                </p>
              )}
            </div>
          </div>

          <div className="md:col-span-2 flex items-center gap-8">
            {(
              [
                { label: "Published", key: "published" as const },
                { label: "Featured", key: "featured" as const },
              ] as const
            ).map((toggle) => (
              <label
                key={toggle.key}
                className="flex items-center gap-3 cursor-pointer"
              >
                <button
                  type="button"
                  role="switch"
                  aria-checked={form[toggle.key]}
                  onClick={() =>
                    setForm((f) => ({ ...f, [toggle.key]: !f[toggle.key] }))
                  }
                  className={cn(
                    "relative w-10 h-5 rounded-full transition-colors duration-200",
                    form[toggle.key] ? "bg-gold-600" : "bg-navy-600"
                  )}
                >
                  <span
                    className={cn(
                      "absolute top-0.5 left-0.5 w-4 h-4 rounded-full bg-white transition-transform duration-200",
                      form[toggle.key] ? "translate-x-5" : "translate-x-0"
                    )}
                  />
                </button>
                <span className="font-body text-body-sm text-navy-300">
                  {toggle.label}
                </span>
              </label>
            ))}
          </div>
        </div>

        {error && (
          <p className="font-body text-body-sm text-red-400">{error}</p>
        )}

        <div className="pt-2">
          <Button
            variant="primary"
            size="md"
            loading={saving}
            onClick={handleSave}
          >
            {view === "new" ? "Add book" : "Save changes"}
          </Button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-screen-lg space-y-6">
      <div className="flex items-center justify-between">
        <p className="font-body text-label-xs text-navy-500 uppercase-track">
          {books.length} {books.length === 1 ? "book" : "books"}
        </p>
        <Button variant="primary" size="sm" onClick={openNew}>
          Add book
        </Button>
      </div>

      {books.length === 0 ? (
        <div className="bg-navy-900 border border-half border-navy-600 py-16 text-center">
          <p className="font-body text-body-sm text-navy-500 mb-4">
            No books yet.
          </p>
          <Button variant="outline" size="sm" onClick={openNew}>
            Add your first book
          </Button>
        </div>
      ) : (
        <div className="bg-navy-900 border border-half border-navy-600 divide-y divide-navy-600">
          <div className="grid grid-cols-[60px_1fr_120px_120px_80px_140px] gap-4 px-6 py-3">
            {["Cover", "Title", "NGN", "USD", "Sales", "Actions"].map((h) => (
              <span
                key={h}
                className="font-body text-label-xs text-navy-500 uppercase-track"
              >
                {h}
              </span>
            ))}
          </div>
          {books.map((book) => (
            <div
              key={book.id}
              className="grid grid-cols-[60px_1fr_120px_120px_80px_140px] gap-4 px-6 py-4 items-center hover:bg-navy-800 transition-colors duration-150"
            >
              <div className="w-12 h-16 bg-navy-800 border border-half border-navy-600 relative overflow-hidden">
                {book.coverImage && (
                  <Image
                    src={book.coverImage}
                    alt={book.title}
                    fill
                    className="object-cover"
                    sizes="48px"
                    unoptimized
                  />
                )}
              </div>

              <div>
                <p className="font-body text-body-sm text-cream-600 truncate">
                  {book.title}
                </p>
                <div className="flex items-center gap-2 mt-0.5">
                  <span
                    className={cn(
                      "font-body text-label-xs uppercase-track",
                      book.published ? "text-green-400" : "text-navy-500"
                    )}
                  >
                    {book.published ? "Live" : "Draft"}
                  </span>
                  {book.featured && (
                    <span className="font-body text-label-xs text-gold-600 uppercase-track">
                      · Featured
                    </span>
                  )}
                </div>
              </div>

              <span className="font-body text-body-sm text-cream-600">
                {formatPriceNGN(book.priceNgn)}
              </span>
              <span className="font-body text-body-sm text-cream-600">
                {formatPriceUSD(book.priceUsd)}
              </span>
              <span className="font-body text-body-sm text-navy-400">
                {book._count.orders}
              </span>

              <div className="flex items-center gap-2 flex-wrap">
                <button
                  onClick={() => openEdit(book)}
                  className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors"
                >
                  Edit
                </button>
                <span className="text-navy-600">·</span>
                <button
                  onClick={() => togglePublish(book)}
                  className="font-body text-label-xs text-navy-400 uppercase-track hover:text-cream-600 transition-colors"
                >
                  {book.published ? "Unpublish" : "Publish"}
                </button>
                <span className="text-navy-600">·</span>
                <button
                  onClick={() => deleteBook(book)}
                  className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors"
                >
                  Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
