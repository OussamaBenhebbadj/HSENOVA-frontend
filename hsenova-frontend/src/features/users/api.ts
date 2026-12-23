import { apiRequest } from "@/src/lib/api";
import type { Paginated } from "@/src/features/activity/types";

export type PersonStatus = "active" | "suspended" | "pending";

export interface Person {
  kind: "user" | "invitation";
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  jobTitle: string | null;
  phone: string | null;
  department: { id: number; name: string } | null;
  site: { id: number; name: string } | null;
  role: { id: number; name: string };
  status: PersonStatus;
  lastLoginAt: string | null;
  createdAt: string;
  expiresAt: string | null;
}

export interface UsersQuery {
  search?: string;
  roleId?: number;
  departmentId?: number;
  status?: PersonStatus | "all";
  page?: number;
  limit?: number;
}

export interface Option {
  id: number;
  name: string;
}

export interface Lookups {
  roles: (Option & { isSystem: boolean })[];
  departments: Option[];
  sites: Option[];
}

export interface InvitePayload {
  email: string;
  roleId: number;
  departmentId?: number | null;
  message?: string;
}

/** Réponse d'invitation : inviteUrl est présent quand aucun e-mail n'a pu être envoyé */
export interface InviteResult {
  message: string;
  emailSent: boolean;
  inviteUrl?: string;
}

export interface UpdateUserPayload {
  roleId?: number;
  departmentId?: number | null;
  jobTitle?: string | null;
}

export function listUsers(query: UsersQuery) {
  return apiRequest<Paginated<Person>>("/company-admin/users", {
    query: { ...query },
  });
}

export function getLookups() {
  return apiRequest<Lookups>("/company-admin/users/lookups");
}

export function inviteUser(payload: InvitePayload) {
  return apiRequest<InviteResult>("/company-admin/invitations", { method: "POST", body: payload });
}

export function resendInvitation(id: number) {
  return apiRequest<InviteResult>(`/company-admin/invitations/${id}/resend`, { method: "POST" });
}

export function revokeInvitation(id: number) {
  return apiRequest<{ message: string }>(`/company-admin/invitations/${id}`, { method: "DELETE" });
}

export function updateUser(id: number, payload: UpdateUserPayload) {
  return apiRequest<{ message: string }>(`/company-admin/users/${id}`, { method: "PATCH", body: payload });
}

export function setUserStatus(id: number, isActive: boolean) {
  return apiRequest<{ message: string }>(`/company-admin/users/${id}/status`, {
    method: "PATCH",
    body: { isActive },
  });
}

/* ---- Acceptation d'invitation (pages publiques) ---- */

export interface InvitationDetails {
  email: string;
  firstName: string | null;
  lastName: string | null;
  companyName: string;
  role: string;
  expiresAt: string;
  passwordMinLength: number;
}

export async function getInvitation(token: string) {
  const data = await apiRequest<{ invitation: InvitationDetails }>(`/invitations/${token}`, { auth: false });
  return data.invitation;
}

export function acceptInvitation(payload: { token: string; firstName: string; lastName: string; password: string }) {
  return apiRequest<{
    message: string;
    token: string;
    user: { id: number; role: string; firstName: string };
  }>("/invitations/accept", { method: "POST", body: payload, auth: false });
}
