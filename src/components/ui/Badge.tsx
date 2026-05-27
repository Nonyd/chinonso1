import { cn } from "@/lib/utils";

type BadgeVariant = "default" | "gold" | "muted";

interface BadgeProps {
  children: React.ReactNode;
  variant?: BadgeVariant;
  className?: string;
}

const variants: Record<BadgeVariant, string> = {
  default: "bg-navy-800 text-cream-600 border-half border-navy-600",
  gold: "bg-gold-600/10 text-gold-600 border-half border-gold-600/30",
  muted: "bg-navy-900 text-navy-300 border-half border-navy-600",
};

export function Badge({ children, variant = "default", className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center px-3 py-1 text-label-xs uppercase-track font-body",
        variants[variant],
        className
      )}
    >
      {children}
    </span>
  );
}
