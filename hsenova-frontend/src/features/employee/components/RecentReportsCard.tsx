import Link from "next/link";
import { TriangleAlert } from "lucide-react";
import Badge, { type BadgeTone } from "@/src/components/ui/Badge";
import Card from "@/src/components/ui/Card";
import { timeAgo } from "@/src/lib/format";
import type { EmployeeReport, IncidentStatus } from "../api";

// Statuts des incidents tels que l'employé les voit
const STATUS: Record<IncidentStatus, { label: string; tone: BadgeTone }> = {
  reported: { label: "Submitted", tone: "neutral" },
  under_investigation: { label: "Investigating", tone: "info" },
  action_required: { label: "Action in progress", tone: "warning" },
  closed: { label: "Resolved", tone: "success" },
  rejected: { label: "Closed", tone: "neutral" },
};

export default function RecentReportsCard({ reports }: { reports: EmployeeReport[] }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">My Recent Reports</h2>
        <Link href="/employee/reports" className="font-secondary text-base text-primary hover:underline">
          View all
        </Link>
      </div>

      {reports.length === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">You haven&apos;t reported anything yet.</p>
      ) : (
        <ul className="mt-4">
          {reports.map((report) => {
            const status = STATUS[report.status];
            return (
              <li key={report.id} className="flex items-center gap-4 border-b border-white/15 py-4 last:border-0">
                <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#3E3710]">
                  <TriangleAlert size={26} className="fill-[#FFD600] text-[#3E3710]" />
                </span>
                <div className="min-w-0 flex-1 font-secondary">
                  <p className="text-base text-white">{report.title}</p>
                  <p className="text-sm text-white/70">
                    {report.reference} · {timeAgo(report.occurredAt)}
                  </p>
                </div>
                <Badge tone={status.tone} dot className="px-3 py-1 text-sm">
                  {status.label}
                </Badge>
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
