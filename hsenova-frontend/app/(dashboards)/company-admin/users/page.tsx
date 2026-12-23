"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LoadingState } from "@/src/components/ui/States";
import UsersView from "@/src/features/users/components/UsersView";
import type { PersonStatus } from "@/src/features/users/api";

const STATUSES = ["active", "pending", "suspended"];

function UsersPageContent() {
  const params = useSearchParams();
  const status = params.get("status");
  const search = params.get("search") ?? "";

  return (
    // `key` : une nouvelle recherche depuis l'en-tête réinitialise les filtres
    // (on ignore ?invite=1 pour ne pas perdre l'état à la fermeture du panneau)
    <UsersView
      key={`${search}|${status ?? ""}`}
      initialSearch={search}
      initialStatus={status && STATUSES.includes(status) ? (status as PersonStatus) : "all"}
      openInvite={params.get("invite") === "1"}
    />
  );
}

export default function CompanyAdminUsersPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <UsersPageContent />
    </Suspense>
  );
}
