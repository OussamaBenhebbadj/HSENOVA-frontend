"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LoadingState } from "@/src/components/ui/States";
import SettingsView from "@/src/features/settings/components/SettingsView";

const TABS = ["general", "security", "hse", "account"] as const;
type Tab = (typeof TABS)[number];

function SettingsContent() {
  // ?tab=account permet d'ouvrir directement "My account"
  const tab = useSearchParams().get("tab");
  return <SettingsView initialTab={TABS.includes(tab as Tab) ? (tab as Tab) : "general"} />;
}

export default function CompanyAdminSettingsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <SettingsContent />
    </Suspense>
  );
}
