"use client";

import { useCallback } from "react";
import Link from "next/link";
import { ArrowLeft, CalendarDays, EyeOff, MapPin, UserRound } from "lucide-react";
import Badge from "@/src/components/ui/Badge";
import Card from "@/src/components/ui/Card";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { formatDate, formatTime } from "@/src/lib/format";
import type { IncidentStatus } from "../../api";
import { getMyReport } from "../api";
import { categoryLabel, REPORT_STATUS } from "../labels";

// Étapes de suivi affichées à l'employé
const STEPS: { status: IncidentStatus[]; label: string }[] = [
  { status: ["reported"], label: "Submitted" },
  { status: ["under_investigation"], label: "Investigating" },
  { status: ["action_required"], label: "Actions in progress" },
  { status: ["closed", "rejected"], label: "Closed" },
];

export default function ReportDetailsView({ reportId }: { reportId: number }) {
  const fetcher = useCallback(() => getMyReport(reportId), [reportId]);
  const { data: report, loading, error, reload } = useApi(fetcher);

  if (loading && !report) return <LoadingState label="Loading report..." />;
  if (error && !report)
    return (
      <div className="flex flex-col gap-4">
        <ErrorState message={error} onRetry={reload} />
        <Link href="/employee/reports" className="font-secondary text-sm text-primary">
          Back to my reports
        </Link>
      </div>
    );
  if (!report) return null;

  const status = REPORT_STATUS[report.status];
  const currentStep = STEPS.findIndex((s) => s.status.includes(report.status));
  const location = [report.zoneName, report.siteName].filter(Boolean).join(" · ") || report.locationDetails || "—";

  return (
    <div className="flex flex-col gap-8">
      <Link href="/employee/reports" className="inline-flex w-fit items-center gap-2 font-secondary text-sm text-grey hover:text-white">
        <ArrowLeft size={16} /> My Reports
      </Link>

      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <p className="font-secondary text-sm text-grey">
            {report.reference} · {categoryLabel(report.category)}
          </p>
          <h1 className="mt-1 font-primary text-3xl font-bold text-white">{report.title}</h1>
        </div>
        <Badge tone={status.tone} dot className="px-3 py-1 text-sm">
          {status.label}
        </Badge>
      </div>

      {/* Suivi */}
      <Card tone="panel" className="p-6">
        <ol className="grid grid-cols-2 gap-4 sm:grid-cols-4">
          {STEPS.map((step, i) => {
            const done = i <= currentStep;
            return (
              <li key={step.label} className="flex items-center gap-3 font-secondary text-sm">
                <span
                  className={`flex h-8 w-8 shrink-0 items-center justify-center rounded-full text-xs font-bold ${
                    done ? "bg-[#22C55E] text-[#09131D]" : "border border-white/30 text-grey"
                  }`}
                >
                  {i + 1}
                </span>
                <span className={done ? "text-white" : "text-grey"}>
                  {i === 3 && report.status === "rejected" ? "Closed (no action needed)" : step.label}
                </span>
              </li>
            );
          })}
        </ol>
      </Card>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1.4fr_1fr]">
        <Card tone="panel" className="p-6 lg:p-8">
          <h2 className="font-secondary text-lg font-semibold text-white">Description</h2>
          <p className="mt-3 whitespace-pre-line font-secondary text-sm leading-relaxed text-white/85">{report.description}</p>

          {report.photos.length > 0 && (
            <>
              <h2 className="mt-8 font-secondary text-lg font-semibold text-white">Photos</h2>
              <div className="mt-3 flex flex-wrap gap-3">
                {report.photos.map((photo) => (
                  <a key={photo.id} href={photo.url} target="_blank" rel="noopener noreferrer" className="block">
                    {/* eslint-disable-next-line @next/next/no-img-element */}
                    <img src={photo.url} alt={photo.fileName} className="h-32 w-44 rounded-lg border border-white/20 object-cover" />
                  </a>
                ))}
              </div>
            </>
          )}
        </Card>

        <Card tone="panel" className="p-6">
          <dl className="flex flex-col gap-5 font-secondary text-sm">
            <div className="flex gap-3">
              <MapPin size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <dt className="text-grey">Location</dt>
                <dd className="text-white">{location}</dd>
              </div>
            </div>
            <div className="flex gap-3">
              <CalendarDays size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <dt className="text-grey">Occurred</dt>
                <dd className="text-white">
                  {formatDate(report.occurredAt)} · {formatTime(report.occurredAt)}
                </dd>
              </div>
            </div>
            <div className="flex gap-3">
              <UserRound size={18} className="mt-0.5 shrink-0 text-primary" />
              <div>
                <dt className="text-grey">Handled by</dt>
                <dd className="text-white">{report.assignee ?? "Not assigned yet"}</dd>
              </div>
            </div>
            {report.isAnonymous && (
              <div className="flex gap-3">
                <EyeOff size={18} className="mt-0.5 shrink-0 text-primary" />
                <div>
                  <dt className="text-grey">Anonymous</dt>
                  <dd className="text-white">Your name is hidden from reviewers.</dd>
                </div>
              </div>
            )}
          </dl>
        </Card>
      </div>
    </div>
  );
}
