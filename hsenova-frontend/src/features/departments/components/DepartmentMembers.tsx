"use client";

import { useCallback } from "react";
import Link from "next/link";
import Avatar from "@/src/components/ui/Avatar";
import Badge from "@/src/components/ui/Badge";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useApi } from "@/src/hooks/useApi";
import { fullName } from "@/src/lib/format";
import { getDepartmentMembers, type Department } from "../api";

/** Panneau de droite : utilisateurs du département sélectionné */
export default function DepartmentMembers({ department }: { department: Department }) {
  const fetcher = useCallback(() => getDepartmentMembers(department.id), [department.id]);
  const { data: members, loading, error, reload } = useApi(fetcher);

  return (
    <>
      <h2 className="font-primary text-xl font-bold text-white">{department.name}</h2>
      <p className="mt-1 font-secondary text-base text-white">
        {department.userCount} user(s) currently in this department.
      </p>
      {department.head && (
        <p className="mt-1 font-secondary text-sm text-grey">
          Head: <span className="text-white">{fullName(department.head.firstName, department.head.lastName)}</span>
        </p>
      )}

      <div className="mt-6">
        {loading && !members && <LoadingState label="Loading members..." />}
        {error && <ErrorState message={error} onRetry={reload} />}
        {members && members.length === 0 && (
          <EmptyState
            title="No users in this department yet"
            description="Assign users from the Users page (Edit user)."
          />
        )}
        {members && members.length > 0 && (
          <ul>
            {members.map((member) => (
              <li key={member.id} className="flex items-center gap-4 border-b border-white/15 py-4">
                <Avatar firstName={member.firstName} lastName={member.lastName} email={member.email} size="lg" />
                <div className="min-w-0 flex-1 font-secondary">
                  <p className="truncate text-base text-white">{fullName(member.firstName, member.lastName, member.email)}</p>
                  <p className="truncate text-sm text-white/80">{member.role}</p>
                </div>
                <Badge tone={member.status === "active" ? "success" : "danger"}>
                  {member.status === "active" ? "Active" : "Suspended"}
                </Badge>
              </li>
            ))}
          </ul>
        )}
      </div>

      <Link
        href="/company-admin/users"
        className="mt-6 inline-block font-secondary text-sm font-medium text-primary hover:underline"
      >
        Manage users
      </Link>
    </>
  );
}
