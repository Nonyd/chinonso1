import { prisma } from "@/lib/prisma";
import { CmsEditor } from "@/components/admin/CmsEditor";

const DEFAULT_FIELDS = [
  {
    page: "home",
    section: "hero",
    key: "headline",
    label: "Hero headline",
    type: "text" as const,
  },
  {
    page: "home",
    section: "hero",
    key: "subtext",
    label: "Hero subtext",
    type: "textarea" as const,
  },
  {
    page: "home",
    section: "about",
    key: "headline",
    label: "About headline",
    type: "text" as const,
  },
  {
    page: "home",
    section: "about",
    key: "body",
    label: "About body text",
    type: "textarea" as const,
  },
  {
    page: "home",
    section: "about",
    key: "quote",
    label: "Pull quote",
    type: "textarea" as const,
  },
  {
    page: "home",
    section: "cta",
    key: "headline",
    label: "CTA headline",
    type: "text" as const,
  },
  {
    page: "home",
    section: "cta",
    key: "subtext",
    label: "CTA subtext",
    type: "textarea" as const,
  },
  {
    page: "about",
    section: "hero",
    key: "headline",
    label: "About hero headline",
    type: "text" as const,
  },
  {
    page: "about",
    section: "hero",
    key: "subtext",
    label: "About hero subtext",
    type: "textarea" as const,
  },
  {
    page: "about",
    section: "story",
    key: "quote1",
    label: "Story pull quote 1",
    type: "textarea" as const,
  },
  {
    page: "about",
    section: "story",
    key: "quote2",
    label: "Story pull quote 2",
    type: "textarea" as const,
  },
  {
    page: "connect",
    section: "hero",
    key: "headline",
    label: "Connect headline",
    type: "text" as const,
  },
  {
    page: "connect",
    section: "hero",
    key: "subtext",
    label: "Connect subtext",
    type: "textarea" as const,
  },
];

export default async function CmsPage() {
  const existing = await prisma.pageContent.findMany({
    orderBy: [{ page: "asc" }, { section: "asc" }],
  });

  const contentMap: Record<string, string> = {};
  existing.forEach((c) => {
    contentMap[`${c.page}::${c.section}::${c.key}`] = c.value;
  });

  const fields = DEFAULT_FIELDS.map((f) => ({
    ...f,
    currentValue: contentMap[`${f.page}::${f.section}::${f.key}`] || "",
  }));

  return <CmsEditor fields={fields} />;
}
