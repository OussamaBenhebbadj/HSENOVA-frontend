import { Award, FlaskConical, Files, Flame, ListChecks } from "lucide-react";
import StatCard from "@/src/components/dashboards/StatCard";
import type { EmployeeDashboard } from "../api";

export default function EmployeeStatsCards({ stats }: { stats: EmployeeDashboard["stats"] }) {
  const capaUrgent = stats.capasDueToday > 0;
  const cards = [
    {
      title: "Open tasks",
      value: stats.openTasks,
      icon: ListChecks,
      iconColor: "#FF7300",
      iconBackground: "#47250F",
      subtitle: `+${stats.newTasksToday} today`,
    },
    {
      title: "Pending trainings",
      value: stats.pendingTrainings,
      icon: Award,
      iconColor: "#FFD600",
      iconBackground: "#3E3710",
      subtitle: stats.pendingTrainings > 0 ? "Need attention" : "All up to date",
    },
    {
      title: "Assigned CAPAs",
      value: stats.assignedCapas,
      icon: FlaskConical,
      iconColor: "#FF3B1F",
      iconBackground: "#5A1A0F",
      subtitle: capaUrgent ? `${stats.capasDueToday} due today or late` : "On track",
      accentColor: capaUrgent ? "#FF3B1F" : undefined,
    },
    {
      title: "Documents to acknowledge",
      value: stats.documentsToAcknowledge,
      icon: Files,
      iconColor: "#FF7300",
      iconBackground: "#47250F",
      subtitle: stats.documentsToAcknowledge > 0 ? "Waiting" : "All read",
    },
    {
      title: "My Reports",
      value: stats.myReports,
      icon: Flame,
      iconColor: "#1CEB34",
      iconBackground: "#103D32",
      subtitle: `+ ${stats.myReportsThisWeek} this week`,
    },
  ];

  return (
    <section className="grid grid-cols-1 gap-4 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-5">
      {cards.map((card) => (
        <StatCard key={card.title} {...card} />
      ))}
    </section>
  );
}
