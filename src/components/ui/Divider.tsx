import { cn } from "@/lib/utils";

export function Divider({ className }: { className?: string }) {
  return (
    <div className={cn("w-full h-px bg-navy-600", className)} aria-hidden="true" />
  );
}

export function GoldAccent({ className }: { className?: string }) {
  return (
    <div className={cn("flex items-center gap-3", className)} aria-hidden="true">
      <div className="h-px w-8 bg-gold-600" />
    </div>
  );
}
