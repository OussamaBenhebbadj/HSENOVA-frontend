"use client";

import { useState } from "react";
import { Save } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import PageHeader from "@/src/components/ui/PageHeader";
import { Checkbox, Input, Label } from "@/src/components/ui/Field";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { getCompany, updateCompany, type Company, type ComplianceStandard } from "../api";
import LogoUploader from "./LogoUploader";

// Suggestions (mêmes valeurs que le formulaire d'inscription), saisie libre possible
const INDUSTRIES = ["Construction", "Manufacturing", "Energy", "Oil & Gas", "Healthcare", "Mining", "Transport & Logistics", "Chemicals"];

type FormState = {
  name: string;
  industry: string;
  address: string;
  country: string;
  email: string;
  phone: string;
  complianceStandards: string[];
};

function toForm(company: Company): FormState {
  return {
    name: company.name,
    industry: company.industry,
    address: company.address ?? "",
    country: company.country,
    email: company.email ?? "",
    phone: company.phone ?? "",
    complianceStandards: company.complianceStandards ?? [],
  };
}

export default function CompanyProfileView() {
  const { data, loading, error, reload } = useApi(getCompany);

  if (loading && !data) return <LoadingState label="Loading company profile..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return <CompanyForm key={data.company.id} company={data.company} standards={data.complianceStandards} />;
}

function CompanyForm({ company, standards }: { company: Company; standards: ComplianceStandard[] }) {
  const toast = useToast();
  const { refresh: refreshCurrentUser } = useCurrentUser();
  const [saved, setSaved] = useState<FormState>(() => toForm(company));
  const [form, setForm] = useState<FormState>(() => toForm(company));
  const [logoUrl, setLogoUrl] = useState(company.logoUrl);
  const [saving, setSaving] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  function set<K extends keyof FormState>(key: K, value: FormState[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function toggleStandard(code: string, checked: boolean) {
    set(
      "complianceStandards",
      checked ? [...form.complianceStandards, code] : form.complianceStandards.filter((c) => c !== code)
    );
  }

  async function save(e?: React.FormEvent) {
    e?.preventDefault();
    setSaving(true);
    setErrors([]);
    try {
      const { company: updated, message } = await updateCompany({
        name: form.name.trim(),
        industry: form.industry.trim(),
        address: form.address.trim(),
        country: form.country.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        complianceStandards: form.complianceStandards,
      });
      const next = toForm(updated);
      setSaved(next);
      setForm(next);
      toast.success(message);
      // Met à jour "Workspace - <nom>" dans l'en-tête
      await refreshCurrentUser();
    } catch (err) {
      setErrors([errorMessage(err)]);
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save} className="flex flex-col gap-8">
      <PageHeader
        title="Company profile"
        description="Information used across reports, certificates and notifications."
        action={
          <Button type="submit" size="lg" loading={saving} disabled={!dirty} icon={<Save size={20} />} className="min-w-56">
            Save changes
          </Button>
        }
      />

      <Card tone="panel" className="p-6 lg:p-8">
        <h2 className="font-secondary text-lg font-semibold text-white">Company Details</h2>

        <div className="mt-6">
          <LogoUploader logoUrl={logoUrl} onChange={setLogoUrl} />
        </div>

        <div className="mt-10 grid grid-cols-1 gap-x-10 gap-y-6 md:grid-cols-2 xl:grid-cols-3">
          <div>
            <Label htmlFor="company-name">Company name</Label>
            <Input id="company-name" required minLength={2} maxLength={255} value={form.name} onChange={(e) => set("name", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="company-industry">Industry</Label>
            <Input
              id="company-industry"
              required
              list="industry-options"
              maxLength={100}
              value={form.industry}
              onChange={(e) => set("industry", e.target.value)}
            />
            <datalist id="industry-options">
              {INDUSTRIES.map((i) => (
                <option key={i} value={i} />
              ))}
            </datalist>
          </div>
          <div>
            <Label htmlFor="company-address">Address</Label>
            <Input id="company-address" maxLength={255} value={form.address} onChange={(e) => set("address", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="company-country">Country</Label>
            <Input id="company-country" required maxLength={100} value={form.country} onChange={(e) => set("country", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="company-email">Email</Label>
            <Input id="company-email" type="email" maxLength={255} value={form.email} onChange={(e) => set("email", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="company-phone">Phone</Label>
            <Input id="company-phone" type="tel" maxLength={30} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
        </div>

        <h2 className="mt-12 font-secondary text-lg font-semibold text-white">Compliance standards</h2>
        <ul className="mt-4 max-w-2xl">
          {standards.map((standard) => (
            <li key={standard.code} className="border-b border-white/30 py-4">
              <Checkbox
                checked={form.complianceStandards.includes(standard.code)}
                onChange={(checked) => toggleStandard(standard.code, checked)}
                label={<span className="text-base">{standard.label}</span>}
              />
            </li>
          ))}
        </ul>

        {errors.length > 0 && (
          <p role="alert" className="mt-6 font-secondary text-sm text-[#FF4D4D]">
            {errors.join(" ")}
          </p>
        )}
      </Card>
    </form>
  );
}
