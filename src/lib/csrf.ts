import { NextRequest } from "next/server";

export function validateOrigin(req: NextRequest): boolean {
  const origin  = req.headers.get("origin")  || "";
  const referer = req.headers.get("referer") || "";
  const allowed = process.env.NEXT_PUBLIC_SITE_URL || "https://chinonso.me";

  return (
    origin.startsWith(allowed) ||
    referer.startsWith(allowed) ||
    origin.startsWith("http://localhost") ||
    referer.startsWith("http://localhost")
  );
}
