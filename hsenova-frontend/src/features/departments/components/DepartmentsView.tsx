"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Modal from "@/src/components/ui/Modal";
import PageHeader from "@/src/components/ui/PageHeader";
import SelectableList from "@/src/components/ui/SelectableList";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { createDepartment, deleteDepartment, getDepartments, type Department } from "../api";
import DepartmentMembers from "./DepartmentMembers";
import EditDepartmentModal from "./EditDepartmentModal";

const plural = (n: number) => `${n} user${n > 1 ? "s" : ""}`;

export default function DepartmentsView() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(getDepartments);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [editing, setEditing] = useState<Department | null>(null);
  const [deleting, setDeleting] = useState<Department | null>(null);
  const [busy, setBusy] = useState(false);

  const departments = data ?? [];
  const selected = departments.find((d) => d.id === selectedId) ?? departments[0] ?? null;

  async function add(name: string) {
    try {
      const { department } = await createDepartment({ name });
      toast.success(`Department "${department.name}" created.`);
      setSelectedId(department.id);
      reload();
      return true;
    } catch (err) {
      toast.error(errorMessage(err));
      return false;
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      toast.success((await deleteDepartment(deleting.id)).message);
      if (deleting.id === selected?.id) setSelectedId(null);
      setDeleting(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  if (loading && !data) return <LoadingState label="Loading departments..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Departments" description="Manage your company departments" />

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_1.45fr]">
        <Card tone="panel" className="min-h-[540px] p-6">
          <SelectableList
            items={departments.map((d) => ({ ...d, title: d.name, subtitle: plural(d.userCount) }))}
            selectedId={selected?.id ?? null}
            onSelect={(d) => setSelectedId(d.id)}
            addPlaceholder="Department name..."
            onAdd={add}
            emptyLabel="No departments yet. Add your first one above."
            renderDetails={(department) => (
              <div className="flex flex-col gap-3 font-secondary text-xs text-white/80">
                {department.description && <p>{department.description}</p>}
                <div className="flex flex-wrap gap-2">
                  <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => setEditing(department)}>
                    Edit
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    icon={<Trash2 size={14} />}
                    onClick={() => setDeleting(department)}
                    className="text-[#FF4D4D]"
                  >
                    Delete
                  </Button>
                </div>
              </div>
            )}
          />
        </Card>

        <Card tone="panel" className="p-8 xl:p-10">
          {selected ? (
            <DepartmentMembers key={selected.id} department={selected} />
          ) : (
            <EmptyState title="Select a department" description="Its members will be listed here." />
          )}
        </Card>
      </div>

      {editing && (
        <EditDepartmentModal
          department={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast.success("Department updated.");
            reload();
          }}
        />
      )}

      <Modal
        open={Boolean(deleting)}
        title="Delete department"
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
          Delete <span className="text-white">{deleting?.name}</span>?
          {deleting && deleting.userCount > 0 && (
            <> Its {plural(deleting.userCount)} will no longer belong to any department.</>
          )}
        </p>
      </Modal>
    </div>
  );
}
