import Badge from "@/src/components/ui/Badge";
import type { PersonStatus } from "../api";

const CONFIG: Record<PersonStatus, { label: string; tone: "success" | "warning" | "danger" }> = {
  active: { label: "Active", tone: "success" },
  pending: { label: "Pending", tone: "warning" },
  suspended: { label: "Suspended", tone: "danger" },
};

export default function StatusBadge({ status }: { status: PersonStatus }) {
  const { label, tone } = CONFIG[status];
  return (
    <Badge tone={tone} dot>
      {label}
    </Badge>
  );
}
