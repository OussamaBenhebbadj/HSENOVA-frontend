"use client";

import { useCallback } from "react";
import { ExternalLink, Pencil, Power, Trash2 } from "lucide-react";
import Badge from "@/src/components/ui/Badge";
import Button from "@/src/components/ui/Button";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { fullName } from "@/src/lib/format";
import { getSite, type Site } from "../api";
import ZonesSection from "./ZonesSection";

interface Props {
  siteId: number;
  version: number; // change quand la liste est rechargée (après modification)
  onEdit: (site: Site) => void;
  onToggleActive: (site: Site) => void;
  onDelete: (site: Site) => void;
  onZonesChanged: () => void;
}

function Info({ label, value }: { label: string; value: React.ReactNode }) {
  return (
    <div>
      <dt className="font-secondary text-xs uppercase tracking-wide text-grey">{label}</dt>
      <dd className="mt-1 font-secondary text-sm text-white">{value || "—"}</dd>
    </div>
  );
}

export default function SiteDetailsPanel({ siteId, version, onEdit, onToggleActive, onDelete, onZonesChanged }: Props) {
  // eslint-disable-next-line react-hooks/exhaustive-deps
  const fetcher = useCallback(() => getSite(siteId), [siteId, version]);
  const { data: site, loading, error, reload } = useApi(fetcher);

  if (loading && !site) return <LoadingState label="Loading site..." />;
  if (error && !site) return <ErrorState message={error} onRetry={reload} />;
  if (!site) return null;

  const hasCoordinates = site.latitude != null && site.longitude != null;

  return (
    <>
      <div className="flex flex-wrap items-start justify-between gap-4">
        <div>
          <h2 className="flex flex-wrap items-center gap-3 font-primary text-xl font-bold text-white">
            {site.name}
            <Badge tone={site.isActive ? "success" : "neutral"} dot>
              {site.isActive ? "Active" : "Inactive"}
            </Badge>
          </h2>
          <p className="mt-1 font-secondary text-base text-white">
            {site.userCount} user{site.userCount === 1 ? "" : "s"} · {site.zones.length} zone
            {site.zones.length === 1 ? "" : "s"}
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button size="sm" variant="secondary" icon={<Pencil size={14} />} onClick={() => onEdit(site)}>
            Edit
          </Button>
          <Button size="sm" variant="secondary" icon={<Power size={14} />} onClick={() => onToggleActive(site)}>
            {site.isActive ? "Deactivate" : "Activate"}
          </Button>
          <Button size="sm" variant="secondary" icon={<Trash2 size={14} />} onClick={() => onDelete(site)} className="text-[#FF4D4D]">
            Delete
          </Button>
        </div>
      </div>

      <dl className="mt-8 grid grid-cols-2 gap-x-8 gap-y-5 lg:grid-cols-3">
        <Info label="Code" value={site.code} />
        <Info label="Type" value={site.type} />
        <Info label="Site manager" value={site.manager ? fullName(site.manager.firstName, site.manager.lastName) : null} />
        <Info label="Address" value={site.address} />
        <Info label="City" value={site.city} />
        <Info label="Country" value={site.country} />
        <Info
          label="Coordinates"
          value={
            hasCoordinates ? (
              <a
                href={`https://www.openstreetmap.org/?mlat=${site.latitude}&mlon=${site.longitude}#map=15/${site.latitude}/${site.longitude}`}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1 text-primary hover:underline"
              >
                {site.latitude?.toFixed(4)}, {site.longitude?.toFixed(4)}
                <ExternalLink size={12} />
              </a>
            ) : null
          }
        />
      </dl>

      <ZonesSection
        siteId={site.id}
        zones={site.zones}
        onChanged={() => {
          reload();
          onZonesChanged();
        }}
      />
    </>
  );
}
