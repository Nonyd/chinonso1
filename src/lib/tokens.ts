import { nanoid } from "nanoid";
import { prisma } from "@/lib/prisma";

export function generateDownloadToken(): string {
  return nanoid(32);
}

export function getTokenExpiry(hoursFromNow = 48): Date {
  const expiry = new Date();
  expiry.setHours(expiry.getHours() + hoursFromNow);
  return expiry;
}

export async function getTokenExpiryFromSettings(): Promise<number> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "downloadTokenExpiry" },
    });
    return parseInt(setting?.value || "48", 10) || 48;
  } catch {
    return 48;
  }
}

export async function getMaxDownloadsFromSettings(): Promise<number> {
  try {
    const setting = await prisma.siteSetting.findUnique({
      where: { key: "downloadMaxAttempts" },
    });
    return parseInt(setting?.value || "3", 10) || 3;
  } catch {
    return 3;
  }
}

export async function createDownloadToken(orderId: string): Promise<string> {
  const token          = generateDownloadToken();
  const hoursFromNow   = await getTokenExpiryFromSettings();
  const expiresAt      = getTokenExpiry(hoursFromNow);

  await prisma.order.update({
    where: { id: orderId },
    data:  {
      downloadToken:  token,
      tokenExpiresAt: expiresAt,
      downloadCount:  0,
    },
  });

  return token;
}

export function buildDownloadUrl(token: string): string {
  const base = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";
  return `${base}/order/download/${token}`;
}
