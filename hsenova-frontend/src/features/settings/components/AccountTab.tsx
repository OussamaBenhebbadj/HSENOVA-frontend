"use client";

import { useState } from "react";
import { Eye, EyeOff } from "lucide-react";
import { Input, Label } from "@/src/components/ui/Field";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { changePassword, getProfile, updateProfile, type Profile } from "../api";
import SettingsSection from "./SettingsSection";

export default function AccountTab() {
  const { data, loading, error, reload } = useApi(getProfile);

  if (loading && !data) return <LoadingState />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;
  if (!data) return null;

  return (
    <div className="flex flex-col gap-6">
      <ProfileForm profile={data} />
      <PasswordForm />
    </div>
  );
}

function ReadOnly({ label, value }: { label: string; value: string | null }) {
  return (
    <div>
      <p className="mb-2 font-secondary text-sm font-medium text-white">{label}</p>
      <p className="flex h-11 items-center rounded-lg border border-white/10 bg-white/5 px-4 font-secondary text-sm text-grey">
        {value || "—"}
      </p>
    </div>
  );
}

function ProfileForm({ profile }: { profile: Profile }) {
  const toast = useToast();
  const { refresh } = useCurrentUser();
  const initial = {
    firstName: profile.firstName ?? "",
    lastName: profile.lastName ?? "",
    phone: profile.phone ?? "",
    jobTitle: profile.jobTitle ?? "",
  };
  const [saved, setSaved] = useState(initial);
  const [form, setForm] = useState(initial);
  const [saving, setSaving] = useState(false);
  const dirty = JSON.stringify(form) !== JSON.stringify(saved);

  function set(key: keyof typeof form, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setSaving(true);
    try {
      const { message } = await updateProfile({
        firstName: form.firstName.trim(),
        lastName: form.lastName.trim(),
        phone: form.phone.trim() || null,
        jobTitle: form.jobTitle.trim() || null,
      });
      setSaved(form);
      toast.success(message);
      await refresh(); // met à jour "Good Morning, <prénom>"
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={save}>
      <SettingsSection title="My profile" description="Your personal information, visible to your colleagues." withSave saving={saving} dirty={dirty}>
        <div className="grid grid-cols-1 gap-6 md:grid-cols-2 xl:grid-cols-3">
          <div>
            <Label htmlFor="profile-first">First name</Label>
            <Input id="profile-first" required maxLength={100} value={form.firstName} onChange={(e) => set("firstName", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="profile-last">Last name</Label>
            <Input id="profile-last" required maxLength={100} value={form.lastName} onChange={(e) => set("lastName", e.target.value)} />
          </div>
          <ReadOnly label="Email" value={profile.email} />
          <div>
            <Label htmlFor="profile-phone">Phone</Label>
            <Input id="profile-phone" type="tel" maxLength={30} value={form.phone} onChange={(e) => set("phone", e.target.value)} />
          </div>
          <div>
            <Label htmlFor="profile-job">Job title</Label>
            <Input id="profile-job" maxLength={100} value={form.jobTitle} onChange={(e) => set("jobTitle", e.target.value)} />
          </div>
          <ReadOnly label="Role" value={profile.role} />
          <ReadOnly label="Department" value={profile.department} />
          <ReadOnly label="Site" value={profile.site} />
        </div>
      </SettingsSection>
    </form>
  );
}

function PasswordForm() {
  const toast = useToast();
  const [current, setCurrent] = useState("");
  const [next, setNext] = useState("");
  const [confirm, setConfirm] = useState("");
  const [show, setShow] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save(e: React.FormEvent) {
    e.preventDefault();
    setError("");
    if (next !== confirm) {
      setError("The new passwords do not match.");
      return;
    }
    setSaving(true);
    try {
      toast.success((await changePassword({ currentPassword: current, newPassword: next })).message);
      setCurrent("");
      setNext("");
      setConfirm("");
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  const type = show ? "text" : "password";

  return (
    <form onSubmit={save}>
      <SettingsSection
        title="Change password"
        description="Use at least the minimum length defined by your company."
        withSave
        saving={saving}
        dirty={Boolean(current && next && confirm)}
        saveLabel="Update password"
      >
        <div className="grid grid-cols-1 gap-6 md:grid-cols-3">
          <div>
            <Label htmlFor="pwd-current">Current password</Label>
            <Input id="pwd-current" type={type} autoComplete="current-password" required value={current} onChange={(e) => setCurrent(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="pwd-new">New password</Label>
            <Input id="pwd-new" type={type} autoComplete="new-password" required minLength={8} value={next} onChange={(e) => setNext(e.target.value)} />
          </div>
          <div>
            <Label htmlFor="pwd-confirm">Confirm new password</Label>
            <Input id="pwd-confirm" type={type} autoComplete="new-password" required value={confirm} onChange={(e) => setConfirm(e.target.value)} />
          </div>
        </div>
        <button
          type="button"
          onClick={() => setShow((v) => !v)}
          className="mt-4 inline-flex items-center gap-2 font-secondary text-sm text-grey hover:text-white"
        >
          {show ? <EyeOff size={16} /> : <Eye size={16} />}
          {show ? "Hide passwords" : "Show passwords"}
        </button>
        {error && (
          <p role="alert" className="mt-4 font-secondary text-sm text-[#FF4D4D]">
            {error}
          </p>
        )}
      </SettingsSection>
    </form>
  );
}
