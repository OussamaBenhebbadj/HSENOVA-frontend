import { apiRequest } from "@/src/lib/api";

export interface CompanySettings {
  timezone: string;
  locale: string;
  dateFormat: string;
  invitationExpiryDays: number;
  passwordMinLength: number;
  incidentReferencePrefix: string;
  capaReferencePrefix: string;
  allowAnonymousReporting: boolean;
  notificationsEmailEnabled: boolean;
}

export interface SettingsOptions {
  locales: { value: string; label: string }[];
  dateFormats: string[];
  timezones: string[];
}

export interface SettingsResponse {
  settings: CompanySettings;
  options: SettingsOptions;
  emailServiceConfigured: boolean;
}

export function getSettings() {
  return apiRequest<SettingsResponse>("/company-admin/settings");
}

export function updateSettings(payload: Partial<CompanySettings>) {
  return apiRequest<{ message: string; settings: CompanySettings }>("/company-admin/settings", {
    method: "PUT",
    body: payload,
  });
}

/* ---- Mon compte ---- */

export interface Profile {
  id: number;
  email: string;
  firstName: string | null;
  lastName: string | null;
  phone: string | null;
  jobTitle: string | null;
  role: string;
  department: string | null;
  site: string | null;
  companyName: string | null;
  lastLoginAt: string | null;
}

export async function getProfile() {
  return (await apiRequest<{ profile: Profile }>("/account/profile")).profile;
}

export function updateProfile(payload: { firstName?: string; lastName?: string; phone?: string | null; jobTitle?: string | null }) {
  return apiRequest<{ message: string; profile: Profile }>("/account/profile", { method: "PATCH", body: payload });
}

export function changePassword(payload: { currentPassword: string; newPassword: string }) {
  return apiRequest<{ message: string }>("/account/password", { method: "PUT", body: payload });
}
