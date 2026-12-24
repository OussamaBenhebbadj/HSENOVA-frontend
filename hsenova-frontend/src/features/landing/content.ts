import {
  BookOpenCheck,
  ClipboardCheck,
  FileWarning,
  GraduationCap,
  ListChecks,
  ShieldAlert,
  type LucideIcon,
} from "lucide-react";

/** Textes de la landing page, regroupés pour être modifiés facilement */

export const NAV_LINKS = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#roles", label: "Roles" },
  { href: "#faq", label: "FAQ" },
];

export const MODULES: { icon: LucideIcon; title: string; description: string }[] = [
  {
    icon: FileWarning,
    title: "Incident management",
    description: "Report incidents and near misses in seconds, investigate root causes and follow every case to closure.",
  },
  {
    icon: ShieldAlert,
    title: "Risk assessment",
    description: "Build your risk register with a 5×5 matrix, track residual risk and review assessments on time.",
  },
  {
    icon: ListChecks,
    title: "Inspections",
    description: "Run checklists on site, score compliance and turn every non-conformity into an action.",
  },
  {
    icon: ClipboardCheck,
    title: "Audits",
    description: "Plan internal and certification audits (ISO 45001, ISO 14001…) and record findings by clause.",
  },
  {
    icon: BookOpenCheck,
    title: "Corrective actions",
    description: "Assign CAPA with owners and due dates, get reminded, and verify their effectiveness.",
  },
  {
    icon: GraduationCap,
    title: "Documents & trainings",
    description: "Version your procedures, collect read acknowledgements and never miss an expiring certification.",
  },
];

export const STEPS = [
  {
    title: "Create your workspace",
    description: "Sign up in two minutes: your company gets its own isolated workspace, ready to use.",
  },
  {
    title: "Set up your organisation",
    description: "Add your sites, zones and departments, define roles and permissions, then invite your team.",
  },
  {
    title: "Track and improve",
    description: "Everyone reports, inspects and acts. You follow your HSE performance from one dashboard.",
  },
];

export const ROLES = [
  { name: "Company admin", description: "Configures the workspace: users, roles, sites, departments and settings." },
  { name: "HSE manager", description: "Steers incidents, risks, audits and corrective actions across all sites." },
  { name: "Site manager", description: "Follows the safety performance and actions of their own site." },
  { name: "Supervisor", description: "Reports, inspects and follows the actions of their team in the field." },
  { name: "Employee", description: "Reports incidents in a few taps and consults procedures and trainings." },
];

export const STATS = [
  { value: "98%", label: "Incident reduction" },
  { value: "+200", label: "Sites monitored" },
  { value: "ISO", label: "Certified ready" },
];

export const FAQ = [
  {
    question: "Who is HSENova for?",
    answer:
      "Industrial companies, construction firms, energy and logistics operators: any organisation that needs to manage health, safety and environment across one or several sites.",
  },
  {
    question: "Is our data separated from other companies?",
    answer:
      "Yes. Each company works in its own workspace and every request is filtered on your organisation. Only the people you invite can access your data.",
  },
  {
    question: "Can I control what each person can see and do?",
    answer:
      "Yes. Built-in roles cover the usual needs, and you can create custom roles with a permission matrix (create, edit, delete, view) for every module.",
  },
  {
    question: "Which standards does HSENova help with?",
    answer:
      "HSENova is designed around ISO 45001 (occupational health & safety), ISO 14001 (environment), ISO 9001 (quality) and OSHA requirements.",
  },
  {
    question: "How do I add my team?",
    answer:
      "From the Users page, invite people by email with a role and a department. They set their own password when they accept the invitation.",
  },
];
