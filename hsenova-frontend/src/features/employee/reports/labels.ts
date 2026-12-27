import type { BadgeTone } from "@/src/components/ui/Badge";
import type { IncidentStatus } from "../api";
import type { ReportCategory } from "./api";

/** Statuts des incidents tels que l'employé les voit */
export const REPORT_STATUS: Record<IncidentStatus, { label: string; tone: BadgeTone }> = {
  reported: { label: "Submitted", tone: "info" },
  under_investigation: { label: "Investigating", tone: "info" },
  action_required: { label: "In Progress", tone: "warning" },
  closed: { label: "Resolved", tone: "success" },
  rejected: { label: "Closed", tone: "neutral" },
};

export const REPORT_CATEGORIES: { value: ReportCategory; label: string; description: string }[] = [
  { value: "incident", label: "Incident", description: "Something already happened and caused harm or damage." },
  { value: "near_miss", label: "Near Miss", description: "Something almost went wrong, but didn't." },
  { value: "hazard", label: "Hazard Observation", description: "You noticed something unsafe before it caused a problem." },
];

export function categoryLabel(category: ReportCategory) {
  return REPORT_CATEGORIES.find((c) => c.value === category)?.label ?? category;
}
