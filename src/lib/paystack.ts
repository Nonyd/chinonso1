const PAYSTACK_SECRET = process.env.PAYSTACK_SECRET_KEY || "";

export async function initializePaystackTransaction({
  email,
  amountKobo,
  currency,
  metadata,
  callbackUrl,
}: {
  email:       string;
  amountKobo:  number;
  currency:    "NGN" | "USD";
  metadata:    Record<string, string>;
  callbackUrl: string;
}) {
  const res = await fetch("https://api.paystack.co/transaction/initialize", {
    method:  "POST",
    headers: {
      Authorization:  `Bearer ${PAYSTACK_SECRET}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      email,
      amount:       amountKobo,
      currency,
      metadata,
      callback_url: callbackUrl,
    }),
  });

  const data = await res.json();

  if (!data.status) {
    throw new Error(data.message || "Paystack initialization failed");
  }

  return data.data as { authorization_url: string; access_code: string; reference: string };
}

export async function verifyPaystackTransaction(reference: string) {
  const res = await fetch(
    `https://api.paystack.co/transaction/verify/${reference}`,
    {
      headers: { Authorization: `Bearer ${PAYSTACK_SECRET}` },
    }
  );

  const data = await res.json();

  if (!data.status) {
    throw new Error(data.message || "Paystack verification failed");
  }

  return data.data as {
    status:    string;
    reference: string;
    amount:    number;
    currency:  string;
    metadata:  Record<string, string>;
    customer:  { email: string; first_name: string; last_name: string };
  };
}

export function getPaystackPublicKey(): string {
  return process.env.NEXT_PUBLIC_PAYSTACK_PUBLIC_KEY || "";
}
