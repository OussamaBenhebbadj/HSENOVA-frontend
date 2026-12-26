"use client";

import DashboardHeader from "../DashboardHeader";

export default function Header() {
  return (
    <DashboardHeader
      searchPlaceholder="Search users, roles..."
      searchPath={(q) => (q ? `/company-admin/users?search=${encodeURIComponent(q)}` : "/company-admin/users")}
    />
  );
}
