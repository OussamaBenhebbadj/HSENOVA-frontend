import { fullName } from "@/src/lib/format";
import type { Activity } from "./types";

/**
 * Phrase lisible pour une entrée du journal :
 * "You invited paul@acme.com", "Karim Haddad updated role Auditor"...
 */
export function describeActivity(activity: Activity, currentUserId?: number) {
  const m = activity.metadata as Record<string, string | undefined>;
  const actor =
    activity.actor && activity.actor.id === currentUserId
      ? "You"
      : activity.actor
        ? fullName(activity.actor.firstName, activity.actor.lastName)
        : "Someone";

  const target = m.name || m.email || "";

  switch (activity.action) {
    case "company.created":
      return `${actor} created the workspace`;
    case "company.updated":
      return `${actor} updated the company profile`;
    case "document.acknowledged":
      return `${actor} acknowledged ${target}${m.version ? ` (v${m.version})` : ""}`;
    case "incident.reported":
      return `${m.anonymous ? "An employee" : actor} reported ${m.reference ? `${m.reference} · ` : ""}${target}`;
    case "settings.updated":
      return `${actor} updated the workspace settings`;
    case "account.password_changed":
      return `${actor} changed ${actor === "You" ? "your" : "their"} password`;
    case "user.invited":
      return `${actor} invited ${target}`;
    case "invitation.resent":
      return `${actor} resent the invitation to ${target}`;
    case "invitation.revoked":
      return `${actor} revoked the invitation of ${target}`;
    case "invitation.accepted":
      return `${target || actor} joined the workspace`;
    case "user.updated":
      return `${actor} updated ${target}`;
    case "user.deactivated":
      return `${actor} suspended ${target || "a user"}`;
    case "user.activated":
      return `${actor} reactivated ${target || "a user"}`;
    case "role.created":
      return `${actor} created role ${target}`;
    case "role.updated":
      return `${actor} updated role ${target}`;
    case "role.permissions_updated":
      return `${actor} changed permissions of ${target}`;
    case "role.deleted":
      return `${actor} deleted role ${target}`;
    case "department.created":
      return `${actor} created department ${target}`;
    case "department.updated":
      return `${actor} updated department ${target}`;
    case "department.deleted":
      return `${actor} deleted department ${target}`;
    case "site.created":
      return `${actor} created site ${target}`;
    case "site.updated":
      return `${actor} updated site ${target}`;
    case "site.deactivated":
      return `${actor} deactivated site ${target}`;
    case "site.activated":
      return `${actor} reactivated site ${target}`;
    case "site.deleted":
      return `${actor} deleted site ${target}`;
    case "zone.created":
      return `${actor} added zone ${target}${m.site ? ` to ${m.site}` : ""}`;
    case "zone.updated":
      return `${actor} updated zone ${target}${m.site ? ` (${m.site})` : ""}`;
    case "zone.deleted":
      return `${actor} deleted zone ${target}${m.site ? ` from ${m.site}` : ""}`;
    default:
      return `${actor} · ${activity.action}`;
  }
}
