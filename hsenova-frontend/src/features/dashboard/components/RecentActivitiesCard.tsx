import Link from "next/link";
import Card from "@/src/components/ui/Card";
import { describeActivity } from "@/src/features/activity/describe";
import ActivityTimeline from "@/src/features/activity/ActivityTimeline";
import type { Activity } from "@/src/features/activity/types";

interface Props {
  activities: Activity[];
  currentUserId?: number;
}

export default function RecentActivitiesCard({ activities, currentUserId }: Props) {
  return (
    <Card className="p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Recent Activities</h2>
        <Link href="/company-admin/activity" className="font-secondary text-base text-primary hover:underline">
          See All
        </Link>
      </div>

      {activities.length === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">No activity yet.</p>
      ) : (
        <ActivityTimeline
          activities={activities}
          describe={(a) => describeActivity(a, currentUserId)}
        />
      )}
    </Card>
  );
}
