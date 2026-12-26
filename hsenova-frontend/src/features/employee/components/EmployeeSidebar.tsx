"use client";

import { useCallback, useEffect, useState } from "react";
import { Award, Bell, ClipboardList, Files, ListChecks, UserRoundCog } from "lucide-react";
import DashboardSidebar from "@/src/components/dashboards/DashboardSidebar";
import { NOTIFICATIONS_EVENT } from "@/src/features/notifications/api";
import { BADGES_EVENT, getEmployeeBadges, type EmployeeBadges } from "../api";

const REFRESH_EVERY_MS = 60_000;

export default function EmployeeSidebar() {
  const [badges, setBadges] = useState<EmployeeBadges | null>(null);

  const refresh = useCallback(() => {
    getEmployeeBadges().then(setBadges).catch(() => undefined);
  }, []);

  // Compteurs rechargés au montage, régulièrement et après une action (ex. document lu)
  useEffect(() => {
    refresh();
    const timer = setInterval(refresh, REFRESH_EVERY_MS);
    window.addEventListener(BADGES_EVENT, refresh);
    window.addEventListener(NOTIFICATIONS_EVENT, refresh);
    window.addEventListener("focus", refresh);
    return () => {
      clearInterval(timer);
      window.removeEventListener(BADGES_EVENT, refresh);
      window.removeEventListener(NOTIFICATIONS_EVENT, refresh);
      window.removeEventListener("focus", refresh);
    };
  }, [refresh]);

  return (
    <DashboardSidebar
      subtitle="EMPLOYEE"
      homeHref="/employee"
      sections={[
        {
          links: [
            { label: "My Reports", href: "/employee/reports", icon: ClipboardList },
            { label: "My Tasks", href: "/employee/tasks", icon: ListChecks, badge: badges?.openTasks },
            { label: "Training", href: "/employee/training", icon: Award },
            { label: "Documents", href: "/employee/documents", icon: Files, badge: badges?.documentsToAcknowledge },
            { label: "Notifications", href: "/employee/notifications", icon: Bell, badge: badges?.unreadNotifications },
            { label: "Profile", href: "/employee/profile", icon: UserRoundCog },
          ],
        },
      ]}
    />
  );
}
