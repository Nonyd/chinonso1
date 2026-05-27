import { cn } from "@/lib/utils";

interface AdminStatCardProps {
  label: string;
  value: string;
  sub?: string;
  accent?: boolean;
  alert?: boolean;
}

export function AdminStatCard({
  label,
  value,
  sub,
  accent,
  alert,
}: AdminStatCardProps) {
  return (
    <div
      className={cn(
        "bg-navy-900 border border-half p-5",
        accent ? "border-gold-600" : alert ? "border-red-800" : "border-navy-600"
      )}
    >
      <p className="font-body text-label-xs text-navy-500 uppercase-track mb-3">
        {label}
      </p>
      <p
        className={cn(
          "font-display font-light leading-none mb-1 text-[28px]",
          accent ? "text-gold-600" : alert ? "text-red-400" : "text-cream-600"
        )}
      >
        {value}
      </p>
      {sub && (
        <p className="font-body text-label-xs text-navy-600 uppercase-track">
          {sub}
        </p>
      )}
    </div>
  );
}
