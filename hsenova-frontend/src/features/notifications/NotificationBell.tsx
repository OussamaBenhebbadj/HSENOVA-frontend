"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, CheckCheck } from "lucide-react";
import { cn } from "@/src/components/ui/cn";
import { timeAgo } from "@/src/lib/format";
import {
  getNotifications,
  markAllNotificationsRead,
  markNotificationRead,
  NOTIFICATIONS_EVENT,
  notifyNotificationsChanged,
  type AppNotification,
} from "./api";

const REFRESH_EVERY_MS = 60_000;

/** Cloche de l'en-tête : badge des non-lues + menu des dernières notifications */
export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<AppNotification[]>([]);
  const [unread, setUnread] = useState(0);
  const [loaded, setLoaded] = useState(false);
  const containerRef = useRef<HTMLDivElement>(null);

  const refresh = useCallback(() => {
    getNotifications()
      .then((data) => {
        setItems(data.items);
        setUnread(data.unreadCount);
      })
      .catch(() => undefined) // la cloche ne doit jamais casser l'en-tête
      .finally(() => setLoaded(true));
  }, []);

  // Chargement initial, rafraîchissement périodique et au retour sur l'onglet
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_EVERY_MS);
    window.addEventListener("focus", refresh);
    window.addEventListener(NOTIFICATIONS_EVENT, refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener("focus", refresh);
      window.removeEventListener(NOTIFICATIONS_EVENT, refresh);
    };
  }, [refresh]);

  // Fermeture au clic extérieur / Échap
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (!containerRef.current?.contains(e.target as Node)) setOpen(false);
    };
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setOpen(false);
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);

  function toggle() {
    if (!open) refresh();
    setOpen((v) => !v);
  }

  async function openNotification(notification: AppNotification) {
    if (!notification.readAt) {
      setItems((list) => list.map((n) => (n.id === notification.id ? { ...n, readAt: new Date().toISOString() } : n)));
      setUnread((n) => Math.max(0, n - 1));
      markNotificationRead(notification.id).then(notifyNotificationsChanged, () => undefined);
    }
    if (notification.link) {
      setOpen(false);
      router.push(notification.link);
    }
  }

  async function markAll() {
    setItems((list) => list.map((n) => ({ ...n, readAt: n.readAt ?? new Date().toISOString() })));
    setUnread(0);
    await markAllNotificationsRead().then(notifyNotificationsChanged, () => refresh());
  }

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={toggle}
        aria-label={unread > 0 ? `Notifications, ${unread} unread` : "Notifications"}
        aria-haspopup="dialog"
        aria-expanded={open}
        className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/80 transition-colors hover:bg-white/10"
      >
        <Bell size={20} />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-danger px-1 font-secondary text-[10px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div
          role="dialog"
          aria-label="Notifications"
          className="absolute right-0 top-14 z-40 w-[380px] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-primary/40 bg-[#17181C] shadow-2xl"
        >
          <div className="flex items-center justify-between border-b border-white/15 px-5 py-4">
            <h2 className="font-primary text-base font-bold text-white">Notifications</h2>
            {unread > 0 && (
              <button
                type="button"
                onClick={markAll}
                className="inline-flex items-center gap-1.5 font-secondary text-xs font-medium text-primary hover:underline"
              >
                <CheckCheck size={14} />
                Mark all as read
              </button>
            )}
          </div>

          <ul className="max-h-[420px] overflow-y-auto">
            {loaded && items.length === 0 && (
              <li className="px-5 py-10 text-center font-secondary text-sm text-grey">You&apos;re all caught up.</li>
            )}
            {items.map((n) => (
              <li key={n.id} className="border-b border-white/10 last:border-0">
                <button
                  type="button"
                  onClick={() => openNotification(n)}
                  className={cn(
                    "flex w-full gap-3 px-5 py-4 text-left transition-colors hover:bg-white/5",
                    !n.readAt && "bg-primary/5"
                  )}
                >
                  <span
                    aria-hidden
                    className={cn("mt-1.5 h-2 w-2 shrink-0 rounded-full", n.readAt ? "bg-transparent" : "bg-primary")}
                  />
                  <span className="min-w-0 flex-1 font-secondary">
                    <span className={cn("block text-sm text-white", !n.readAt && "font-semibold")}>{n.title}</span>
                    {n.body && <span className="mt-0.5 block text-xs text-white/75">{n.body}</span>}
                    <span className="mt-1 block text-[11px] text-grey">{timeAgo(n.createdAt)}</span>
                  </span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
