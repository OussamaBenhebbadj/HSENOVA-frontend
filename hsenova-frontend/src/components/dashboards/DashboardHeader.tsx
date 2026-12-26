"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";
import NotificationBell from "@/src/features/notifications/NotificationBell";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

interface DashboardHeaderProps {
  searchPlaceholder: string;
  /** Page ouverte à la validation de la recherche */
  searchPath: (query: string) => string;
}

/** En-tête commun aux espaces (salutation, workspace, recherche, notifications) */
export default function DashboardHeader({ searchPlaceholder, searchPath }: DashboardHeaderProps) {
  const { user, loading } = useCurrentUser();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    router.push(searchPath(searchQuery.trim()));
  }
  // Heure locale du navigateur (peut différer du rendu serveur)
  const greeting = getGreeting();

  return (
    <header className="flex w-full flex-col gap-4 bg-background px-6 pt-6 text-white sm:flex-row sm:items-start sm:justify-between lg:px-10">
      {/* Welcome message */}
      <div className="flex flex-col gap-1">
        <h1 className="font-primary text-xl font-bold" suppressHydrationWarning>
          {loading ? "Loading..." : user ? `${greeting}, ${user.firstName} !` : "Welcome !"}
        </h1>
        <p className="font-secondary text-sm text-white/90">
          Workspace - {user?.companyName ?? "—"}
        </p>
      </div>

      {/* Header actions */}
      <div className="flex items-center gap-3">
        {/* Search */}
        <form
          onSubmit={handleSearch}
          role="search"
          className="flex h-11 min-w-0 flex-1 items-center gap-2 rounded-lg border border-white/80 px-3 sm:w-72 sm:flex-none"
        >
          <Search size={18} className="shrink-0 text-white" />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder={searchPlaceholder}
            aria-label={searchPlaceholder}
            className="w-full min-w-0 bg-transparent font-secondary text-sm text-white outline-none placeholder:text-white/80"
          />
        </form>

        {/* Notifications */}
        <NotificationBell />
      </div>
    </header>
  );
}
