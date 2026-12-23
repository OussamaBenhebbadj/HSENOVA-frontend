"use client";

import { useCallback, useMemo, useState } from "react";
import { usePathname, useRouter } from "next/navigation";
import { ChevronLeft, ChevronRight, Search } from "lucide-react";
import Avatar from "@/src/components/ui/Avatar";
import Button from "@/src/components/ui/Button";
import Modal from "@/src/components/ui/Modal";
import PageHeader from "@/src/components/ui/PageHeader";
import { Input, Select } from "@/src/components/ui/Field";
import { EmptyState, ErrorState, LoadingState } from "@/src/components/ui/States";
import { useToast } from "@/src/components/providers/ToastProvider";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";
import { useApi } from "@/src/hooks/useApi";
import { useDebouncedValue } from "@/src/hooks/useDebouncedValue";
import { errorMessage } from "@/src/lib/api";
import { fullName, timeAgo } from "@/src/lib/format";
import {
  getLookups,
  listUsers,
  resendInvitation,
  revokeInvitation,
  setUserStatus,
  type InviteResult,
  type Person,
  type PersonStatus,
} from "../api";
import StatusBadge from "./StatusBadge";
import RowActionsMenu, { type MenuAction } from "./RowActionsMenu";
import InviteUserDrawer from "./InviteUserDrawer";
import InviteLinkModal from "./InviteLinkModal";
import EditUserModal from "./EditUserModal";

const PAGE_SIZE = 10;

interface Props {
  initialSearch: string;
  initialStatus: PersonStatus | "all";
  openInvite: boolean;
}

type Confirmation = { title: string; message: string; confirmLabel: string; danger?: boolean; run: () => Promise<string> };

export default function UsersView({ initialSearch, initialStatus, openInvite }: Props) {
  const router = useRouter();
  const pathname = usePathname();
  const toast = useToast();
  const { user: currentUser } = useCurrentUser();

  // Filtres
  const [search, setSearch] = useState(initialSearch);
  const [roleId, setRoleId] = useState("");
  const [departmentId, setDepartmentId] = useState("");
  const [status, setStatus] = useState<PersonStatus | "all">(initialStatus);
  const [page, setPage] = useState(1);
  const debouncedSearch = useDebouncedValue(search);

  // Panneaux / modales
  const [inviteOpen, setInviteOpen] = useState(openInvite);
  const [invitedLink, setInvitedLink] = useState<{ url: string; email: string } | null>(null);
  const [editing, setEditing] = useState<Person | null>(null);
  const [confirmation, setConfirmation] = useState<Confirmation | null>(null);
  const [confirming, setConfirming] = useState(false);

  const query = useMemo(
    () => ({
      search: debouncedSearch.trim() || undefined,
      roleId: roleId ? Number(roleId) : undefined,
      departmentId: departmentId ? Number(departmentId) : undefined,
      status,
      page,
      limit: PAGE_SIZE,
    }),
    [debouncedSearch, roleId, departmentId, status, page]
  );

  const fetchUsers = useCallback(() => listUsers(query), [query]);
  const { data, loading, error, reload } = useApi(fetchUsers);
  const { data: lookups } = useApi(getLookups);

  // Toute modification de filtre revient à la page 1
  function changeFilter(setter: (value: string) => void) {
    return (value: string) => {
      setter(value);
      setPage(1);
    };
  }

  function closeInvite() {
    setInviteOpen(false);
    if (openInvite) router.replace(pathname); // retire ?invite=1 de l'URL
  }

  function handleInvited(result: InviteResult, email: string) {
    closeInvite();
    toast.success(result.emailSent ? `Invitation sent to ${email}.` : "Invitation created.");
    if (result.inviteUrl) setInvitedLink({ url: result.inviteUrl, email });
    reload();
  }

  async function runConfirmation() {
    if (!confirmation) return;
    setConfirming(true);
    try {
      toast.success(await confirmation.run());
      setConfirmation(null);
      reload();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setConfirming(false);
    }
  }

  function actionsFor(person: Person): MenuAction[] {
    const name = fullName(person.firstName, person.lastName, person.email);

    if (person.kind === "invitation") {
      return [
        {
          label: "Resend invitation",
          onClick: async () => {
            try {
              const result = await resendInvitation(person.id);
              toast.success(result.message);
              if (result.inviteUrl) setInvitedLink({ url: result.inviteUrl, email: person.email });
              reload();
            } catch (err) {
              toast.error(errorMessage(err));
            }
          },
        },
        {
          label: "Revoke invitation",
          danger: true,
          onClick: () =>
            setConfirmation({
              title: "Revoke invitation",
              message: `The invitation link sent to ${person.email} will stop working.`,
              confirmLabel: "Revoke",
              danger: true,
              run: async () => (await revokeInvitation(person.id)).message,
            }),
        },
      ];
    }

    const isSelf = person.id === currentUser?.id;
    return [
      { label: "Edit user", onClick: () => setEditing(person) },
      person.status === "active"
        ? {
            label: "Suspend user",
            danger: true,
            disabled: isSelf,
            onClick: () =>
              setConfirmation({
                title: "Suspend user",
                message: `${name} will no longer be able to sign in until reactivated.`,
                confirmLabel: "Suspend",
                danger: true,
                run: async () => (await setUserStatus(person.id, false)).message,
              }),
          }
        : {
            label: "Reactivate user",
            onClick: () =>
              setConfirmation({
                title: "Reactivate user",
                message: `${name} will be able to sign in again.`,
                confirmLabel: "Reactivate",
                run: async () => (await setUserStatus(person.id, true)).message,
              }),
          },
    ];
  }

  const pagination = data?.pagination;

  return (
    <div className="flex flex-col gap-8">
      <PageHeader
        title="Users"
        description="Manage everyone in your workspace."
        action={
          <Button size="lg" onClick={() => setInviteOpen(true)} className="min-w-48">
            + Invite user
          </Button>
        }
      />

      {/* Filtres */}
      <div className="grid grid-cols-1 gap-4 md:grid-cols-2 xl:grid-cols-[1.6fr_1fr_1fr_1fr]">
        <Input
          type="search"
          aria-label="Search user"
          placeholder="Search user..."
          icon={<Search size={20} />}
          value={search}
          onChange={(e) => {
            setSearch(e.target.value);
            setPage(1);
          }}
          className="h-12"
        />
        <Select aria-label="Filter by role" value={roleId} onChange={(e) => changeFilter(setRoleId)(e.target.value)} className="[&_select]:h-12">
          <option value="">All roles</option>
          {lookups?.roles.map((r) => (
            <option key={r.id} value={r.id}>
              {r.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by department"
          value={departmentId}
          onChange={(e) => changeFilter(setDepartmentId)(e.target.value)}
          className="[&_select]:h-12"
        >
          <option value="">All departments</option>
          {lookups?.departments.map((d) => (
            <option key={d.id} value={d.id}>
              {d.name}
            </option>
          ))}
        </Select>
        <Select
          aria-label="Filter by status"
          value={status}
          onChange={(e) => {
            setStatus(e.target.value as PersonStatus | "all");
            setPage(1);
          }}
          className="[&_select]:h-12"
        >
          <option value="all">All statuses</option>
          <option value="active">Active</option>
          <option value="pending">Pending</option>
          <option value="suspended">Suspended</option>
        </Select>
      </div>

      {/* Tableau */}
      <div className="rounded-2xl border border-primary/40 bg-[#17181C]">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[760px] font-secondary">
            <thead>
              <tr className="border-b border-white/15 text-left text-base font-normal uppercase tracking-wide text-white">
                <th className="px-6 py-5 font-normal">Name</th>
                <th className="px-6 py-5 font-normal">Department</th>
                <th className="px-6 py-5 font-normal">Role</th>
                <th className="px-6 py-5 font-normal">Status</th>
                <th className="w-14 px-4 py-5">
                  <span className="sr-only">Actions</span>
                </th>
              </tr>
            </thead>
            <tbody>
              {data?.items.map((person) => (
                <tr key={`${person.kind}-${person.id}`} className="border-b border-white/15 last:border-0">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <Avatar firstName={person.firstName} lastName={person.lastName} email={person.email} size="sm" />
                      <div className="min-w-0">
                        <p className="truncate text-sm text-white">
                          {person.firstName || person.lastName
                            ? `${(person.lastName ?? "").toUpperCase()} ${person.firstName ?? ""}`.trim()
                            : person.email}
                        </p>
                        <p className="truncate text-sm text-grey">
                          {person.firstName || person.lastName
                            ? person.email
                            : `Invited ${timeAgo(person.createdAt)}`}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-base text-white">{person.department?.name ?? "—"}</td>
                  <td className="px-6 py-4 text-base text-white">{person.role.name}</td>
                  <td className="px-6 py-4">
                    <StatusBadge status={person.status} />
                  </td>
                  <td className="px-4 py-4">
                    <RowActionsMenu label={`Actions for ${person.email}`} actions={actionsFor(person)} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {loading && !data && <LoadingState label="Loading users..." />}
        {error && (
          <div className="p-6">
            <ErrorState message={error} onRetry={reload} />
          </div>
        )}
        {data && data.items.length === 0 && (
          <EmptyState title="No users found" description="Try changing the filters or invite someone." />
        )}

        {pagination && pagination.total > 0 && (
          <div className="flex items-center justify-between gap-4 border-t border-white/15 px-6 py-5 font-secondary text-white">
            <div className="flex items-center gap-4">
              <button
                type="button"
                aria-label="Previous page"
                disabled={page <= 1}
                onClick={() => setPage((p) => p - 1)}
                className="disabled:opacity-30"
              >
                <ChevronLeft size={22} />
              </button>
              <span className="text-lg font-semibold">
                {Math.min(page * PAGE_SIZE, pagination.total)} / {pagination.total}
              </span>
              <button
                type="button"
                aria-label="Next page"
                disabled={page >= pagination.totalPages}
                onClick={() => setPage((p) => p + 1)}
                className="disabled:opacity-30"
              >
                <ChevronRight size={22} />
              </button>
            </div>
            {loading && <span className="text-xs text-grey">Refreshing...</span>}
          </div>
        )}
      </div>

      <InviteUserDrawer open={inviteOpen} lookups={lookups} onClose={closeInvite} onInvited={handleInvited} />
      <InviteLinkModal link={invitedLink?.url ?? null} email={invitedLink?.email ?? ""} onClose={() => setInvitedLink(null)} />
      <EditUserModal
        person={editing}
        lookups={lookups}
        isSelf={editing?.id === currentUser?.id}
        onClose={() => setEditing(null)}
        onSaved={() => {
          setEditing(null);
          toast.success("User updated.");
          reload();
        }}
      />
      <Modal
        open={Boolean(confirmation)}
        title={confirmation?.title ?? ""}
        onClose={() => setConfirmation(null)}
        footer={
          <>
            <Button variant="secondary" onClick={() => setConfirmation(null)}>
              Cancel
            </Button>
            <Button variant={confirmation?.danger ? "danger" : "primary"} loading={confirming} onClick={runConfirmation}>
              {confirmation?.confirmLabel}
            </Button>
          </>
        }
      >
        <p className="text-grey">{confirmation?.message}</p>
      </Modal>
    </div>
  );
}
