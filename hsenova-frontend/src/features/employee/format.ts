/** Nombre de jours entre aujourd'hui (heure locale) et une date "YYYY-MM-DD" */
function daysUntil(date: string) {
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  const target = new Date(y, m - 1, d);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  return Math.round((target.getTime() - today.getTime()) / 86_400_000);
}

/** "Overdue", "Due today", "Due tomorrow", "Due in 3 days", "Due next week"... */
export function dueLabel(date: string | null): { label: string; urgent: boolean } | null {
  if (!date) return null;
  const days = daysUntil(date);
  if (days < 0) return { label: `Overdue by ${-days} day${days === -1 ? "" : "s"}`, urgent: true };
  if (days === 0) return { label: "Due today", urgent: true };
  if (days === 1) return { label: "Due tomorrow", urgent: false };
  if (days <= 6) return { label: `Due in ${days} days`, urgent: false };
  if (days <= 13) return { label: "Due next week", urgent: false };
  const [y, m, d] = date.slice(0, 10).split("-").map(Number);
  return {
    label: `Due ${new Date(y, m - 1, d).toLocaleDateString("en-US", { month: "short", day: "numeric" })}`,
    urgent: false,
  };
}
