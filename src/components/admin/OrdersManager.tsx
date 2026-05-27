"use client";

import { useState } from "react";
import { Button } from "@/components/ui/Button";
import { formatDate, formatPriceNGN, formatPriceUSD, cn } from "@/lib/utils";

type PaymentStatus = "PENDING" | "COMPLETED" | "FAILED" | "REFUNDED";

interface Order {
  id: string;
  buyerName: string;
  buyerEmail: string;
  currency: string;
  amountPaid: number;
  paymentMethod: string;
  paymentStatus: PaymentStatus;
  paystackRef: string | null;
  bankTransferRef: string | null;
  emailSent: boolean;
  downloadCount: number;
  notes: string | null;
  createdAt: Date;
  book: { title: string };
}

const statusColors: Record<PaymentStatus, string> = {
  PENDING: "text-yellow-400 bg-yellow-950 border-yellow-800",
  COMPLETED: "text-green-400 bg-green-950 border-green-800",
  FAILED: "text-red-400 bg-red-950 border-red-800",
  REFUNDED: "text-navy-300 bg-navy-800 border-navy-600",
};

type FilterStatus = "all" | PaymentStatus;

export function OrdersManager({ orders: initialOrders }: { orders: Order[] }) {
  const [orders, setOrders] = useState(initialOrders);
  const [filter, setFilter] = useState<FilterStatus>("all");
  const [selected, setSelected] = useState<Order | null>(null);
  const [actionLoad, setActionLoad] = useState<string | null>(null);
  const [feedback, setFeedback] = useState<Record<string, string>>({});

  const filtered =
    filter === "all"
      ? orders
      : orders.filter((o) => o.paymentStatus === filter);

  const counts = {
    all: orders.length,
    PENDING: orders.filter((o) => o.paymentStatus === "PENDING").length,
    COMPLETED: orders.filter((o) => o.paymentStatus === "COMPLETED").length,
    FAILED: orders.filter((o) => o.paymentStatus === "FAILED").length,
    REFUNDED: orders.filter((o) => o.paymentStatus === "REFUNDED").length,
  };

  async function doAction(orderId: string, action: string) {
    setActionLoad(orderId + action);
    try {
      const res = await fetch(`/api/orders/${orderId}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ action }),
      });
      const data = await res.json();
      if (!res.ok) throw new Error(data.error || "Action failed");

      if (action === "verify") {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId
              ? { ...o, paymentStatus: "COMPLETED", emailSent: true }
              : o
          )
        );
        setSelected((s) =>
          s?.id === orderId
            ? { ...s, paymentStatus: "COMPLETED", emailSent: true }
            : s
        );
        setFeedback((f) => ({
          ...f,
          [orderId]: "Verified. Download email sent.",
        }));
      } else if (action === "resend") {
        setFeedback((f) => ({ ...f, [orderId]: "Download email resent." }));
      } else if (action === "mark_failed") {
        setOrders((prev) =>
          prev.map((o) =>
            o.id === orderId ? { ...o, paymentStatus: "FAILED" } : o
          )
        );
        setSelected((s) =>
          s?.id === orderId ? { ...s, paymentStatus: "FAILED" } : s
        );
      }
    } catch (err: unknown) {
      const message = err instanceof Error ? err.message : "Action failed";
      setFeedback((f) => ({ ...f, [orderId]: `Error: ${message}` }));
    } finally {
      setActionLoad(null);
      setTimeout(
        () =>
          setFeedback((f) => {
            const n = { ...f };
            delete n[orderId];
            return n;
          }),
        4000
      );
    }
  }

  return (
    <div className="max-w-screen-xl space-y-6">
      <div className="flex flex-wrap gap-2">
        {(["all", "PENDING", "COMPLETED", "FAILED", "REFUNDED"] as const).map(
          (s) => (
            <button
              key={s}
              onClick={() => setFilter(s)}
              className={cn(
                "font-body text-label-xs uppercase-track px-4 py-2 border border-half transition-colors duration-150",
                filter === s
                  ? "border-gold-600 text-gold-600 bg-navy-800"
                  : "border-navy-600 text-navy-400 hover:text-cream-600"
              )}
            >
              {s === "all"
                ? "All"
                : s.charAt(0) + s.slice(1).toLowerCase()}
              <span className="ml-2 text-navy-600">{counts[s]}</span>
            </button>
          )
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_360px] gap-6">
        <div className="bg-navy-900 border border-half border-navy-600">
          {filtered.length === 0 ? (
            <div className="py-16 text-center">
              <p className="font-body text-body-sm text-navy-500">
                No orders in this category.
              </p>
            </div>
          ) : (
            <div className="divide-y divide-navy-600">
              <div className="grid grid-cols-[1fr_120px_100px_120px] gap-3 px-5 py-3">
                {["Buyer / Book", "Amount", "Status", "Date"].map((h) => (
                  <span
                    key={h}
                    className="font-body text-label-xs text-navy-500 uppercase-track"
                  >
                    {h}
                  </span>
                ))}
              </div>
              {filtered.map((order) => (
                <button
                  key={order.id}
                  onClick={() =>
                    setSelected(selected?.id === order.id ? null : order)
                  }
                  className={cn(
                    "w-full text-left grid grid-cols-[1fr_120px_100px_120px] gap-3 px-5 py-4 hover:bg-navy-800 transition-colors duration-150",
                    selected?.id === order.id &&
                      "bg-navy-800 border-l-2 border-gold-600"
                  )}
                >
                  <div>
                    <p className="font-body text-body-sm text-cream-600 truncate">
                      {order.buyerName}
                    </p>
                    <p className="font-body text-label-xs text-navy-500 uppercase-track mt-0.5 truncate">
                      {order.book.title}
                    </p>
                  </div>
                  <span className="font-display text-[16px] font-light text-gold-600 self-center">
                    {order.currency === "NGN"
                      ? formatPriceNGN(order.amountPaid)
                      : formatPriceUSD(order.amountPaid)}
                  </span>
                  <span
                    className={cn(
                      "self-center font-body text-label-xs uppercase-track px-2 py-1 border border-half inline-flex items-center gap-1.5",
                      statusColors[order.paymentStatus]
                    )}
                  >
                    <span className="w-1.5 h-1.5 rounded-full bg-current" />
                    {order.paymentStatus === "COMPLETED"
                      ? "Done"
                      : order.paymentStatus.charAt(0) +
                        order.paymentStatus.slice(1).toLowerCase()}
                  </span>
                  <span className="font-body text-label-xs text-navy-500 uppercase-track self-center">
                    {formatDate(order.createdAt, "MMM d, yyyy")}
                  </span>
                </button>
              ))}
            </div>
          )}
        </div>

        {selected ? (
          <div className="bg-navy-900 border border-half border-navy-600 p-6 space-y-5 h-fit sticky top-24">
            <div className="flex items-center justify-between">
              <span className="font-body text-label-xs text-gold-600 uppercase-track">
                Order detail
              </span>
              <button
                onClick={() => setSelected(null)}
                className="font-body text-label-xs text-navy-500 uppercase-track hover:text-cream-600"
              >
                Close
              </button>
            </div>

            <div className="space-y-3 pb-5 border-b border-half border-navy-600">
              {[
                { label: "Name", value: selected.buyerName },
                { label: "Email", value: selected.buyerEmail },
                { label: "Book", value: selected.book.title },
                {
                  label: "Amount",
                  value: `${selected.currency === "NGN" ? formatPriceNGN(selected.amountPaid) : formatPriceUSD(selected.amountPaid)} (${selected.currency})`,
                },
                {
                  label: "Method",
                  value:
                    selected.paymentMethod === "PAYSTACK"
                      ? "Paystack"
                      : "Bank Transfer",
                },
                { label: "Status", value: selected.paymentStatus },
                { label: "Downloads", value: String(selected.downloadCount) },
                {
                  label: "Email sent",
                  value: selected.emailSent ? "Yes" : "No",
                },
                ...(selected.paystackRef
                  ? [{ label: "Paystack ref", value: selected.paystackRef }]
                  : []),
                ...(selected.bankTransferRef
                  ? [
                      {
                        label: "Transfer ref",
                        value: selected.bankTransferRef,
                      },
                    ]
                  : []),
                ...(selected.notes
                  ? [{ label: "Notes", value: selected.notes }]
                  : []),
              ].map(({ label, value }) => (
                <div key={label} className="grid grid-cols-[100px_1fr] gap-3">
                  <span className="font-body text-label-xs text-navy-500 uppercase-track">
                    {label}
                  </span>
                  <span className="font-body text-body-sm text-cream-600 break-all">
                    {value}
                  </span>
                </div>
              ))}
            </div>

            <div className="space-y-2">
              {feedback[selected.id] && (
                <p className="font-body text-body-sm text-green-400">
                  {feedback[selected.id]}
                </p>
              )}

              {selected.paymentStatus === "PENDING" && (
                <>
                  <Button
                    variant="primary"
                    size="sm"
                    loading={actionLoad === selected.id + "verify"}
                    onClick={() => doAction(selected.id, "verify")}
                    className="w-full"
                  >
                    Verify & send download link
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    loading={actionLoad === selected.id + "mark_failed"}
                    onClick={() => doAction(selected.id, "mark_failed")}
                    className="w-full"
                  >
                    Mark as failed
                  </Button>
                </>
              )}

              {selected.paymentStatus === "COMPLETED" && (
                <Button
                  variant="outline"
                  size="sm"
                  loading={actionLoad === selected.id + "resend"}
                  onClick={() => doAction(selected.id, "resend")}
                  className="w-full"
                >
                  Resend download email
                </Button>
              )}
            </div>
          </div>
        ) : (
          <div className="bg-navy-900 border border-half border-navy-600 p-6 flex items-center justify-center h-48">
            <p className="font-body text-body-sm text-navy-500">
              Select an order to view details
            </p>
          </div>
        )}
      </div>
    </div>
  );
}
