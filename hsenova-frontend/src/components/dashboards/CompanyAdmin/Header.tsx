"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Bell, Search } from "lucide-react";
import { useCurrentUser } from "@/src/components/providers/CurrentUserProvider";

function getGreeting() {
  const hour = new Date().getHours();
  if (hour < 12) return "Good Morning";
  if (hour < 18) return "Good Afternoon";
  return "Good Evening";
}

export default function Header() {
  const { user, loading } = useCurrentUser();
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState("");

  // Entrée : ouvre la liste des utilisateurs filtrée
  function handleSearch(e: React.FormEvent) {
    e.preventDefault();
    const q = searchQuery.trim();
    router.push(q ? `/company-admin/users?search=${encodeURIComponent(q)}` : "/company-admin/users");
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
            placeholder="Search users, roles..."
            aria-label="Search users and roles"
            className="w-full min-w-0 bg-transparent font-secondary text-sm text-white outline-none placeholder:text-white/80"
          />
        </form>

        {/* Notifications */}
        <button
          type="button"
          aria-label="Notifications"
          className="relative flex h-11 w-11 shrink-0 items-center justify-center rounded-lg border border-white/80 transition-colors hover:bg-white/10"
        >
          <Bell size={20} />
          <span className="absolute right-2 top-2 h-1.5 w-1.5 rounded-full bg-danger" />
        </button>
      </div>
    </header>
  );
}
