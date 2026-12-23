import { apiRequest } from "@/src/lib/api";

export interface Department {
  id: number;
  name: string;
  description: string | null;
  userCount: number;
  head: { id: number; firstName: string | null; lastName: string | null } | null;
  createdAt: string;
}

export interface DepartmentMember {
  id: number;
  firstName: string | null;
  lastName: string | null;
  email: string;
  jobTitle: string | null;
  role: string;
  status: "active" | "suspended";
}

export async function getDepartments() {
  return (await apiRequest<{ departments: Department[] }>("/company-admin/departments")).departments;
}

export async function getDepartmentMembers(id: number) {
  return (await apiRequest<{ users: DepartmentMember[] }>(`/company-admin/departments/${id}/users`)).users;
}

export function createDepartment(payload: { name: string; description?: string }) {
  return apiRequest<{ message: string; department: { id: number; name: string } }>("/company-admin/departments", {
    method: "POST",
    body: payload,
  });
}

export function updateDepartment(id: number, payload: { name?: string; description?: string; headId?: number | null }) {
  return apiRequest<{ message: string }>(`/company-admin/departments/${id}`, { method: "PATCH", body: payload });
}

export function deleteDepartment(id: number) {
  return apiRequest<{ message: string }>(`/company-admin/departments/${id}`, { method: "DELETE" });
}
