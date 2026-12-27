"use client";

import { useCallback, useMemo, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import Badge from "@/src/components/ui/Badge";
import PageHeader from "@/src/components/ui/PageHeader";
import { Input, Select } from "@/src/components/ui/Field";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { useDebouncedValue } from "@/src/hooks/useDebouncedValue";
import { timeAgo } from "@/src/lib/format";
import type { IncidentStatus } from "../../api";
import { listMyReports, type ReportCategory } from "../api";
import { categoryLabel, REPORT_CATEGORIES, REPORT_STATUS } from "../labels";

const PAGE_SIZE = 5;

export default function ReportsView({ initialSearch }: { initialSearch: string }) {
  const router = useRouter();
  const [search, setSearch] = useState(initialSearch);
  const [category, setCategory] = useState<ReportCategory | "all">("all");
  const [status, setStatus] = useState<IncidentStatus | "all">("all");
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  const query = useMemo(
    () => ({ search: debouncedSearch.trim() || undefined, category, status, page, limit: PAGE_SIZE }),
    [debouncedSearch, category, status, page]
  );
  const fetcher = useCallback(() => listMyReports(query), [query]);
  const { data, loading, error, reload } = useApi(fetcher);
  const pagination = data?.pagination;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="My Reports"
        description="Incidents, near misses and hazards you've submitted."
        action={
          <Link
            href="/employee/reports/new"
            className="inline-flex h-12 min-w-56 items-center justify-center rounded-lg bg-primary px-6 font-secondary text-base font-semibold text-white transition-colors hover:bg-[#ff8a26]"
          >
            + Report Safety Issue
          </Link>
        }
      />

      <div className="grid grid-cols-1 gap-4 md:grid-cols-[1.6fr_1fr_1fr] xl:max-w-[1180px]">
        <Input
          type="search"
          aria-label="Search report"
          placeholder="Search report..."
          icon={<Search size={20} />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="h-12"
        />
        <Select
          aria-label="Filter by type"
          value={category}
          onChange={(e) => {
            setCategory(e.target.value as ReportCategory | "all");
            setPage(1);
          }}
          className="[&_select]:h-12"
        >
          <option value="all">All types</option>
          {REPORT_CATEGORIES.map((c) => (
            <option key={c.value} value={c.value}>
              {c.label}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as IncidentStatus | "all");
            setPage(1);
          }}
          className="[&_select]:h-12"
        >
          <option value="all">All statuses</option>
          {(Object.keys(REPORT_STATUS) as IncidentStatus[]).map((s) => (
            <option key={s} value={s}>
              {REPORT_STATUS[s].label}
            </option>
          ))}
        </Select>
      </div>

      <div className="overflow-hidden rounded-2xl border border-primary/40">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] font-secondary">
            <thead className="bg-[#17181C]">
              <tr className="border-b border-primary/40 text-left text-base uppercase tracking-wide text-white">
                <th className="px-6 py-5 font-normal">Report</th>
                <th className="px-6 py-5 font-normal">Location</th>
                <th className="px-6 py-5 font-normal">Type</th>
                <th className="px-6 py-5 font-normal">Status</th>
                <th className="px-6 py-5 font-normal">Date</th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((report) => {
                const statusInfo = REPORT_STATUS[report.status];
                return (
                  <tr
                    key={report.id}
                    onClick={() => router.push(`/employee/reports/${report.id}`)}
                    className="cursor-pointer border-b border-white/15 transition-colors last:border-0 hover:bg-white/5"
                  >
                    <td className="px-6 py-5">
                      <Link href={`/employee/reports/${report.id}`} className="block text-base text-white" onClick={(e) => e.stopPropagation()}>
                        {report.title}
                      </Link>
                      <span className="text-xs text-grey">{report.reference}</span>
                    </td>
                    <td className="px-6 py-5 text-base text-white">{report.location ?? "—"}</td>
                    <td className="px-6 py-5 text-base text-white">{categoryLabel(report.category)}</td>
                    <td className="px-6 py-5">
                      <Badge tone={statusInfo.tone} dot>
                        {statusInfo.label}
                      </Badge>
                    </td>
                    <td className="px-6 py-5 text-base text-white">{timeAgo(report.occurredAt)}</td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        {loading && !data && <LoadingState label="Loading your reports..." />}
        {error && (
          <div className="p-6">
            <ErrorState message={error} onRetry={reload} />
          </div>
        )}
        {data && data.items.length === 0 && (
          <EmptyState
            title={search || category !== "all" || status !== "all" ? "No report matches your filters" : "No reports yet"}
            description="Saw something unsafe? Report it in under two minutes."
          />
        )}

        {pagination && pagination.total > 0 && (
          <div className="flex items-center gap-4 border-t border-primary/40 bg-[#17181C] px-6 py-5 font-secondary text-white">
            <button type="button" aria-label="Previous page" disabled={page <= 1} onClick={() => setPage((p) => p - 1)} className="disabled:opacity-30">
              <ChevronLeft size={22} />
            </button>
            <span className="text-lg font-semibold">
              {Math.min(page * PAGE_SIZE, pagination.total)} / {pagination.total}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= pagination.totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="disabled:opacity-30"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
