import { cn } from "@/lib/utils";

interface Props {
  value: number; // 0..1
  label?: string;
  size?: "sm" | "md";
  tone?: "gilt" | "rouge" | "pearl";
}

export function ProgressBar({ value, label, size = "md", tone = "gilt" }: Props) {
  const pct = Math.round(Math.max(0, Math.min(1, value)) * 100);
  return (
    <div className="w-full">
      {label && (
        <div className="flex items-baseline justify-between mb-2">
          <span className="editorial-heading">{label}</span>
          <span className="font-serif italic text-sm text-pearl">{pct}%</span>
        </div>
      )}
      <div
        className={cn(
          "relative w-full bg-graphite/60 overflow-hidden rounded-sm",
          size === "sm" ? "h-1" : "h-1.5"
        )}
      >
        <div
          className={cn(
            "h-full transition-all duration-500",
            tone === "gilt" && "bg-gradient-to-r from-gilded to-gilt",
            tone === "rouge" && "bg-gradient-to-r from-burgundy to-rouge",
            tone === "pearl" && "bg-pearl"
          )}
          style={{ width: `${pct}%` }}
        />
      </div>
    </div>
  );
}
