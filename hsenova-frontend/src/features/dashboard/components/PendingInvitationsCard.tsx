import Link from "next/link";
import Avatar from "@/src/components/ui/Avatar";
import Badge from "@/src/components/ui/Badge";
import Card from "@/src/components/ui/Card";
import { fullName, timeAgo } from "@/src/lib/format";
import type { PendingInvitationSummary } from "../api";

interface Props {
  items: PendingInvitationSummary[];
  total: number;
}

export default function PendingInvitationsCard({ items, total }: Props) {
  const remaining = total - items.length;

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Pending Invitations</h2>
        <Link href="/company-admin/users?status=pending" className="font-secondary text-base text-primary hover:underline">
          See All
        </Link>
      </div>

      {items.length === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">No pending invitations.</p>
      ) : (
        <ul className="mt-4">
          {items.map((inv) => (
            <li key={inv.id} className="flex items-center gap-4 border-b border-white/15 py-4">
              <Avatar firstName={inv.firstName} lastName={inv.lastName} email={inv.email} size="lg" />
              <div className="min-w-0 flex-1 font-secondary">
                <p className="truncate text-base text-white">{fullName(inv.firstName, inv.lastName, inv.email)}</p>
                <p className="truncate text-sm text-white/80">{inv.role}</p>
              </div>
              <div className="flex flex-col items-end gap-1">
                <Badge tone="warning">Pending</Badge>
                <span className="font-secondary text-[11px] text-white/80">{timeAgo(inv.createdAt)}</span>
              </div>
            </li>
          ))}
        </ul>
      )}

      {remaining > 0 && (
        <Link
          href="/company-admin/users?status=pending"
          className="mt-5 font-secondary text-base font-medium text-primary hover:underline"
        >
          + {remaining} more invitation{remaining > 1 ? "s" : ""}
        </Link>
      )}
    </Card>
  );
}
