import { apiRequest } from "@/src/lib/api";
import type { Activity } from "@/src/features/activity/types";

export interface DashboardStats {
  totalUsers: number;
  activeUsers: number;
  newUsersThisMonth: number;
  pendingInvitations: number;
  activeRoles: number;
  totalDepartments: number;
  totalSites: number;
}

export interface RoleCount {
  roleId: number;
  role: string;
  count: number;
}

export interface PendingInvitationSummary {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  role: string;
  createdAt: string;
  expiresAt: string;
}

export interface OverviewCheck {
  key: string;
  label: string;
  done: boolean;
}

export interface DashboardData {
  stats: DashboardStats;
  usersPerRole: RoleCount[];
  pendingInvitations: { total: number; items: PendingInvitationSummary[] };
  recentActivities: Activity[];
  overview: { score: number; checks: OverviewCheck[] };
}

export function getDashboard() {
  return apiRequest<DashboardData>("/company-admin/dashboard");
}
