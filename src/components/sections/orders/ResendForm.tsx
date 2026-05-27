"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";

export function ResendForm() {
  const [email, setEmail]   = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError]     = useState("");

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    setError("");

    try {
      const res = await fetch("/api/orders/resend", {
        method:  "POST",
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify({ email }),
      });
      const data = await res.json();
      if (!res.ok) {
        throw new Error(data.error || "Request failed");
      }
      setMessage(data.message);
      setEmail("");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong.");
    } finally {
      setLoading(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-6">
      <div>
        <label
          htmlFor="resend-email"
          className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
        >
          Email address
        </label>
        <input
          id="resend-email"
          type="email"
          required
          value={email}
          onChange={(e) => setEmail(e.target.value)}
          placeholder="The email you used to purchase"
          className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
        />
      </div>

      {error && (
        <p className="font-body text-body-sm text-red-400">{error}</p>
      )}
      {message && (
        <p className="font-body text-body-sm text-green-400">{message}</p>
      )}

      <Button type="submit" variant="primary" size="md" loading={loading} className="w-full">
        Send new link
      </Button>
    </form>
  );
}
