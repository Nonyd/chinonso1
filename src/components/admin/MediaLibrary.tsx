"use client";

import { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/Button";
import { formatDate, cn } from "@/lib/utils";

interface MediaFile {
  id: string;
  filename: string;
  originalName: string;
  mimeType: string;
  size: number;
  url: string;
  type: string;
  createdAt: Date;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(1)} MB`;
}

type Filter = "all" | "IMAGE" | "DOCUMENT" | "BOOK_FILE";

export function MediaLibrary({ files: initialFiles }: { files: MediaFile[] }) {
  const [files, setFiles] = useState(initialFiles);
  const [filter, setFilter] = useState<Filter>("all");
  const [copying, setCopying] = useState<string | null>(null);
  const [deleting, setDeleting] = useState<string | null>(null);
  const [uploading, setUploading] = useState(false);

  const filtered = filter === "all" ? files : files.filter((f) => f.type === filter);

  async function copyUrl(url: string, id: string) {
    await navigator.clipboard.writeText(url);
    setCopying(id);
    setTimeout(() => setCopying(null), 2000);
  }

  async function deleteFile(id: string) {
    if (!confirm("Delete this file? It will be removed from the server.")) return;
    setDeleting(id);
    const res = await fetch(`/api/media/${id}`, { method: "DELETE" });
    if (res.ok) {
      setFiles((prev) => prev.filter((f) => f.id !== id));
    }
    setDeleting(null);
  }

  async function handleUpload(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);

    const fd = new FormData();
    fd.append("file", file);
    fd.append("type", file.type === "application/pdf" ? "DOCUMENT" : "IMAGE");

    const res = await fetch("/api/upload", { method: "POST", body: fd });
    setUploading(false);

    if (res.ok) {
      window.location.reload();
    }
  }

  return (
    <div className="max-w-screen-xl space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex gap-2">
          {(["all", "IMAGE", "DOCUMENT", "BOOK_FILE"] as Filter[]).map((f) => (
            <button
              key={f}
              type="button"
              onClick={() => setFilter(f)}
              className={cn(
                "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
                filter === f
                  ? "border-gold-600 text-gold-600 bg-navy-800"
                  : "border-navy-600 text-navy-400 hover:text-cream-600"
              )}
            >
              {f === "all"
                ? `All (${files.length})`
                : f === "BOOK_FILE"
                  ? "Book files"
                  : f.charAt(0) + f.slice(1).toLowerCase() + "s"}
            </button>
          ))}
        </div>

        <div>
          <input
            type="file"
            id="media-upload"
            className="hidden"
            accept="image/*,.pdf"
            onChange={handleUpload}
          />
          <label htmlFor="media-upload">
            <Button variant="primary" size="sm" loading={uploading} asChild>
              <span className="cursor-pointer">{uploading ? "Uploading…" : "Upload file"}</span>
            </Button>
          </label>
        </div>
      </div>

      {filtered.length === 0 ? (
        <div className="bg-navy-900 border border-half border-navy-600 py-16 text-center">
          <p className="font-body text-body-sm text-navy-500">No files here.</p>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-4 lg:grid-cols-6 gap-2">
          {filtered.map((file) => {
            const isImage = file.type === "IMAGE";
            return (
              <div
                key={file.id}
                className="group bg-navy-900 border border-half border-navy-600 hover:border-navy-400 transition-colors duration-150 overflow-hidden"
              >
                <div className="aspect-square bg-navy-800 relative overflow-hidden">
                  {isImage ? (
                    <Image
                      src={file.url}
                      alt={file.originalName}
                      fill
                      className="object-cover object-center"
                      sizes="200px"
                      unoptimized
                    />
                  ) : (
                    <div className="flex items-center justify-center h-full">
                      <span className="font-body text-label-xs text-navy-500 uppercase-track">
                        PDF
                      </span>
                    </div>
                  )}
                </div>

                <div className="p-3 space-y-2">
                  <p
                    className="font-body text-label-xs text-navy-400 truncate"
                    title={file.originalName}
                  >
                    {file.originalName}
                  </p>
                  <p className="font-body text-label-xs text-navy-600 uppercase-track">
                    {formatBytes(file.size)} · {formatDate(file.createdAt, "MMM d")}
                  </p>

                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => copyUrl(file.url, file.id)}
                      className="font-body text-label-xs text-navy-400 uppercase-track hover:text-gold-600 transition-colors"
                    >
                      {copying === file.id ? "Copied!" : "Copy URL"}
                    </button>
                    <span className="text-navy-600">·</span>
                    <button
                      type="button"
                      onClick={() => deleteFile(file.id)}
                      disabled={deleting === file.id}
                      className="font-body text-label-xs text-red-600 uppercase-track hover:text-red-400 transition-colors disabled:opacity-50"
                    >
                      Delete
                    </button>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
