import { apiRequest } from "@/src/lib/api";

export type PermissionAction = "create" | "edit" | "delete" | "view";

export interface Role {
  id: number;
  name: string;
  description: string | null;
  isSystem: boolean;
  userCount: number;
  permissions: string[];
}

export interface PermissionModule {
  module: string;
  label: string;
  /** code de la permission, ou null si l'action n'existe pas pour ce module */
  actions: Record<PermissionAction, string | null>;
}

export function getRoles() {
  return apiRequest<{ roles: Role[]; catalog: PermissionModule[] }>("/company-admin/roles");
}

export function createRole(payload: { name: string; description?: string; copyFromRoleId?: number }) {
  return apiRequest<{ message: string; role: { id: number; name: string } }>("/company-admin/roles", {
    method: "POST",
    body: payload,
  });
}

export function updateRole(id: number, payload: { name?: string; description?: string }) {
  return apiRequest<{ message: string }>(`/company-admin/roles/${id}`, { method: "PATCH", body: payload });
}

export function saveRolePermissions(id: number, permissions: string[]) {
  return apiRequest<{ message: string }>(`/company-admin/roles/${id}/permissions`, {
    method: "PUT",
    body: { permissions },
  });
}

export function deleteRole(id: number) {
  return apiRequest<{ message: string }>(`/company-admin/roles/${id}`, { method: "DELETE" });
}
