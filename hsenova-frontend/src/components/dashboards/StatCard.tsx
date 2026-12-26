
import type { LucideIcon } from "lucide-react";

interface StatCardProps {
  title: string;
  value: number;
  icon: LucideIcon;
  iconColor: string;
  iconBackground: string;
  subtitle: string;
  /** Couleur de la valeur et du sous-titre (ex. rouge pour "Due today") */
  accentColor?: string;
}

export default function StatCard({
  title,
  value,
  icon: Icon,
  iconColor,
  iconBackground,
  subtitle,
  accentColor,
}: StatCardProps) {
  return (
    <div className="flex min-h-[120px] w-full flex-col justify-between rounded-2xl border border-[#FF7300]/40 bg-[#09131D] p-4">
      {/* Icon + Title */}
      <div className="flex items-center gap-5">
        <div
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-md"
          style={{ backgroundColor: iconBackground }}
        >
          <Icon
            size={19}
            strokeWidth={2.5}
            style={{ color: iconColor }}
          />
        </div>

        <h3 className="text-[13px] font-medium leading-tight text-white">
          {title}
        </h3>
      </div>

      {/* Value */}
      <div className="mt-2">
        <p className="text-[22px] font-semibold leading-none text-white" style={accentColor ? { color: accentColor } : undefined}>
          {value.toLocaleString()}
        </p>

        <p className="mt-2 text-[11px] leading-tight text-[#D1D5DB]" style={accentColor ? { color: accentColor } : undefined}>
          {subtitle}
        </p>
      </div>
    </div>
  );
}
