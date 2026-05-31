"use client";

import { useTransition } from "react";
import { useRouter, usePathname } from "next/navigation";
import { cn } from "@/lib/utils";

export function CategoryFilter({ active }: { active: string }) {
  const router     = useRouter();
  const pathname   = usePathname();
  const [isPending, startTransition] = useTransition();

  const categories = [
    { value: "all",              label: "All writing"       },
    { value: "FAITH",            label: "Faith"             },
    { value: "MUSIC_INDUSTRY",   label: "Music Industry"    },
    { value: "TECHNOLOGY",       label: "Technology"        },
    { value: "LIFE",             label: "Life"              },
    { value: "ENTREPRENEURSHIP", label: "Entrepreneurship"  },
  ];

  function handleFilter(value: string) {
    startTransition(() => {
      const params = new URLSearchParams();
      if (value !== "all") params.set("category", value);
      router.push(value === "all" ? pathname : `${pathname}?${params.toString()}`);
    });
  }

  return (
    <div
      className="flex flex-wrap gap-2"
      role="group"
      aria-label="Filter posts by category"
    >
      {categories.map((cat) => (
        <button
          key={cat.value}
          onClick={() => handleFilter(cat.value)}
          disabled={isPending}
          className={cn(
            "font-body text-label-xs uppercase-track px-4 py-2.5 border border-half transition-colors duration-200 cursor-pointer disabled:cursor-not-allowed",
            active === cat.value || (cat.value === "all" && !active)
              ? "bg-gold-600 text-navy-700 border-gold-600"
              : "text-navy-300 border-navy-600 hover:border-navy-400 hover:text-cream-600"
          )}
          aria-pressed={active === cat.value || (cat.value === "all" && !active)}
        >
          {cat.label}
        </button>
      ))}
    </div>
  );
}
