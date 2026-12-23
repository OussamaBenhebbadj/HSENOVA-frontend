"use client";

import { useCallback, useState } from "react";
import Modal from "@/src/components/ui/Modal";
import Button from "@/src/components/ui/Button";
import { Input, Label, Select, Textarea } from "@/src/components/ui/Field";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { fullName } from "@/src/lib/format";
import { getDepartmentMembers, updateDepartment, type Department } from "../api";

interface Props {
  department: Department;
  onClose: () => void;
  onSaved: () => void;
}

export default function EditDepartmentModal({ department, onClose, onSaved }: Props) {
  const [name, setName] = useState(department.name);
  const [description, setDescription] = useState(department.description ?? "");
  const [headId, setHeadId] = useState(department.head ? String(department.head.id) : "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  // Le responsable est choisi parmi les membres du département
  const fetcher = useCallback(() => getDepartmentMembers(department.id), [department.id]);
  const { data: members } = useApi(fetcher);

  async function save() {
    setSaving(true);
    setError("");
    try {
      await updateDepartment(department.id, {
        name: name.trim(),
        description: description.trim(),
        headId: headId ? Number(headId) : null,
      });
      onSaved();
    } catch (err) {
      setError(errorMessage(err));
      setSaving(false);
    }
  }

  return (
    <Modal
      open
      title="Edit department"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} disabled={name.trim().length < 2} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="dep-name">Name</Label>
          <Input id="dep-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="dep-description">Description</Label>
          <Textarea
            id="dep-description"
            value={description}
            maxLength={500}
            onChange={(e) => setDescription(e.target.value)}
            className="min-h-20"
          />
        </div>
        <div>
          <Label htmlFor="dep-head">Head of department</Label>
          <Select id="dep-head" value={headId} onChange={(e) => setHeadId(e.target.value)}>
            <option value="">No head</option>
            {members?.map((m) => (
              <option key={m.id} value={m.id}>
                {fullName(m.firstName, m.lastName, m.email)}
              </option>
            ))}
          </Select>
        </div>
        {error && <p className="text-sm text-[#FF4D4D]">{error}</p>}
      </div>
    </Modal>
  );
}
