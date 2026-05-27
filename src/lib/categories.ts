export const CATEGORY_LABELS: Record<string, string> = {
  FAITH:             "Faith",
  MUSIC_INDUSTRY:    "Music Industry",
  TECHNOLOGY:        "Technology",
  LIFE:              "Life",
  ENTREPRENEURSHIP:  "Entrepreneurship",
};

export const ALL_CATEGORIES = Object.keys(CATEGORY_LABELS);

export function formatCategory(cat: string): string {
  return CATEGORY_LABELS[cat] ?? cat;
}
