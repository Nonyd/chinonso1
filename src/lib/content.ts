import { prisma } from "@/lib/prisma";
import { cache } from "react";

export const getPageContent = cache(async (page: string) => {
  const rows = await prisma.pageContent.findMany({
    where: { page },
  });

  const map: Record<string, Record<string, string>> = {};
  rows.forEach((r) => {
    if (!map[r.section]) map[r.section] = {};
    map[r.section][r.key] = r.value;
  });

  return map;
});

export function getContent(
  content: Record<string, Record<string, string>>,
  section: string,
  key: string,
  fallback = ""
): string {
  return content[section]?.[key] || fallback;
}

export const getSiteSettings = cache(async (keys: string[]) => {
  try {
    const rows = await prisma.siteSetting.findMany({
      where: { key: { in: keys } },
    });
    const map: Record<string, string> = {};
    rows.forEach((r) => (map[r.key] = r.value));
    return map;
  } catch {
    return {};
  }
});
