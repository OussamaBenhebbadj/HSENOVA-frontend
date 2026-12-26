"use client";

import DashboardHeader from "@/src/components/dashboards/DashboardHeader";

export default function EmployeeSearchHeader() {
  return (
    <DashboardHeader
      searchPlaceholder="Search reports, documents..."
      searchPath={(q) => (q ? `/employee/reports?search=${encodeURIComponent(q)}` : "/employee/reports")}
    />
  );
}
