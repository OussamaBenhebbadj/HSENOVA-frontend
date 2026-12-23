import { apiRequest } from "@/src/lib/api";

export type RiskLevel = "low" | "medium" | "high" | "critical";

export interface Zone {
  id: number;
  name: string;
  description: string | null;
  riskLevel: RiskLevel | null;
  isActive: boolean;
  userCount: number;
}

export interface Site {
  id: number;
  name: string;
  code: string | null;
  type: string | null;
  address: string | null;
  city: string | null;
  country: string | null;
  latitude: number | null;
  longitude: number | null;
  isActive: boolean;
  userCount: number;
  zoneCount: number;
  manager: { id: number; firstName: string | null; lastName: string | null } | null;
  createdAt: string;
}

export interface SiteDetails extends Site {
  zones: Zone[];
}

export interface SitePayload {
  name?: string;
  code?: string | null;
  type?: string | null;
  address?: string | null;
  city?: string | null;
  country?: string | null;
  latitude?: number | null;
  longitude?: number | null;
  managerId?: number | null;
  isActive?: boolean;
}

export interface ZonePayload {
  name?: string;
  description?: string | null;
  riskLevel?: RiskLevel | null;
}

export async function getSites() {
  return (await apiRequest<{ sites: Site[] }>("/company-admin/sites")).sites;
}

export async function getSite(id: number) {
  return (await apiRequest<{ site: SiteDetails }>(`/company-admin/sites/${id}`)).site;
}

export function createSite(payload: SitePayload) {
  return apiRequest<{ message: string; site: SiteDetails }>("/company-admin/sites", { method: "POST", body: payload });
}

export function updateSite(id: number, payload: SitePayload) {
  return apiRequest<{ message: string; site: SiteDetails }>(`/company-admin/sites/${id}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteSite(id: number) {
  return apiRequest<{ message: string }>(`/company-admin/sites/${id}`, { method: "DELETE" });
}

export function createZone(siteId: number, payload: ZonePayload) {
  return apiRequest<{ message: string; zone: Zone }>(`/company-admin/sites/${siteId}/zones`, {
    method: "POST",
    body: payload,
  });
}

export function updateZone(siteId: number, zoneId: number, payload: ZonePayload) {
  return apiRequest<{ message: string; zone: Zone }>(`/company-admin/sites/${siteId}/zones/${zoneId}`, {
    method: "PATCH",
    body: payload,
  });
}

export function deleteZone(siteId: number, zoneId: number) {
  return apiRequest<{ message: string }>(`/company-admin/sites/${siteId}/zones/${zoneId}`, { method: "DELETE" });
}
