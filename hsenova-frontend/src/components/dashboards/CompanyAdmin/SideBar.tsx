"use client";

import { Building2, MapPin, Network, Settings, ShieldCheck, Users } from "lucide-react";
import DashboardSidebar, { type SidebarSection } from "../DashboardSidebar";

const sections: SidebarSection[] = [
  {
    title: "WORKSPACE",
    links: [
      { label: "Users", href: "/company-admin/users", icon: Users },
      { label: "Roles & permissions", href: "/company-admin/roles", icon: ShieldCheck },
      { label: "Departments", href: "/company-admin/departments", icon: Network },
      { label: "Sites / Locations", href: "/company-admin/sites", icon: MapPin },
    ],
  },
  {
    title: "ORGANIZATION",
    links: [
      { label: "Company", href: "/company-admin/company", icon: Building2 },
      { label: "Settings", href: "/company-admin/settings", icon: Settings },
    ],
  },
];

export default function Sidebar() {
  return <DashboardSidebar subtitle="Company Admin" homeHref="/company-admin" sections={sections} />;
}
