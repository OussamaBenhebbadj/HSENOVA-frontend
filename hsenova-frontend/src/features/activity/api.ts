import { apiRequest } from "@/src/lib/api";
import type { Activity, Paginated } from "./types";

export function listActivities(page = 1, limit = 20) {
  return apiRequest<Paginated<Activity>>("/company-admin/activity", { query: { page, limit } });
}
