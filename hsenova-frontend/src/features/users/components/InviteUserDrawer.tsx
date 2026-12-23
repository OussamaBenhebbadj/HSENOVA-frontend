"use client";

import { useState } from "react";
import { Mail, Send } from "lucide-react";
import Drawer from "@/src/components/ui/Drawer";
import Button from "@/src/components/ui/Button";
import { Input, Label, Select, Textarea } from "@/src/components/ui/Field";
import { errorMessage } from "@/src/lib/api";
import { inviteUser, type InviteResult, type Lookups } from "../api";

interface Props {
  open: boolean;
  lookups: Lookups | null;
  onClose: () => void;
  onInvited: (result: InviteResult, email: string) => void;
}

const EMPTY = { email: "", roleId: "", departmentId: "", message: "" };

export default function InviteUserDrawer({ open, lookups, onClose, onInvited }: Props) {
  const [form, setForm] = useState(EMPTY);
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  function set<K extends keyof typeof EMPTY>(key: K, value: string) {
    setForm((f) => ({ ...f, [key]: value }));
  }

  function close() {
    setForm(EMPTY);
    setError("");
    onClose();
  }

  async function handleSubmit(e: React.FormEvent) {
    e.preventDefault();
    setError("");

    if (!form.roleId) {
      setError("Please select a role.");
      return;
    }

    setSubmitting(true);
    try {
      const result = await inviteUser({
        email: form.email.trim(),
        roleId: Number(form.roleId),
        departmentId: form.departmentId ? Number(form.departmentId) : null,
        message: form.message.trim() || undefined,
      });
      const email = form.email.trim();
      setForm(EMPTY);
      onInvited(result, email);
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <Drawer open={open} title="Invite User" onClose={close}>
      <form onSubmit={handleSubmit} className="flex flex-col gap-6">
        <div>
          <Label htmlFor="invite-email">Email</Label>
          <Input
            id="invite-email"
            type="email"
            required
            autoFocus
            icon={<Mail size={18} />}
            placeholder="user@company.com"
            value={form.email}
            onChange={(e) => set("email", e.target.value)}
          />
        </div>

        <div>
          <Label htmlFor="invite-role">Role</Label>
          <Select
            id="invite-role"
            required
            value={form.roleId}
            onChange={(e) => set("roleId", e.target.value)}
          >
            <option value="" disabled>
              Select a role
            </option>
            {lookups?.roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="invite-department">Department</Label>
          <Select
            id="invite-department"
            value={form.departmentId}
            onChange={(e) => set("departmentId", e.target.value)}
          >
            <option value="">No department</option>
            {lookups?.departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
        </div>

        <div>
          <Label htmlFor="invite-message">
            Message <span className="font-normal text-grey">(optional)</span>
          </Label>
          <Textarea
            id="invite-message"
            maxLength={1000}
            placeholder="Add a note to the invitation email..."
            value={form.message}
            onChange={(e) => set("message", e.target.value)}
          />
        </div>

        {error && (
          <p role="alert" className="font-secondary text-sm text-[#FF4D4D]">
            {error}
          </p>
        )}

        <Button type="submit" loading={submitting} icon={<Send size={16} />} className="self-end">
          Send invitation
        </Button>
      </form>
    </Drawer>
  );
}
