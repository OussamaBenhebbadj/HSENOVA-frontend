"use client";

import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { getEmployeeDashboard } from "@/src/features/employee/api";
import EmployeeStatsCards from "@/src/features/employee/components/EmployeeStatsCards";
import TodayTasksCard from "@/src/features/employee/components/TodayTasksCard";
import ReportSafetyCard from "@/src/features/employee/components/ReportSafetyCard";
import TrainingProgressCard from "@/src/features/employee/components/TrainingProgressCard";
import RecentReportsCard from "@/src/features/employee/components/RecentReportsCard";
import SafetyNotificationsCard from "@/src/features/employee/components/SafetyNotificationsCard";

export default function EmployeeDashboardPage() {
  const { data, loading, error, reload } = useApi(getEmployeeDashboard);

  if (loading && !data) return <LoadingState label="Loading your dashboard..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-8">
      <EmployeeStatsCards stats={data.stats} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.3fr_1fr_0.95fr]">
        <TodayTasksCard tasks={data.tasks} onChanged={reload} />
        <ReportSafetyCard />
        <TrainingProgressCard training={data.training} />
      </div>

      <div className="grid grid-cols-1 items-start gap-6 xl:grid-cols-[1fr_1.5fr]">
        <RecentReportsCard reports={data.recentReports} />
        <SafetyNotificationsCard notifications={data.notifications} />
      </div>
    </div>
  );
}
