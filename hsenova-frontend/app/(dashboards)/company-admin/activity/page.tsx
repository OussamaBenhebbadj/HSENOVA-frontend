"use client";

import { useCallback, useState } from "react";
import { ChevronLeft, ChevronRight } from "lucide-react";
import Card from "@/src/components/ui/Card";
import PageHeader from "@/src/components/ui/PageHeader";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";
import ActivityTimeline from "@/src/features/activity/ActivityTimeline";
import { describeActivity } from "@/src/features/activity/describe";
import { listActivities } from "@/src/features/activity/api";
import { useApi } from "@/src/hooks/useApi";

const PAGE_SIZE = 20;

export default function ActivityLogPage() {
  const { user } = useCurrentUser();
  const [page, setPage] = useState(1);
  const fetcher = useCallback(() => listActivities(page, PAGE_SIZE), [page]);
  const { data, loading, error, reload } = useApi(fetcher);

  const totalPages = data?.pagination.totalPages ?? 1;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Activity log" description="Everything that happened in your workspace." />

      <Card tone="panel" className="p-6">
        {loading && !data && <LoadingState />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && data.items.length === 0 && <EmptyState title="No activity yet." />}
        {data && data.items.length > 0 && (
          <ActivityTimeline activities={data.items} describe={(a) => describeActivity(a, user?.id)} />
        )}

        {data && totalPages > 1 && (
          <div className="mt-8 flex items-center gap-4 font-secondary text-white">
            <button
              type="button"
              aria-label="Previous page"
              disabled={page <= 1}
              onClick={() => setPage((p) => p - 1)}
              className="disabled:opacity-30"
            >
              <ChevronLeft size={22} />
            </button>
            <span className="text-lg font-semibold">
              {page} / {totalPages}
            </span>
            <button
              type="button"
              aria-label="Next page"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => p + 1)}
              className="disabled:opacity-30"
            >
              <ChevronRight size={22} />
            </button>
          </div>
        )}
      </Card>
    </div>
  );
}
