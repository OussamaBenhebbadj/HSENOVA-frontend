import Link from "next/link";
import { Building2, FileText, Shield, UserPlus, type LucideIcon } from "lucide-react";
import Card from "@/src/components/ui/Card";
import { cn } from "@/src/components/ui/cn";

const ACTIONS: { title: string; subtitle: string; href: string; icon: LucideIcon; highlight?: boolean }[] = [
  { title: "Invite Users", subtitle: "Send invitation emails", href: "/company-admin/users?invite=1", icon: UserPlus, highlight: true },
  { title: "Create role", subtitle: "Define a new role", href: "/company-admin/roles", icon: Shield },
  { title: "Edit company", subtitle: "Update details", href: "/company-admin/company", icon: Building2 },
  { title: "View logs", subtitle: "See recent logs", href: "/company-admin/activity", icon: FileText },
];

export default function QuickActions() {
  return (
    <Card className="flex flex-col p-4">
      <h2 className="px-1 pt-2 font-primary text-lg font-bold text-white">Quick Actions</h2>
      <div className="mt-4 flex flex-col gap-3">
        {ACTIONS.map(({ title, subtitle, href, icon: Icon, highlight }) => (
          <Link
            key={title}
            href={href}
            className={cn(
              "rounded-xl border p-4 transition-colors",
              highlight
                ? "border-primary bg-primary hover:bg-[#ff8a26]"
                : "border-primary/40 hover:bg-white/5"
            )}
          >
            <div className="flex items-center gap-4">
              <span
                className={cn(
                  "flex h-10 w-10 shrink-0 items-center justify-center rounded-md",
                  highlight ? "bg-white/20" : "bg-[#47250F]"
                )}
              >
                <Icon size={22} className={highlight ? "text-white" : "text-primary"} />
              </span>
              <span className="font-secondary text-base text-white">{title}</span>
            </div>
            <p className="mt-3 font-secondary text-xs text-white">{subtitle}</p>
          </Link>
        ))}
      </div>
    </Card>
  );
}
