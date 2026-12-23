"use client";

import StatsCards from "@/src/components/dashboards/CompanyAdmin/StatsCards";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";
import { getDashboard } from "@/src/features/dashboard/api";
import UsersPerRoleCard from "@/src/features/dashboard/components/UsersPerRoleCard";
import QuickActions from "@/src/features/dashboard/components/QuickActions";
import PendingInvitationsCard from "@/src/features/dashboard/components/PendingInvitationsCard";
import RecentActivitiesCard from "@/src/features/dashboard/components/RecentActivitiesCard";
import WorkspaceOverviewCard from "@/src/features/dashboard/components/WorkspaceOverviewCard";
import { useApi } from "@/src/hooks/useApi";

export default function CompanyAdminDashboard() {
  const { user } = useCurrentUser();
  const { data, loading, error, reload } = useApi(getDashboard);

  if (loading && !data) return <LoadingState label="Loading dashboard..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-8">
      <StatsCards stats={data.stats} />

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.1fr_0.75fr_1fr]">
        <UsersPerRoleCard data={data.usersPerRole} total={data.stats.totalUsers} />
        <QuickActions />
        <PendingInvitationsCard
          items={data.pendingInvitations.items}
          total={data.pendingInvitations.total}
        />
      </div>

      <div className="grid grid-cols-1 gap-6 xl:grid-cols-[1.5fr_1fr]">
        <RecentActivitiesCard activities={data.recentActivities} currentUserId={user?.id} />
        <WorkspaceOverviewCard score={data.overview.score} checks={data.overview.checks} />
      </div>
    </div>
  );
}
