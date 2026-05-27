"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate, cn } from "@/lib/utils";

const INQUIRY_LABELS: Record<string, string> = {
  GENERAL: "General",
  SPEAKING: "Speaking",
  CONSULTING: "Consulting",
  PRESS: "Press",
  COLLABORATION: "Collaboration",
  OTHER: "Other",
};

interface Message {
  id: string;
  name: string;
  email: string;
  subject: string | null;
  inquiryType: string;
  body: string;
  read: boolean;
  createdAt: Date;
}

type FilterType = "all" | "unread" | string;

export function MessagesManager({
  messages: initialMessages,
}: {
  messages: Message[];
}) {
  const [messages, setMessages] = useState(initialMessages);
  const [selected, setSelected] = useState<Message | null>(null);
  const [filter, setFilter] = useState<FilterType>("all");
  const [deleting, setDeleting] = useState<string | null>(null);

  const filtered = messages.filter((m) => {
    if (filter === "unread") return !m.read;
    if (filter !== "all") return m.inquiryType === filter;
    return true;
  });

  const unreadCount = messages.filter((m) => !m.read).length;

  async function markRead(id: string, read: boolean) {
    await fetch(`/api/messages/${id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ read }),
    });
    setMessages((prev) => prev.map((m) => (m.id === id ? { ...m, read } : m)));
    if (selected?.id === id)
      setSelected((s) => (s ? { ...s, read } : s));
  }

  async function handleSelect(message: Message) {
    setSelected(message);
    if (!message.read) await markRead(message.id, true);
  }

  async function deleteMessage(id: string) {
    if (!confirm("Delete this message? This cannot be undone.")) return;
    setDeleting(id);
    await fetch(`/api/messages/${id}`, { method: "DELETE" });
    setMessages((prev) => prev.filter((m) => m.id !== id));
    if (selected?.id === id) setSelected(null);
    setDeleting(null);
  }

  return (
    <div className="max-w-screen-xl space-y-6">
      <div className="flex flex-wrap gap-2">
        <button
          onClick={() => setFilter("all")}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
            filter === "all"
              ? "border-gold-600 text-gold-600 bg-navy-800"
              : "border-navy-600 text-navy-400 hover:text-cream-600"
          )}
        >
          All <span className="ml-1 text-navy-600">{messages.length}</span>
        </button>
        <button
          onClick={() => setFilter("unread")}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
            filter === "unread"
              ? "border-gold-600 text-gold-600 bg-navy-800"
              : "border-navy-600 text-navy-400 hover:text-cream-600"
          )}
        >
          Unread
          {unreadCount > 0 && (
            <span className="ml-2 bg-gold-600 text-navy-700 text-[9px] font-medium px-1.5 py-0.5 rounded-full">
              {unreadCount}
            </span>
          )}
        </button>
        {Object.keys(INQUIRY_LABELS).map((type) => (
          <button
            key={type}
            onClick={() => setFilter(type)}
            className={cn(
              "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
              filter === type
                ? "border-gold-600 text-gold-600 bg-navy-800"
                : "border-navy-600 text-navy-400 hover:text-cream-600"
            )}
          >
            {INQUIRY_LABELS[type]}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[320px_1fr] gap-0.5 min-h-[500px]">
        <div
          className="bg-navy-900 border border-half border-navy-600 divide-y divide-navy-600 overflow-y-auto"
          style={{ maxHeight: "70vh" }}
        >
          {filtered.length === 0 ? (
            <div className="py-16 text-center px-6">
              <p className="font-body text-body-sm text-navy-500">
                No messages here.
              </p>
            </div>
          ) : (
            filtered.map((msg) => (
              <button
                key={msg.id}
                onClick={() => handleSelect(msg)}
                className={cn(
                  "w-full text-left px-5 py-4 hover:bg-navy-800 transition-colors duration-150",
                  selected?.id === msg.id &&
                    "bg-navy-800 border-l-2 border-gold-600",
                  !msg.read && selected?.id !== msg.id && "border-l-2 border-gold-600"
                )}
              >
                <div className="flex items-start justify-between gap-2 mb-1">
                  <span
                    className={cn(
                      "font-body text-body-sm truncate",
                      msg.read
                        ? "text-navy-300 font-light"
                        : "text-cream-600 font-medium"
                    )}
                  >
                    {msg.name}
                  </span>
                  <span className="font-body text-label-xs text-navy-600 uppercase-track shrink-0">
                    {formatDate(msg.createdAt, "MMM d")}
                  </span>
                </div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-body text-label-xs text-gold-600 uppercase-track">
                    {INQUIRY_LABELS[msg.inquiryType]}
                  </span>
                </div>
                <p className="font-body text-body-sm text-navy-500 truncate">
                  {msg.subject || msg.body.slice(0, 60)}
                </p>
              </button>
            ))
          )}
        </div>

        {selected ? (
          <div className="bg-navy-900 border border-half border-navy-600 p-8 space-y-6">
            <div className="flex items-start justify-between gap-4 pb-6 border-b border-half border-navy-600">
              <div>
                <h2 className="font-display font-light text-cream-600 text-[22px] leading-tight mb-1">
                  {selected.subject || selected.name}
                </h2>
                <div className="flex items-center gap-3 flex-wrap">
                  <span className="font-body text-label-xs text-gold-600 uppercase-track">
                    {INQUIRY_LABELS[selected.inquiryType]}
                  </span>
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {formatDate(selected.createdAt, "MMMM d, yyyy · h:mm a")}
                  </span>
                </div>
              </div>
              <div className="flex items-center gap-2 shrink-0">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => markRead(selected.id, !selected.read)}
                >
                  Mark {selected.read ? "unread" : "read"}
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => deleteMessage(selected.id)}
                  loading={deleting === selected.id}
                  className="border-red-800 text-red-500 hover:border-red-600"
                >
                  Delete
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-4 pb-6 border-b border-half border-navy-600">
              <div>
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">
                  From
                </p>
                <p className="font-body text-body-sm text-cream-600">
                  {selected.name}
                </p>
              </div>
              <div>
                <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">
                  Email
                </p>
                <a
                  href={`mailto:${selected.email}`}
                  className="font-body text-body-sm text-gold-600 hover:text-gold-500 transition-colors"
                >
                  {selected.email}
                </a>
              </div>
            </div>

            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-3">
                Message
              </p>
              <p className="font-body font-light text-body-lg text-navy-300 leading-relaxed whitespace-pre-wrap">
                {selected.body}
              </p>
            </div>

            <div className="pt-2">
              <a
                href={`mailto:${selected.email}?subject=Re: ${encodeURIComponent(selected.subject || "Your message")}`}
                className="inline-flex items-center gap-3 font-body text-label-xs text-gold-600 uppercase-track border border-half border-gold-600 px-5 py-3 hover:bg-navy-800 transition-colors duration-150"
              >
                Reply via email
                <span
                  className="h-px w-4 bg-gold-600 inline-block"
                  aria-hidden="true"
                />
              </a>
            </div>
          </div>
        ) : (
          <div className="bg-navy-900 border border-half border-navy-600 flex items-center justify-center">
            <p className="font-body text-body-sm text-navy-500">
              Select a message to read it
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
