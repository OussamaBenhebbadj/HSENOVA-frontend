"use client";

import { useState } from "react";
import Drawer from "@/src/components/ui/Drawer";
import Button from "@/src/components/ui/Button";
import { Input, Label, Select } from "@/src/components/ui/Field";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { fullName } from "@/src/lib/format";
import { listUsers } from "@/src/features/users/api";
import { createSite, updateSite, type Site, type SiteDetails } from "../api";

const SITE_TYPES = ["Usine", "Chantier", "Bureau", "Entrepôt", "Laboratoire", "Plateforme"];

// Responsables possibles : utilisateurs actifs de l'entreprise
const fetchManagers = () => listUsers({ status: "active", limit: 100 });

interface Props {
  site: Site | null; // null = création
  onClose: () => void;
  onSaved: (site: SiteDetails, created: boolean) => void;
}

function toForm(site: Site | null) {
  return {
    name: site?.name ?? "",
    code: site?.code ?? "",
    type: site?.type ?? "",
    address: site?.address ?? "",
    city: site?.city ?? "",
    country: site?.country ?? "",
    latitude: site?.latitude != null ? String(site.latitude) : "",
    longitude: site?.longitude != null ? String(site.longitude) : "",
    managerId: site?.manager ? String(site.manager.id) : "",
  };
}

export default function SiteFormDrawer({ site, onClose, onSaved }: Props) {
  const [form, setForm] = useState(() => toForm(site));
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const { data: managers } = useApi(fetchManagers);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  const coordinate = (value: string) => (value.trim() === "" ? null : Number(value));

  async function submit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    const latitude = coordinate(form.latitude);
    const longitude = coordinate(form.longitude);
    if ((latitude === null) !== (longitude === null)) {
      setError("Enter both latitude and longitude, or leave both empty.");
      return;
    }

    setSaving(true);
    try {
      const payload = {
        name: form.name.trim(),
        code: form.code.trim() || null,
        type: form.type.trim() || null,
        address: form.address.trim() || null,
        city: form.city.trim() || null,
        country: form.country.trim() || null,
        latitude,
        longitude,
        managerId: form.managerId ? Number(form.managerId) : null,
      };
      const result = site ? await updateSite(site.id, payload) : await createSite(payload);
      onSaved(result.site, !site);
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Drawer open title={site ? "Edit site" : "Add site"} onClose={onClose}>
      <form onSubmit={submit} className="flex flex-col gap-5">
        <div>
          <Label htmlFor="site-name">Site name</Label>
          <Input id="site-name" required minLength={2} maxLength={150} autoFocus value={form.name} onChange={(e) => set("name", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="site-code">Code</Label>
            <Input id="site-code" maxLength={30} placeholder="LYO" value={form.code} onChange={(e) => set("code", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="site-type">Type</Label>
            <Input id="site-type" list="site-types" maxLength={50} value={form.type} onChange={(e) => set("type", e.target.value)} />
            <datalist id="site-types">
              {SITE_TYPES.map((t) => (
                <option key={t} value={t} />
              ))}
            </datalist>
          </div>
        </div>

        <div>
          <Label htmlFor="site-address">Address</Label>
          <Input id="site-address" maxLength={255} value={form.address} onChange={(e) => set("address", e.target.value)} />
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="site-city">City</Label>
            <Input id="site-city" maxLength={100} value={form.city} onChange={(e) => set("city", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="site-country">Country</Label>
            <Input id="site-country" maxLength={100} value={form.country} onChange={(e) => set("country", e.target.value)} />
          </div>
        </div>

        <div className="grid grid-cols-2 gap-4">
          <div>
            <Label htmlFor="site-lat">Latitude</Label>
            <Input id="site-lat" type="number" step="any" min={-90} max={90} placeholder="45.7272" value={form.latitude} onChange={(e) => set("latitude", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="site-lng">Longitude</Label>
            <Input id="site-lng" type="number" step="any" min={-180} max={180} placeholder="4.8320" value={form.longitude} onChange={(e) => set("longitude", e.target.value)} />
          </div>
        </div>

        <div>
          <Label htmlFor="site-manager">Site manager</Label>
          <Select id="site-manager" value={form.managerId} onChange={(e) => set("managerId", e.target.value)}>
            <option value="">No manager</option>
            {managers?.items
              .filter((p) => p.kind === "user")
              .map((p) => (
                <option key={p.id} value={p.id}>
                  {fullName(p.firstName, p.lastName, p.email)} · {p.role.name}
                </option>
              ))}
          </Select>
        </div>

        {error && (
          <p role="alert" className="font-secondary text-sm text-[#FF4D4D]">
            {error}
          </p>
        )}

        <Button type="submit" loading={saving} className="self-end">
          {site ? "Save changes" : "Create site"}
        </Button>
      </form>
    </Drawer>
  );
}
