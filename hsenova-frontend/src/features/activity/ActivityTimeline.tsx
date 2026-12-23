import { formatTime, groupByDay } from "@/src/lib/format";
import type { Activity } from "./types";

interface Props {
  activities: Activity[];
  describe: (activity: Activity) => string;
}

/** Frise des activités regroupées par jour (TODAY / YESTERDAY / date) */
export default function ActivityTimeline({ activities, describe }: Props) {
  return (
    <div className="mt-4">
      {groupByDay(activities).map((group) => (
        <section key={group.label} className="mt-4">
          <h3 className="font-primary text-base font-bold text-white">{group.label}</h3>
          <ol className="relative mt-3 ml-3 border-l border-white/60">
            {group.items.map((activity, i) => (
              <li
                key={activity.id}
                className={`relative pl-8 ${i === group.items.length - 1 ? "pb-1" : "pb-5"}`}
              >
                <span className="absolute -left-[11px] top-0.5 h-[22px] w-[22px] rounded-full bg-white" />
                <p className="font-secondary text-base text-white">{describe(activity)}</p>
                <p className="font-secondary text-sm text-white/80">{formatTime(activity.createdAt)}</p>
              </li>
            ))}
          </ol>
        </section>
      ))}
    </div>
  );
}
