"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, Lock, Pencil, Save, Trash2 } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Modal from "@/src/components/ui/Modal";
import PageHeader from "@/src/components/ui/PageHeader";
import SelectableList from "@/src/components/ui/SelectableList";
import { Input, Label } from "@/src/components/ui/Field";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { createRole, deleteRole, getRoles, saveRolePermissions, updateRole, type Role } from "../api";
import PermissionMatrix from "./PermissionMatrix";

const plural = (n: number, word: string) => `${n} ${word}${n > 1 ? "s" : ""}`;

export default function RolesView() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(getRoles);

  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [draft, setDraft] = useState<Set<string>>(new Set());
  const [saving, setSaving] = useState(false);
  const [renaming, setRenaming] = useState<Role | null>(null);
  const [newName, setNewName] = useState("");
  const [deleting, setDeleting] = useState<Role | null>(null);
  const [busy, setBusy] = useState(false);

  const roles = useMemo(() => data?.roles ?? [], [data]);
  const selected = roles.find((r) => r.id === selectedId) ?? roles[0] ?? null;

  // Copie de travail des permissions du rôle affiché
  const [syncedFor, setSyncedFor] = useState<string>("");
  const syncKey = selected ? `${selected.id}:${selected.permissions.join(",")}` : "";
  if (syncKey !== syncedFor) {
    setSyncedFor(syncKey);
    setDraft(new Set(selected?.permissions ?? []));
  }

  const dirty =
    selected !== null &&
    (draft.size !== selected.permissions.length || selected.permissions.some((p) => !draft.has(p)));

  // Prévient la perte de modifications non enregistrées en quittant la page
  useEffect(() => {
    if (!dirty) return;
    const warn = (e: BeforeUnloadEvent) => e.preventDefault();
    window.addEventListener("beforeunload", warn);
    return () => window.removeEventListener("beforeunload", warn);
  }, [dirty]);

  function select(role: Role) {
    if (role.id === selected?.id) return;
    if (dirty && !window.confirm("You have unsaved changes. Discard them?")) return;
    setSelectedId(role.id);
  }

  async function add(name: string) {
    try {
      const { role } = await createRole({ name });
      toast.success(`Role "${role.name}" created.`);
      setSelectedId(role.id);
      reload();
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    }
  }

  async function duplicate(role: Role) {
    try {
      const { role: created } = await createRole({ name: `${role.name} (copy)`.slice(0, 50), copyFromRoleId: role.id });
      toast.success(`Role "${created.name}" created from ${role.name}.`);
      setSelectedId(created.id);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    }
  }

  async function save() {
    if (!selected) return;
    setSaving(true);
    try {
      toast.success((await saveRolePermissions(selected.id, [...draft])).message);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setSaving(false);
    }
  }

  async function confirmRename() {
    if (!renaming) return;
    setBusy(true);
    try {
      await updateRole(renaming.id, { name: newName.trim() });
      toast.success("Role renamed.");
      setRenaming(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      toast.success((await deleteRole(deleting.id)).message);
      if (deleting.id === selected?.id) setSelectedId(null);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) return <LoadingState label="Loading roles..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Roles & Permissions" description="Control what each role can see and do across the workspace." />

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_1.45fr]">
        <Card tone="panel" className="min-h-[540px] p-6">
          <SelectableList
            items={roles.map((role) => ({
              ...role,
              title: role.name,
              subtitle: plural(role.userCount, "user"),
              badge: role.isSystem ? <Lock size={12} className="text-grey" aria-label="System role" /> : undefined,
            }))}
            selectedId={selected?.id ?? null}
            onSelect={select}
            addPlaceholder="Role name..."
            onAdd={add}
            renderDetails={(role) => (
              <div className="flex flex-col gap-3 font-secondary text-xs text-white/80">
                {role.description && <p>{role.description}</p>}
                {role.isSystem && <p>System role shared by every workspace: duplicate it to customise permissions.</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" icon={<Copy size={14} />} onClick={() => duplicate(role)}>
                    Duplicate
                  </Button>
                  {!role.isSystem && (
                    <>
                      <Button
                        size="sm"
                        variant="secondary"
                        icon={<Pencil size={14} />}
                        onClick={() => {
                          setRenaming(role);
                          setNewName(role.name);
                        }}
                      >
                        Rename
                      </Button>
                      <Button size="sm" variant="secondary" icon={<Trash2 size={14} />} onClick={() => setDeleting(role)} className="text-[#FF4D4D]">
                        Delete
                      </Button>
                    </>
                  )}
                </div>
              </div>
            )}
          />
        </Card>

        {selected && (
          <Card tone="panel" className="p-8 xl:p-10">
            <div className="flex flex-wrap items-start justify-between gap-4">
              <div>
                <h2 className="flex items-center gap-2 font-primary text-xl font-bold text-white">
                  {selected.name}
                  {selected.isSystem && <Lock size={16} className="text-grey" aria-label="System role" />}
                </h2>
                <p className="mt-1 font-secondary text-base text-white">
                  {plural(selected.userCount, "user")} currently {selected.userCount > 1 ? "have" : "has"} this role.
                </p>
              </div>
              {selected.isSystem ? (
                <Button variant="secondary" icon={<Copy size={16} />} onClick={() => duplicate(selected)}>
                  Duplicate to customise
                </Button>
              ) : (
                <Button icon={<Save size={16} />} loading={saving} disabled={!dirty} onClick={save}>
                  Save changes
                </Button>
              )}
            </div>

            {selected.isSystem && (
              <p className="mt-4 rounded-lg border border-[#56616A] bg-[#09131D] px-4 py-3 font-secondary text-xs text-grey">
                System roles are shared by every workspace and cannot be edited. Duplicate this role to create a custom
                version you can adjust.
              </p>
            )}

            <div className="mt-8">
              <PermissionMatrix
                catalog={data?.catalog ?? []}
                selected={draft}
                readOnly={selected.isSystem}
                onToggle={(code, checked) =>
                  setDraft((current) => {
                    const next = new Set(current);
                    if (checked) next.add(code);
                    else next.delete(code);
                    return next;
                  })
                }
              />
            </div>
          </Card>
        )}
      </div>

      <Modal
        open={Boolean(renaming)}
        title="Rename role"
        onClose={() => setRenaming(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setRenaming(null)}>
              Cancel
            </Button>
            <Button loading={busy} disabled={newName.trim().length < 2} onClick={confirmRename}>
              Save
            </Button>
          </>
        }
      >
        <Label htmlFor="role-name">Role name</Label>
        <Input id="role-name" value={newName} maxLength={50} onChange={(e) => setNewName(e.target.value)} />
      </Modal>

      <Modal
        open={Boolean(deleting)}
        title="Delete role"
        onClose={() => setDeleting(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setDeleting(null)}>
              Cancel
            </Button>
            <Button variant="danger" loading={busy} onClick={confirmDelete}>
              Delete
            </Button>
          </>
        }
      >
        <p className="text-grey">
          Delete the role <span className="text-white">{deleting?.name}</span>? Users must be moved to another role first.
        </p>
      </Modal>
    </div>
  );
}
