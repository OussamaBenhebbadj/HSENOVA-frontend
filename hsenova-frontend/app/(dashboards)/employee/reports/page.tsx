"use client";

import { Suspense } from "react";
import { useSearchParams } from "next/navigation";
import { LoadingState } from "@/src/components/ui/States";
import ReportsView from "@/src/features/employee/reports/components/ReportsView";

function ReportsContent() {
  // ?search= : recherche lancée depuis l'en-tête
  const search = useSearchParams().get("search") ?? "";
  return <ReportsView key={search} initialSearch={search} />;
}

export default function EmployeeReportsPage() {
  return (
    <Suspense fallback={<LoadingState />}>
      <ReportsContent />
    </Suspense>
  );
}
