"use client";

import { useState } from "react";
import Modal from "@/src/components/ui/Modal";
import Button from "@/src/components/ui/Button";
import { Input, Label, Select } from "@/src/components/ui/Field";
import { errorMessage } from "@/src/lib/api";
import { fullName } from "@/src/lib/format";
import { updateUser, type Lookups, type Person } from "../api";

interface Props {
  person: Person | null;
  lookups: Lookups | null;
  isSelf: boolean;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditUserModal({ person, lookups, isSelf, onClose, onSaved }: Props) {
  if (!person) return null;
  // `key` réinitialise le formulaire à chaque utilisateur ouvert
  return (
    <EditUserForm key={person.id} person={person} lookups={lookups} isSelf={isSelf} onClose={onClose} onSaved={onSaved} />
  );
}

function EditUserForm({ person, lookups, isSelf, onClose, onSaved }: Props & { person: Person }) {
  const [roleId, setRoleId] = useState(String(person.role.id));
  const [departmentId, setDepartmentId] = useState(person.department ? String(person.department.id) : "");
  const [jobTitle, setJobTitle] = useState(person.jobTitle ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      await updateUser(person.id, {
        ...(isSelf ? {} : { roleId: Number(roleId) }),
        departmentId: departmentId ? Number(departmentId) : null,
        jobTitle: jobTitle.trim() || null,
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title={`Edit ${fullName(person.firstName, person.lastName, person.email)}`}
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="edit-role">Role</Label>
          <Select id="edit-role" value={roleId} disabled={isSelf} onChange={(e) => setRoleId(e.target.value)}>
            {lookups?.roles.map((role) => (
              <option key={role.id} value={role.id}>
                {role.name}
              </option>
            ))}
          </Select>
          {isSelf && <p className="mt-1 text-xs text-grey">You cannot change your own role.</p>}
        </div>
        <div>
          <Label htmlFor="edit-department">Department</Label>
          <Select id="edit-department" value={departmentId} onChange={(e) => setDepartmentId(e.target.value)}>
            <option value="">No department</option>
            {lookups?.departments.map((dep) => (
              <option key={dep.id} value={dep.id}>
                {dep.name}
              </option>
            ))}
          </Select>
        </div>
        <div>
          <Label htmlFor="edit-job">Job title</Label>
          <Input id="edit-job" value={jobTitle} maxLength={100} onChange={(e) => setJobTitle(e.target.value)} />
        </div>
        {error && <p className="text-sm text-[#FF4D4D]">{error}</p>}
      </div>
    </Modal>
  );
}
