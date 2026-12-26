"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { HelpCircle, LayoutGrid, LogOut, type LucideIcon } from "lucide-react";
import { clearToken } from "@/src/lib/api";

export interface SidebarLinkItem {
  label: string;
  href: string;
  icon: LucideIcon;
  /** Pastille de compteur (masquée si 0) */
  badge?: number;
}

export interface SidebarSection {
  title?: string;
  links: SidebarLinkItem[];
}

interface DashboardSidebarProps {
  /** Libellé sous "HSENova" (ex. "Company Admin", "EMPLOYEE") */
  subtitle: string;
  homeHref: string;
  sections: SidebarSection[];
}

/** Barre latérale commune à tous les espaces (lien Dashboard, sections, déconnexion) */
export default function DashboardSidebar({ subtitle, homeHref, sections }: DashboardSidebarProps) {
  const pathname = usePathname();
  const router = useRouter();

  function handleLogout() {
    clearToken();
    router.push("/login");
  }

  // Le lien reste actif sur les sous-pages (ex. /company-admin/users/12)
  function isActive(href: string) {
    if (href === homeHref) return pathname === href;
    return pathname === href || pathname.startsWith(`${href}/`);
  }

  return (
    <aside className="flex h-screen w-[280px] shrink-0 flex-col border-r border-[#1E2A38] bg-[#0B1420] px-4 py-6">
      {/* Logo */}
      <div className="mb-8 flex items-center gap-3 px-2">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-">
          <img src="/logo.svg" alt="HSENOVA Logo" className="h-48 w-48" />
        </div>
        <div>
          <p className="font-primary text-sm font-bold text-white">HSENova</p>
          <p className="font-secondary text-xs text-grey">{subtitle}</p>
        </div>
      </div>

      {/* Dashboard */}
      <Link
        href={homeHref}
        className={`mb-6 flex h-10 items-center gap-3 rounded-md px-3 font-secondary text-sm font-medium transition-colors ${
          isActive(homeHref) ? "bg-primary text-white" : "text-white hover:bg-[#1E2A38]"
        }`}
      >
        <LayoutGrid size={18} />
        Dashboard
      </Link>

      {sections.map((section, i) => (
        <nav key={section.title ?? i} className={`flex flex-col gap-1 ${i > 0 ? "mt-6" : ""}`}>
          {section.title && (
            <p className="mb-2 px-3 font-secondary text-xs font-semibold tracking-wide text-grey">{section.title}</p>
          )}
          {section.links.map((link) => (
            <SidebarLink key={link.href} {...link} active={isActive(link.href)} />
          ))}
        </nav>
      ))}

      {/* Spacer pushes footer down */}
      <div className="flex-1" />

      {/* Footer */}
      <div className="flex flex-col gap-1 border-t border-[#1E2A38] pt-4">
        <button
          type="button"
          onClick={handleLogout}
          className="flex h-10 items-center gap-3 rounded-md px-3 font-secondary text-sm text-white hover:bg-[#1E2A38]"
        >
          <LogOut size={18} />
          Log out
        </button>
        <Link
          href="/help"
          className="flex h-10 items-center gap-3 rounded-md px-3 font-secondary text-sm text-white hover:bg-[#1E2A38]"
        >
          <HelpCircle size={18} />
          Help
        </Link>
      </div>
    </aside>
  );
}

function SidebarLink({ label, href, icon: Icon, badge, active }: SidebarLinkItem & { active: boolean }) {
  return (
    <Link
      href={href}
      className={`flex h-10 items-center gap-3 rounded-md px-3 font-secondary text-sm transition-colors ${
        active ? "bg-primary text-white" : "text-white hover:bg-[#1E2A38]"
      }`}
    >
      <Icon size={18} />
      <span className="flex-1">{label}</span>
      {badge ? (
        <span
          aria-label={`${badge} pending`}
          className="flex h-6 min-w-6 items-center justify-center rounded-full bg-[#5A1A0F] px-1.5 text-xs font-semibold text-[#FF3B1F]"
        >
          {badge > 99 ? "99+" : badge}
        </span>
      ) : null}
    </Link>
  );
}
