"use client";

import { useCallback, useState } from "react";
import { useRouter } from "next/navigation";
import { CheckCheck } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import PageHeader from "@/src/components/ui/PageHeader";
import { cn } from "@/src/components/ui/cn";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { timeAgo } from "@/src/lib/format";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  notifyNotificationsChanged,
  type AppNotification,
} from "./api";

/** Page "Notifications" (tous rôles) : historique récent, lecture, tout marquer comme lu */
export default function NotificationsList() {
  const router = useRouter();
  const fetcher = useCallback(() => getNotifications(50), []);
  const { data, loading, error, reload, setData } = useApi(fetcher);
  const [filter, setFilter] = useState<"all" | "unread">("all");

  const items = (data?.items ?? []).filter((n) => filter === "all" || !n.readAt);

  function markLocal(ids: string[] | "all") {
    setData((d) =>
      d
        ? {
            unreadCount: ids === "all" ? 0 : Math.max(0, d.unreadCount - ids.length),
            items: d.items.map((n) =>
              ids === "all" || ids.includes(n.id) ? { ...n, readAt: n.readAt ?? new Date().toISOString() } : n
            ),
          }
        : d
    );
  }

  async function open(n: AppNotification) {
    if (!n.readAt) {
      markLocal([n.id]);
      await markNotificationRead(n.id).then(notifyNotificationsChanged, () => undefined);
    }
    if (n.link) router.push(n.link);
  }

  async function markAll() {
    markLocal("all");
    await markAllNotificationsRead().then(notifyNotificationsChanged, () => reload());
  }

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Notifications"
        description="Safety alerts and updates about your work."
        action={
          data && data.unreadCount > 0 ? (
            <Button variant="secondary" icon={<CheckCheck size={16} />} onClick={markAll}>
              Mark all as read
            </Button>
          ) : null
        }
      />

      <div role="tablist" className="flex gap-2 border-b border-white/15">
        {(["all", "unread"] as const).map((key) => (
          <button
            key={key}
            role="tab"
            type="button"
            aria-selected={filter === key}
            onClick={() => setFilter(key)}
            className={cn(
              "-mb-px border-b-2 px-4 py-3 font-secondary text-sm font-medium capitalize",
              filter === key ? "border-primary text-white" : "border-transparent text-grey hover:text-white"
            )}
          >
            {key}
            {key === "unread" && data?.unreadCount ? ` (${data.unreadCount})` : ""}
          </button>
        ))}
      </div>

      <Card tone="panel" className="p-2">
        {loading && !data && <LoadingState />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {data && items.length === 0 && <EmptyState title={filter === "unread" ? "No unread notifications" : "No notifications yet"} />}
        <ul>
          {items.map((n) => (
            <li key={n.id} className="border-b border-white/10 last:border-0">
              <button
                type="button"
                onClick={() => open(n)}
                className={cn("flex w-full gap-4 rounded-xl px-5 py-4 text-left hover:bg-white/5", !n.readAt && "bg-primary/5")}
              >
                <span aria-hidden className={cn("mt-2 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")} />
                <span className="min-w-0 flex-1 font-secondary">
                  <span className={cn("block text-base text-white", !n.readAt && "font-semibold")}>{n.title}</span>
                  {n.body && <span className="mt-1 block text-sm text-grey">{n.body}</span>}
                  <span className="mt-2 block text-xs text-white/60">{timeAgo(n.createdAt)}</span>
                </span>
              </button>
            </li>
          ))}
        </ul>
      </Card>
    </div>
  );
}
