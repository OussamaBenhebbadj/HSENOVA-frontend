"use client";

import { useState } from "react";
import PageHeader from "@/src/components/ui/PageHeader";
import { cn } from "@/src/components/ui/cn";
import { ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { getSettings } from "../api";
import CompanySettingsTab, { type CompanyTab } from "./CompanySettingsTab";
import AccountTab from "./AccountTab";

type Tab = CompanyTab | "account";

const TABS: { key: Tab; label: string }[] = [
  { key: "general", label: "General" },
  { key: "security", label: "Security & invitations" },
  { key: "hse", label: "HSE preferences" },
  { key: "account", label: "My account" },
];

export default function SettingsView({ initialTab }: { initialTab: Tab }) {
  const [tab, setTab] = useState<Tab>(initialTab);
  const { data, loading, error, reload, setData } = useApi(getSettings);

  return (
    <div className="flex flex-col gap-8">
      <PageHeader title="Settings" description="Configure your workspace and your own account." />

      <div role="tablist" aria-label="Settings sections" className="flex flex-wrap gap-2 border-b border-white/15">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            role="tab"
            aria-selected={tab === t.key}
            onClick={() => setTab(t.key)}
            className={cn(
              "-mb-px border-b-2 px-4 py-3 font-secondary text-sm font-medium transition-colors",
              tab === t.key ? "border-primary text-white" : "border-transparent text-grey hover:text-white"
            )}
          >
            {t.label}
          </button>
        ))}
      </div>

      <div role="tabpanel">
        {tab === "account" ? (
          <AccountTab />
        ) : loading && !data ? (
          <LoadingState label="Loading settings..." />
        ) : error && !data ? (
          <ErrorState message={error} onRetry={reload} />
        ) : data ? (
          // `key` : repart des valeurs enregistrées en changeant d'onglet
          <CompanySettingsTab
            key={tab}
            tab={tab}
            data={data}
            onSaved={(settings) => setData((d) => (d ? { ...d, settings } : d))}
          />
        ) : null}
      </div>
    </div>
  );
}
