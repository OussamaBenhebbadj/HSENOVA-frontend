import Link from "next/link";
import { Award, Bell, Files, TriangleAlert } from "lucide-react";
import Card from "@/src/components/ui/Card";
import { timeAgo } from "@/src/lib/format";
import type { AppNotification } from "@/src/features/notifications/api";

/** Icône selon la famille de notification (safety.*, document.*, training.*) */
function NotificationIcon({ type }: { type: string }) {
  const family = type.split(".")[0];
  if (family === "safety")
    return (
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#3E3710]">
        <TriangleAlert size={26} className="fill-[#FFD600] text-[#3E3710]" />
      </span>
    );
  if (family === "document")
    return (
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#47250F]">
        <Files size={26} className="text-primary" />
      </span>
    );
  if (family === "training")
    return (
      <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#5A1A0F]">
        <Award size={26} className="text-[#FF0000]" />
      </span>
    );
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[#1E2A38]">
      <Bell size={24} className="text-white" />
    </span>
  );
}

export default function SafetyNotificationsCard({ notifications }: { notifications: AppNotification[] }) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Safety notifications</h2>
        <Link href="/employee/notifications" className="font-secondary text-base text-primary hover:underline">
          See All
        </Link>
      </div>

      {notifications.length === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">No notifications yet.</p>
      ) : (
        <ul className="mt-4">
          {notifications.map((n) => {
            const content = (
              <div className="flex items-start gap-4">
                <NotificationIcon type={n.type} />
                <div className="min-w-0 flex-1 font-secondary">
                  <p className={`text-base text-white ${n.readAt ? "" : "font-semibold"}`}>{n.title}</p>
                  {n.body && <p className="text-sm text-grey">{n.body}</p>}
                  <p className="mt-3 text-sm text-white/70">{timeAgo(n.createdAt)}</p>
                </div>
              </div>
            );
            return (
              <li key={n.id} className="border-b border-white/15 py-4 last:border-0">
                {n.link ? (
                  <Link href={n.link} className="block hover:opacity-80">
                    {content}
                  </Link>
                ) : (
                  content
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
