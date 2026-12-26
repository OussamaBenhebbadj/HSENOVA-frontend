import { apiRequest } from "@/src/lib/api";
import type { AppNotification } from "@/src/features/notifications/api";

export type EmployeeTaskType = "capa" | "training" | "document";

export interface EmployeeTask {
  type: EmployeeTaskType;
  /** capa : id de l'action ; training : id du cours ; document : id de la version */
  id: number;
  title: string;
  subtitle: string;
  /** "YYYY-MM-DD" ou null */
  dueDate: string | null;
  priority?: string;
  state?: "not_started" | "expired" | "expiring";
}

export type IncidentStatus = "reported" | "under_investigation" | "action_required" | "closed" | "rejected";

export interface EmployeeReport {
  id: number;
  reference: string;
  title: string;
  type: string;
  severity: string;
  status: IncidentStatus;
  occurredAt: string;
}

export interface EmployeeDashboard {
  stats: {
    openTasks: number;
    newTasksToday: number;
    pendingTrainings: number;
    assignedCapas: number;
    capasDueToday: number;
    documentsToAcknowledge: number;
    myReports: number;
    myReportsThisWeek: number;
  };
  tasks: EmployeeTask[];
  training: { total: number; completed: number; remaining: number; progress: number };
  recentReports: EmployeeReport[];
  notifications: AppNotification[];
}

export interface EmployeeBadges {
  openTasks: number;
  documentsToAcknowledge: number;
  unreadNotifications: number;
}

export function getEmployeeDashboard() {
  return apiRequest<EmployeeDashboard>("/employee/dashboard");
}

export function getEmployeeBadges() {
  return apiRequest<EmployeeBadges>("/employee/badges");
}

export function acknowledgeDocument(versionId: number) {
  return apiRequest<{ message: string }>(`/employee/documents/${versionId}/acknowledge`, { method: "POST" });
}

/** Demande à la barre latérale de recharger ses compteurs */
export const BADGES_EVENT = "employee:badges-changed";
export function notifyBadgesChanged() {
  window.dispatchEvent(new Event(BADGES_EVENT));
}
