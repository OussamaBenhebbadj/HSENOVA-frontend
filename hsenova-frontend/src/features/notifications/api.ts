import { apiRequest } from "@/src/lib/api";

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  body: string | null;
  link: string | null;
  readAt: string | null;
  createdAt: string;
}

export function getNotifications(limit = 8) {
  return apiRequest<{ items: AppNotification[]; unreadCount: number }>("/notifications", { query: { limit } });
}

export function markNotificationRead(id: string) {
  return apiRequest<{ message: string }>(`/notifications/${id}/read`, { method: "PATCH" });
}

export function markAllNotificationsRead() {
  return apiRequest<{ message: string; updated: number }>("/notifications/read-all", { method: "PATCH" });
}

/** Synchronise la cloche, la page Notifications et les compteurs après une lecture */
export const NOTIFICATIONS_EVENT = "notifications:changed";
export function notifyNotificationsChanged() {
  window.dispatchEvent(new Event(NOTIFICATIONS_EVENT));
}
