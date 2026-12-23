"use client";

import { useState } from "react";
import Switch from "@/src/components/ui/Switch";
import { Input, Label, Select } from "@/src/components/ui/Field";
import { useToast } from "@/src/components/providers/ToastProvider";
import { errorMessage } from "@/src/lib/api";
import { updateSettings, type CompanySettings, type SettingsResponse } from "../api";
import SettingsSection from "./SettingsSection";

export type CompanyTab = "general" | "security" | "hse";

// Réglages enregistrés par chaque onglet
const TAB_FIELDS: Record<CompanyTab, (keyof CompanySettings)[]> = {
  general: ["timezone", "locale", "dateFormat"],
  security: ["passwordMinLength", "invitationExpiryDays", "notificationsEmailEnabled"],
  hse: ["incidentReferencePrefix", "capaReferencePrefix", "allowAnonymousReporting"],
};

interface Props {
  tab: CompanyTab;
  data: SettingsResponse;
  onSaved: (settings: CompanySettings) => void;
}

export default function CompanySettingsTab({ tab, data, onSaved }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<CompanySettings>(data.settings);
  const [saving, setSaving] = useState(false);
  const { options } = data;

  const fields = TAB_FIELDS[tab];
  const dirty = fields.some((key) => form[key] !== data.settings[key]);

  function set<K extends keyof CompanySettings>(key: K, value: CompanySettings[K]) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const payload = Object.fromEntries(fields.map((key) => [key, form[key]])) as Partial<CompanySettings>;
      const { settings, message } = await updateSettings(payload);
      setForm(settings);
      onSaved(settings);
      toast.success(message);
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      {tab === "general" && (
        <SettingsSection
          title="General"
          description="Regional preferences used in reports, exports and notifications."
          withSave
          saving={saving}
          dirty={dirty}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
            <div>
              <Label htmlFor="settings-timezone">Time zone</Label>
              <Select id="settings-timezone" value={form.timezone} onChange={(e) => set("timezone", e.target.value)}>
                {options.timezones.map((tz) => (
                  <option key={tz} value={tz}>
                    {tz.replace(/_/g, " ")}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="settings-locale">Language</Label>
              <Select id="settings-locale" value={form.locale} onChange={(e) => set("locale", e.target.value)}>
                {options.locales.map((l) => (
                  <option key={l.value} value={l.value}>
                    {l.label}
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <Label htmlFor="settings-date">Date format</Label>
              <Select id="settings-date" value={form.dateFormat} onChange={(e) => set("dateFormat", e.target.value)}>
                {options.dateFormats.map((f) => (
                  <option key={f} value={f}>
                    {f}
                  </option>
                ))}
              </Select>
            </div>
          </div>
        </SettingsSection>
      )}

      {tab === "security" && (
        <SettingsSection
          title="Security & invitations"
          description="Password policy for your members and how long invitation links stay valid."
          withSave
          saving={saving}
          dirty={dirty}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <Label htmlFor="settings-password">Minimum password length</Label>
              <Input
                id="settings-password"
                type="number"
                min={8}
                max={64}
                required
                value={form.passwordMinLength}
                onChange={(e) => set("passwordMinLength", Number(e.target.value))}
              />
              <p className="mt-1 font-secondary text-xs text-grey">Between 8 and 64 characters. Applies to new passwords.</p>
            </div>
            <div>
              <Label htmlFor="settings-expiry">Invitation validity (days)</Label>
              <Input
                id="settings-expiry"
                type="number"
                min={1}
                max={30}
                required
                value={form.invitationExpiryDays}
                onChange={(e) => set("invitationExpiryDays", Number(e.target.value))}
              />
              <p className="mt-1 font-secondary text-xs text-grey">Between 1 and 30 days. Applies to new invitations.</p>
            </div>
          </div>
          <div className="mt-8 border-t border-white/15 pt-6">
            <Switch
              checked={form.notificationsEmailEnabled}
              onChange={(v) => set("notificationsEmailEnabled", v)}
              label="Email notifications"
              description={
                data.emailServiceConfigured
                  ? "Send emails (invitations, alerts) from the platform."
                  : "No email service is configured on the server yet (SMTP): invitation links are shown to you instead."
              }
            />
          </div>
        </SettingsSection>
      )}

      {tab === "hse" && (
        <SettingsSection
          title="HSE preferences"
          description="How incidents and corrective actions are referenced and reported."
          withSave
          saving={saving}
          dirty={dirty}
        >
          <div className="grid grid-cols-1 gap-6 md:grid-cols-2">
            <div>
              <Label htmlFor="settings-inc-prefix">Incident reference prefix</Label>
              <Input
                id="settings-inc-prefix"
                required
                pattern="[A-Za-z0-9]{2,10}"
                maxLength={10}
                value={form.incidentReferencePrefix}
                onChange={(e) => set("incidentReferencePrefix", e.target.value.toUpperCase())}
              />
              <p className="mt-1 font-secondary text-xs text-grey">
                Example: {form.incidentReferencePrefix || "INC"}-{new Date().getFullYear()}-0001
              </p>
            </div>
            <div>
              <Label htmlFor="settings-capa-prefix">Corrective action reference prefix</Label>
              <Input
                id="settings-capa-prefix"
                required
                pattern="[A-Za-z0-9]{2,10}"
                maxLength={10}
                value={form.capaReferencePrefix}
                onChange={(e) => set("capaReferencePrefix", e.target.value.toUpperCase())}
              />
              <p className="mt-1 font-secondary text-xs text-grey">
                Example: {form.capaReferencePrefix || "CAPA"}-{new Date().getFullYear()}-0001
              </p>
            </div>
          </div>
          <div className="mt-8 border-t border-white/15 pt-6">
            <Switch
              checked={form.allowAnonymousReporting}
              onChange={(v) => set("allowAnonymousReporting", v)}
              label="Anonymous incident reporting"
              description="Allow employees to report incidents without revealing their identity."
            />
          </div>
        </SettingsSection>
      )}
    </form>
  );
}
