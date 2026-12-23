"use client";

import { useState } from "react";
import { Pencil, Trash2 } from "lucide-react";
import Button from "@/src/components/ui/Button";
import Modal from "@/src/components/ui/Modal";
import { Input, Label, Select, Textarea } from "@/src/components/ui/Field";
import { useToast } from "@/src/components/providers/ToastProvider";
import { errorMessage } from "@/src/lib/api";
import { createZone, deleteZone, updateZone, type RiskLevel, type Zone } from "../api";
import RiskBadge, { RISK_LEVELS } from "./RiskBadge";

interface Props {
  siteId: number;
  zones: Zone[];
  onChanged: () => void;
}

/** Zones d'un site : ajout rapide, modification, suppression */
export default function ZonesSection({ siteId, zones, onChanged }: Props) {
  const toast = useToast();
  const [name, setName] = useState("");
  const [riskLevel, setRiskLevel] = useState<RiskLevel | "">("");
  const [adding, setAdding] = useState(false);
  const [editing, setEditing] = useState<Zone | null>(null);
  const [deleting, setDeleting] = useState<Zone | null>(null);
  const [busy, setBusy] = useState(false);

  async function add(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    try {
      await createZone(siteId, { name: name.trim(), riskLevel: riskLevel || null });
      toast.success(`Zone "${name.trim()}" added.`);
      setName("");
      setRiskLevel("");
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setAdding(false);
    }
  }

  async function confirmDelete() {
    if (!deleting) return;
    setBusy(true);
    try {
      toast.success((await deleteZone(siteId, deleting.id)).message);
      setDeleting(null);
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  return (
    <section className="mt-10">
      <h3 className="font-primary text-lg font-bold text-white">Zones</h3>
      <p className="mt-1 font-secondary text-sm text-grey">Areas of the site used to locate incidents, risks and inspections.</p>

      <form onSubmit={add} className="mt-4 flex flex-wrap gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Zone name..."
          aria-label="Zone name"
          maxLength={100}
          className="h-11 min-w-48 flex-1 rounded-lg border border-primary/50 bg-transparent px-4 font-secondary text-sm text-white outline-none placeholder:text-white/80 focus:border-primary"
        />
        <Select aria-label="Risk level" value={riskLevel} onChange={(e) => setRiskLevel(e.target.value as RiskLevel | "")} className="w-44">
          <option value="">Risk level</option>
          {RISK_LEVELS.map((r) => (
            <option key={r.value} value={r.value}>
              {r.label}
            </option>
          ))}
        </Select>
        <Button type="submit" loading={adding} className="h-11 min-w-28 text-base">
          + Add
        </Button>
      </form>

      {zones.length === 0 ? (
        <p className="py-8 text-center font-secondary text-sm text-grey">No zones yet.</p>
      ) : (
        <ul className="mt-4">
          {zones.map((zone) => (
            <li key={zone.id} className="flex flex-wrap items-center gap-4 border-b border-white/15 py-4">
              <div className="min-w-0 flex-1 font-secondary">
                <p className="text-base text-white">{zone.name}</p>
                <p className="truncate text-sm text-white/70">
                  {zone.description || "No description"} · {zone.userCount} user{zone.userCount === 1 ? "" : "s"}
                </p>
              </div>
              <RiskBadge level={zone.riskLevel} />
              <div className="flex gap-1">
                <button
                  type="button"
                  aria-label={`Edit zone ${zone.name}`}
                  onClick={() => setEditing(zone)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/10"
                >
                  <Pencil size={16} />
                </button>
                <button
                  type="button"
                  aria-label={`Delete zone ${zone.name}`}
                  onClick={() => setDeleting(zone)}
                  className="flex h-8 w-8 items-center justify-center rounded-md text-[#FF4D4D] hover:bg-white/10"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      )}

      {editing && (
        <EditZoneModal
          key={editing.id}
          siteId={siteId}
          zone={editing}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            toast.success("Zone updated.");
            onChanged();
          }}
        />
      )}

      <Modal
        open={Boolean(deleting)}
        title="Delete zone"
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
          Delete <span className="text-white">{deleting?.name}</span>? Records located in this zone will keep their site but
          lose the zone.
        </p>
      </Modal>
    </section>
  );
}

function EditZoneModal({
  siteId,
  zone,
  onClose,
  onSaved,
}: {
  siteId: number;
  zone: Zone;
  onClose: () => void;
  onSaved: () => void;
}) {
  const [name, setName] = useState(zone.name);
  const [description, setDescription] = useState(zone.description ?? "");
  const [riskLevel, setRiskLevel] = useState<RiskLevel | "">(zone.riskLevel ?? "");
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function save() {
    setSaving(true);
    setError("");
    try {
      await updateZone(siteId, zone.id, {
        name: name.trim(),
        description: description.trim() || null,
        riskLevel: riskLevel || null,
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
      title="Edit zone"
      onClose={onClose}
      footer={
        <>
          <Button variant="secondary" onClick={onClose}>
            Cancel
          </Button>
          <Button loading={saving} disabled={!name.trim()} onClick={save}>
            Save changes
          </Button>
        </>
      }
    >
      <div className="flex flex-col gap-4">
        <div>
          <Label htmlFor="zone-name">Name</Label>
          <Input id="zone-name" value={name} maxLength={100} onChange={(e) => setName(e.target.value)} />
        </div>
        <div>
          <Label htmlFor="zone-description">Description</Label>
          <Textarea id="zone-description" value={description} maxLength={500} onChange={(e) => setDescription(e.target.value)} className="min-h-20" />
        </div>
        <div>
          <Label htmlFor="zone-risk">Risk level</Label>
          <Select id="zone-risk" value={riskLevel} onChange={(e) => setRiskLevel(e.target.value as RiskLevel | "")}>
            <option value="">No risk level</option>
            {RISK_LEVELS.map((r) => (
              <option key={r.value} value={r.value}>
                {r.label}
              </option>
            ))}
          </Select>
        </div>
        {error && <p className="text-sm text-[#FF4D4D]">{error}</p>}
      </div>
    </Modal>
  );
}
