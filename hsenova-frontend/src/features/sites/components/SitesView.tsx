"use client";

import { useState } from "react";
import { MapPin } from "lucide-react";
import Badge from "@/src/components/ui/Badge";
import Button from "@/src/components/ui/Button";
import Card from "@/src/components/ui/Card";
import Modal from "@/src/components/ui/Modal";
import PageHeader from "@/src/components/ui/PageHeader";
import { cn } from "@/src/components/ui/cn";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useApi } from "@/src/hooks/useApi";
import { errorMessage } from "@/src/lib/api";
import { deleteSite, getSites, updateSite, type Site } from "../api";
import SiteDetailsPanel from "./SiteDetailsPanel";
import SiteFormDrawer from "./SiteFormDrawer";

type Confirmation = { title: string; message: string; label: string; danger?: boolean; run: () => Promise<string> };

export default function SitesView() {
  const toast = useToast();
  const { data, loading, error, reload } = useApi(getSites);
  const [selectedId, setSelectedId] = useState<number | null>(null);
  const [form, setForm] = useState<{ site: Site | null } | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [busy, setBusy] = useState(false);
  const [version, setVersion] = useState(0);

  const sites = data ?? [];
  const selected = sites.find((s) => s.id === selectedId) ?? sites[0] ?? null;

  function refresh() {
    reload();
    setVersion((v) => v + 1);
  }

  async function runConfirmation() {
    if (!confirmation) return;
    setBusy(true);
    try {
      toast.success(await confirmation.run());
      setConfirmation(null);
      refresh();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusy(false);
    }
  }

  function toggleActive(site: Site) {
    setConfirmation(
      site.isActive
        ? {
            title: "Deactivate site",
            message: `${site.name} will no longer be offered in forms (users, invitations, HSE records). Existing data is kept.`,
            label: "Deactivate",
            danger: true,
            run: async () => (await updateSite(site.id, { isActive: false })).message,
          }
        : {
            title: "Activate site",
            message: `${site.name} will be available again across the workspace.`,
            label: "Activate",
            run: async () => (await updateSite(site.id, { isActive: true })).message,
          }
    );
  }

  function remove(site: Site) {
    setConfirmation({
      title: "Delete site",
      message: `Delete ${site.name} and its zones? Users assigned to it will no longer have a site. Sites with HSE records cannot be deleted: deactivate them instead.`,
      label: "Delete",
      danger: true,
      run: async () => {
        const { message } = await deleteSite(site.id);
        setSelectedId(null);
        return message;
      },
    });
  }

  if (loading && !data) return <LoadingState label="Loading sites..." />;
  if (error && !data) return <ErrorState message={error} onRetry={reload} />;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Sites & Locations"
        description="Manage your company sites and the zones inside them."
        action={
          <Button size="lg" onClick={() => setForm({ site: null })} className="min-w-48">
            + Add site
          </Button>
        }
      />

      <div className="grid grid-cols-1 items-start gap-8 xl:grid-cols-[1fr_1.45fr]">
        <Card tone="panel" className="min-h-[540px] p-6">
          {sites.length === 0 ? (
            <EmptyState title="No sites yet" description="Add your first site to start organising your workspace." />
          ) : (
            <ul className="flex flex-col gap-1">
              {sites.map((site) => {
                const active = site.id === selected?.id;
                return (
                  <li key={site.id}>
                    <button
                      type="button"
                      onClick={() => setSelectedId(site.id)}
                      aria-current={active}
                      className={cn(
                        "flex w-full items-start gap-4 rounded-lg px-5 py-3 text-left font-secondary transition-colors",
                        active ? "bg-[#7A3E12]" : "hover:bg-white/5"
                      )}
                    >
                      <MapPin size={20} className={cn("mt-0.5 shrink-0", site.isActive ? "text-primary" : "text-grey")} />
                      <span className="min-w-0 flex-1">
                        <span className="flex flex-wrap items-center gap-2 text-sm font-semibold text-white">
                          {site.name}
                          {!site.isActive && <Badge tone="neutral">Inactive</Badge>}
                        </span>
                        <span className="block truncate text-xs text-white/80">
                          {[site.city, site.country].filter(Boolean).join(", ") || "No location"}
                        </span>
                        <span className="block text-xs font-semibold text-white">
                          {site.userCount} user{site.userCount === 1 ? "" : "s"} · {site.zoneCount} zone
                          {site.zoneCount === 1 ? "" : "s"}
                        </span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </Card>

        <Card tone="panel" className="p-8 xl:p-10">
          {selected ? (
            <SiteDetailsPanel
              key={selected.id}
              siteId={selected.id}
              version={version}
              onEdit={(site) => setForm({ site })}
              onToggleActive={toggleActive}
              onDelete={remove}
              onZonesChanged={reload}
            />
          ) : (
            <EmptyState title="Select a site" description="Its details and zones will appear here." />
          )}
        </Card>
      </div>

      {form && (
        <SiteFormDrawer
          site={form.site}
          onClose={() => setForm(null)}
          onSaved={(site, created) => {
            setForm(null);
            toast.success(created ? `Site "${site.name}" created.` : "Site updated.");
            setSelectedId(site.id);
            refresh();
          }}
        />
      )}

      <Modal
        open={Boolean(confirmation)}
        title={confirmation?.title ?? ""}
        onClose={() => setConfirmation(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmation(null)}>
              Cancel
            </Button>
            <Button variant={confirmation?.danger ? "danger" : "primary"} loading={busy} onClick={runConfirmation}>
              {confirmation?.label}
            </Button>
          </>
        }
      >
        <p className="text-grey">{confirmation?.message}</p>
      </Modal>
    </div>
  );
}
