import { apiRequest } from "@/src/lib/api";

export interface Company {
  id: number;
  name: string;
  industry: string;
  address: string;
  city: string | null;
  country: string;
  size: string;
  phone: string | null;
  email: string | null;
  website: string | null;
  logoUrl: string | null;
  complianceStandards: string[];
}

export interface ComplianceStandard {
  code: string;
  label: string;
}

export type CompanyUpdate = Partial<
  Pick<Company, "name" | "industry" | "address" | "country" | "phone" | "email" | "complianceStandards">
>;

export function getCompany() {
  return apiRequest<{ company: Company; complianceStandards: ComplianceStandard[] }>("/company-admin/company");
}

export function updateCompany(payload: CompanyUpdate) {
  return apiRequest<{ message: string; company: Company }>("/company-admin/company", { method: "PUT", body: payload });
}

export function uploadCompanyLogo(dataUrl: string) {
  return apiRequest<{ message: string; logoUrl: string }>("/company-admin/company/logo", {
    method: "PUT",
    body: { dataUrl },
  });
}

export function removeCompanyLogo() {
  return apiRequest<{ message: string }>("/company-admin/company/logo", { method: "DELETE" });
}
