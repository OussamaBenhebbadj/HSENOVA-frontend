import Badge, { type BadgeTone } from "@/src/components/ui/Badge";
import type { RiskLevel } from "../api";

export const RISK_LEVELS: { value: RiskLevel; label: string; tone: BadgeTone }[] = [
  { value: "low", label: "Low risk", tone: "success" },
  { value: "medium", label: "Medium risk", tone: "warning" },
  { value: "high", label: "High risk", tone: "info" },
  { value: "critical", label: "Critical risk", tone: "danger" },
];

export default function RiskBadge({ level }: { level: RiskLevel | null }) {
  const config = RISK_LEVELS.find((r) => r.value === level);
  if (!config) return <Badge tone="neutral">No risk level</Badge>;
  return (
    <Badge tone={config.tone} dot>
      {config.label}
    </Badge>
  );
}
