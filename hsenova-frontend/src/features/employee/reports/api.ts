import { apiRequest } from "@/src/lib/api";
import type { Paginated } from "@/src/features/activity/types";
import type { IncidentStatus } from "../api";

export type ReportCategory = "incident" | "near_miss" | "hazard";

export interface ReportListItem {
  id: number;
  reference: string;
  title: string;
  status: IncidentStatus;
  severity: string;
  occurredAt: string;
  category: ReportCategory;
  location: string | null;
  photoCount: number;
}

export interface ReportPhoto {
  id: number;
  fileName: string;
  mimeType: string;
  url: string;
}

export interface ReportDetails {
  id: number;
  reference: string;
  title: string;
  description: string;
  status: IncidentStatus;
  severity: string;
  category: ReportCategory;
  isAnonymous: boolean;
  occurredAt: string;
  createdAt: string;
  closedAt: string | null;
  locationDetails: string | null;
  immediateActions: string | null;
  siteName: string | null;
  zoneName: string | null;
  assignee: string | null;
  photos: ReportPhoto[];
}

export interface ReportFormOptions {
  locations: { siteId: number; siteName: string; zones: { id: number; name: string }[] }[];
  defaultSiteId: number | null;
  allowAnonymous: boolean;
}

export interface ReportsQuery {
  search?: string;
  category?: ReportCategory | "all";
  status?: IncidentStatus | "all";
  page?: number;
  limit?: number;
}

export interface NewReport {
  category: ReportCategory;
  title: string;
  description: string;
  zoneId?: number | null;
  siteId?: number | null;
  locationDetails?: string | null;
  occurredAt: string;
  anonymous?: boolean;
  photos: { dataUrl: string; fileName: string }[];
}

export function listMyReports(query: ReportsQuery) {
  return apiRequest<Paginated<ReportListItem>>("/employee/reports", { query: { ...query } });
}

export async function getMyReport(id: number) {
  return (await apiRequest<{ report: ReportDetails }>(`/employee/reports/${id}`)).report;
}

export function getReportFormOptions() {
  return apiRequest<ReportFormOptions>("/employee/reports/form-options");
}

export function submitReport(report: NewReport) {
  return apiRequest<{ message: string; report: { id: number; reference: string } }>("/employee/reports", {
    method: "POST",
    body: report,
  });
}
