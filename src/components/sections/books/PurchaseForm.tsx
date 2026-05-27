"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/Button";
import { formatPriceNGN, formatPriceUSD } from "@/lib/utils";
import type { BookWithMeta } from "@/types";

const purchaseSchema = z
  .object({
    buyerName:       z.string().min(2, "Please enter your full name"),
    buyerEmail:      z.string().email("Please enter a valid email address"),
    currency:        z.enum(["NGN", "USD"]),
    paymentMethod:   z.enum(["PAYSTACK", "BANK_TRANSFER"]),
    bankTransferRef: z.string().optional(),
    notes:           z.string().optional(),
  })
  .superRefine((data, ctx) => {
    if (data.paymentMethod === "BANK_TRANSFER") {
      const ref = data.bankTransferRef?.trim() ?? "";
      if (ref.length < 2) {
        ctx.addIssue({
          code:    "custom",
          message: "Please enter at least 2 characters — e.g. last 4 digits of your account or your name",
          path:    ["bankTransferRef"],
        });
      }
    }
  });

type PurchaseFormData = z.infer<typeof purchaseSchema>;

interface BankDetails {
  bankName:      string;
  accountName:   string;
  accountNumber: string;
}

interface PurchaseFormProps {
  book:                      BookWithMeta;
  bankDetails:               BankDetails;
  bankTransferInstructions?: string;
}

type FormStep = "details" | "bank-pending" | "success";

export function PurchaseForm({
  book,
  bankDetails,
  bankTransferInstructions = "Transfer the exact amount shown. Use your email address as the payment narration/reference to speed up verification.",
}: PurchaseFormProps) {
  const [step, setStep]       = useState<FormStep>("details");
  const [orderId, setOrderId] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState<string | null>(null);

  const form = useForm<PurchaseFormData>({
    resolver: zodResolver(purchaseSchema),
    defaultValues: {
      currency:      "NGN",
      paymentMethod: "PAYSTACK",
    },
  });

  const currency      = form.watch("currency");
  const paymentMethod = form.watch("paymentMethod");
  const currentPrice  =
    currency === "NGN"
      ? formatPriceNGN(book.priceNgn)
      : formatPriceUSD(book.priceUsd);

  const onSubmit = async (data: PurchaseFormData) => {
    setLoading(true);
    setError(null);

    try {
      if (data.paymentMethod === "PAYSTACK") {
        const res = await fetch("/api/paystack/initialize", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body:    JSON.stringify({
            bookId:     book.id,
            buyerName:  data.buyerName,
            buyerEmail: data.buyerEmail,
            currency:   data.currency,
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Payment initialization failed");

        await fetch("/api/orders", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId:        book.id,
            buyerName:     data.buyerName,
            buyerEmail:    data.buyerEmail,
            currency:      data.currency,
            paymentMethod: "PAYSTACK",
            paystackRef:   result.reference,
          }),
        });

        window.location.href = result.authorizationUrl;
      } else {
        const res = await fetch("/api/orders", {
          method:  "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            bookId:          book.id,
            buyerName:       data.buyerName,
            buyerEmail:      data.buyerEmail,
            currency:        data.currency,
            paymentMethod:   "BANK_TRANSFER",
            bankTransferRef: data.bankTransferRef || "",
            notes:           data.notes || "",
          }),
        });

        const result = await res.json();
        if (!res.ok) throw new Error(result.error || "Order creation failed");

        setOrderId(result.orderId);
        setStep("bank-pending");
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : "Something went wrong. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  if (step === "bank-pending") {
    return (
      <div className="bg-navy-800 border border-half border-navy-600 p-8 space-y-6">
        <div className="flex items-center gap-3">
          <div className="h-px w-6 bg-gold-600" />
          <span className="font-body text-label-xs text-gold-600 uppercase-track">Order received</span>
        </div>
        <h3 className="font-display font-light text-cream-600 text-[24px] leading-tight">
          Complete your transfer.
        </h3>
        <p className="font-body font-light text-body-md text-navy-300 leading-relaxed">
          Transfer the amount below to this account. Once confirmed, you&apos;ll receive your
          download link by email within 24 hours.
        </p>
        <div className="bg-navy-900 border border-half border-navy-600 p-6 space-y-4">
          <p className="font-body text-label-xs text-navy-500 uppercase-track">Transfer details</p>
          <div className="grid grid-cols-2 gap-4">
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Bank</p>
              <p className="font-body text-body-sm text-cream-600">{bankDetails.bankName || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Account name</p>
              <p className="font-body text-body-sm text-cream-600">{bankDetails.accountName || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Account number</p>
              <p className="font-body font-medium text-[20px] text-gold-600">{bankDetails.accountNumber || "—"}</p>
            </div>
            <div>
              <p className="font-body text-label-xs text-navy-500 uppercase-track mb-1">Amount</p>
              <p className="font-body font-medium text-[20px] text-gold-600">{currentPrice}</p>
            </div>
          </div>
          <div className="pt-4 border-t border-half border-navy-600">
            <p className="font-body text-body-sm text-navy-300 leading-relaxed">
              {bankTransferInstructions}
            </p>
          </div>
        </div>
        <p className="font-body text-label-xs text-navy-500 uppercase-track">
          Order ID: {orderId}
        </p>
      </div>
    );
  }

  return (
    <div id="purchase" className="bg-navy-800 border border-half border-navy-600 p-8">
      <div className="flex items-center gap-3 mb-8">
        <div className="h-px w-6 bg-gold-600" />
        <span className="font-body text-label-xs text-gold-600 uppercase-track">
          Purchase — {book.title}
        </span>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6" noValidate>
        <fieldset>
          <legend className="font-body text-label-xs text-navy-400 uppercase-track mb-3">
            Currency
          </legend>
          <div className="flex gap-3">
            {(["NGN", "USD"] as const).map((c) => (
              <label
                key={c}
                className={`flex items-center gap-3 px-5 py-3 border border-half cursor-pointer transition-colors duration-200 ${
                  currency === c
                    ? "border-gold-600 bg-navy-700"
                    : "border-navy-600 hover:border-navy-400"
                }`}
              >
                <input
                  type="radio"
                  value={c}
                  {...form.register("currency")}
                  className="sr-only"
                />
                <span className="font-body text-label-sm text-cream-600 uppercase-track">{c}</span>
                <span className="font-display text-[18px] text-gold-600">
                  {c === "NGN" ? formatPriceNGN(book.priceNgn) : formatPriceUSD(book.priceUsd)}
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        <fieldset>
          <legend className="font-body text-label-xs text-navy-400 uppercase-track mb-3">
            Payment method
          </legend>
          <div className="flex gap-3">
            {[
              { value: "PAYSTACK",      label: "Paystack (Card / Bank)" },
              { value: "BANK_TRANSFER", label: "Bank Transfer"          },
            ].map((m) => (
              <label
                key={m.value}
                className={`flex items-center gap-3 px-5 py-3 border border-half cursor-pointer transition-colors duration-200 flex-1 ${
                  paymentMethod === m.value
                    ? "border-gold-600 bg-navy-700"
                    : "border-navy-600 hover:border-navy-400"
                }`}
              >
                <input
                  type="radio"
                  value={m.value}
                  {...form.register("paymentMethod")}
                  className="sr-only"
                />
                <span className="font-body text-body-sm text-cream-600">{m.label}</span>
              </label>
            ))}
          </div>
        </fieldset>

        <div>
          <label
            htmlFor="buyerName"
            className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
          >
            Full name
          </label>
          <input
            id="buyerName"
            type="text"
            placeholder="Your full name"
            {...form.register("buyerName")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
          />
          {form.formState.errors.buyerName && (
            <p className="font-body text-body-sm text-red-400 mt-1">
              {form.formState.errors.buyerName.message}
            </p>
          )}
        </div>

        <div>
          <label
            htmlFor="buyerEmail"
            className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
          >
            Email address
          </label>
          <input
            id="buyerEmail"
            type="email"
            placeholder="Your email address"
            {...form.register("buyerEmail")}
            className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
          />
          {form.formState.errors.buyerEmail && (
            <p className="font-body text-body-sm text-red-400 mt-1">
              {form.formState.errors.buyerEmail.message}
            </p>
          )}
          <p className="font-body text-label-xs text-navy-500 mt-1">
            Your download link will be sent to this address
          </p>
        </div>

        {paymentMethod === "BANK_TRANSFER" && (
          <div>
            <label
              htmlFor="bankTransferRef"
              className="block font-body text-label-xs text-navy-400 uppercase-track mb-2"
            >
              Transfer reference <span className="text-red-500">*</span>
            </label>
            <input
              id="bankTransferRef"
              type="text"
              required
              placeholder="Last 4 digits of your account number, or your name"
              {...form.register("bankTransferRef")}
              className="w-full bg-navy-900 border border-half border-navy-600 text-cream-600 font-body font-light text-body-md px-4 py-3 focus:outline-none focus:border-gold-600 transition-colors duration-200 placeholder:text-navy-500"
            />
            {form.formState.errors.bankTransferRef && (
              <p className="font-body text-body-sm text-red-400 mt-1">
                {form.formState.errors.bankTransferRef.message}
              </p>
            )}
            <p className="font-body text-label-xs text-navy-500 mt-1">
              This helps us match your transfer to your order quickly.
            </p>
          </div>
        )}

        {error && (
          <div className="bg-red-950 border border-half border-red-800 px-4 py-3">
            <p className="font-body text-body-sm text-red-400">{error}</p>
          </div>
        )}

        <div className="pt-2">
          <Button
            type="submit"
            variant="primary"
            size="lg"
            loading={loading}
            className="w-full"
          >
            {paymentMethod === "PAYSTACK"
              ? `Pay ${currentPrice} with Paystack`
              : `Place order — ${currentPrice}`}
          </Button>
          <p className="font-body text-label-xs text-navy-500 uppercase-track text-center mt-3">
            {paymentMethod === "PAYSTACK"
              ? "Secured by Paystack · Card, bank transfer, USSD"
              : "Manual verification · Download link within 24 hours"}
          </p>
        </div>
      </form>
    </div>
  );
}
