/** Initiales pour les avatars : "Sarah Benali" -> "SB", email -> 2 premières lettres */
export function initials(firstName?: string | null, lastName?: string | null, email?: string | null) {
  const value = `${(firstName || "").trim().charAt(0)}${(lastName || "").trim().charAt(0)}`;
  if (value) return value.toUpperCase();
  return (email || "?").slice(0, 2).toUpperCase();
}

export function fullName(firstName?: string | null, lastName?: string | null, fallback = "—") {
  const name = `${firstName || ""} ${lastName || ""}`.trim();
  return name || fallback;
}

/** "2 days ago", "5 min ago", "just now" */
export function timeAgo(date: string | Date) {
  const seconds = Math.round((Date.now() - new Date(date).getTime()) / 1000);
  if (seconds < 60) return "just now";

  const units: [number, string][] = [
    [60 * 60 * 24 * 365, "year"],
    [60 * 60 * 24 * 30, "month"],
    [60 * 60 * 24 * 7, "week"],
    [60 * 60 * 24, "day"],
    [60 * 60, "hour"],
    [60, "min"],
  ];

  for (const [size, unit] of units) {
    if (seconds >= size) {
      const value = Math.floor(seconds / size);
      return `${value} ${unit}${value > 1 && unit !== "min" ? "s" : ""} ago`;
    }
  }
  return "just now";
}

/** "9:30 AM" */
export function formatTime(date: string | Date) {
  return new Date(date).toLocaleTimeString("en-US", { hour: "numeric", minute: "2-digit" });
}

/** "Dec 23, 2026" */
export function formatDate(date: string | Date) {
  return new Date(date).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });
}

/** "TODAY", "YESTERDAY" ou "DEC 18, 2026" (regroupement des activités) */
export function dayLabel(date: string | Date) {
  const d = new Date(date);
  const today = new Date();
  const yesterday = new Date();
  yesterday.setDate(today.getDate() - 1);

  if (d.toDateString() === today.toDateString()) return "TODAY";
  if (d.toDateString() === yesterday.toDateString()) return "YESTERDAY";
  return formatDate(d).toUpperCase();
}

/** Regroupe une liste triée par date en sections { label, items } */
export function groupByDay<T extends { createdAt: string }>(items: T[]) {
  const groups: { label: string; items: T[] }[] = [];
  for (const item of items) {
    const label = dayLabel(item.createdAt);
    const last = groups[groups.length - 1];
    if (last && last.label === label) last.items.push(item);
    else groups.push({ label, items: [item] });
  }
  return groups;
}
