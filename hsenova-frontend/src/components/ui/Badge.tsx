import { cn } from "./cn";

export type BadgeTone = "success" | "warning" | "danger" | "neutral" | "info";

const tones: Record<BadgeTone, string> = {
  success: "border-[#1CEB34]/40 bg-[#103D32] text-[#1CEB34]",
  warning: "border-[#FFD600]/40 bg-[#3E3710] text-[#FFD600]",
  danger: "border-[#FF0000]/40 bg-[#3D1010] text-[#FF4D4D]",
  neutral: "border-[#56616A] bg-[#1E2A38] text-[#B4B4B4]",
  info: "border-primary/40 bg-[#47250F] text-primary",
};

interface BadgeProps {
  tone?: BadgeTone;
  dot?: boolean;
  children: React.ReactNode;
  className?: string;
}

export default function Badge({ tone = "neutral", dot = false, children, className }: BadgeProps) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1.5 whitespace-nowrap rounded-full border px-2.5 py-0.5 font-secondary text-xs font-medium",
        tones[tone],
        className
      )}
    >
      {dot && <span className="h-1.5 w-1.5 rounded-full bg-current" />}
      {children}
    </span>
  );
}
