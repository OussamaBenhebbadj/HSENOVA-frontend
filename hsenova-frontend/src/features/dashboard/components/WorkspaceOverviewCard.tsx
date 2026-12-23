import Link from "next/link";
import { CircleCheck, TriangleAlert } from "lucide-react";
import Card from "@/src/components/ui/Card";
import type { OverviewCheck } from "../api";

// Page où l'admin peut régler chaque point non terminé
const FIX_LINKS: Record<string, string> = {
  company_profile: "/company-admin/company",
  roles: "/company-admin/roles",
  departments: "/company-admin/departments",
  pending_invitations: "/company-admin/users?status=pending",
};

interface Props {
  score: number;
  checks: OverviewCheck[];
}

function ScoreRing({ score }: { score: number }) {
  const r = 26;
  const circumference = 2 * Math.PI * r;
  return (
    <svg viewBox="0 0 64 64" className="h-16 w-16" role="img" aria-label={`${score}% complete`}>
      <circle cx="32" cy="32" r={r} fill="none" stroke="rgba(255,255,255,0.1)" strokeWidth="4" />
      <circle
        cx="32"
        cy="32"
        r={r}
        fill="none"
        stroke="#1CEB34"
        strokeWidth="4"
        strokeLinecap="round"
        strokeDasharray={`${(score / 100) * circumference} ${circumference}`}
        transform="rotate(-90 32 32)"
      />
      <text x="32" y="37" textAnchor="middle" className="fill-white font-secondary text-[14px] font-semibold">
        {score}%
      </text>
    </svg>
  );
}

export default function WorkspaceOverviewCard({ score, checks }: Props) {
  const firstTodo = checks.find((c) => !c.done && FIX_LINKS[c.key]);

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Workspace overview</h2>
        <ScoreRing score={score} />
      </div>

      <ul className="mt-6 flex flex-col gap-5">
        {checks.map((check) => {
          const content = (
            <span className="flex items-center gap-4 font-secondary text-base text-white">
              {check.done ? (
                <CircleCheck size={26} className="shrink-0 fill-[#1CEB34] text-[#09131D]" />
              ) : (
                <TriangleAlert size={26} className="shrink-0 text-[#FFD600]" />
              )}
              {check.label}
            </span>
          );
          return (
            <li key={check.key}>
              {!check.done && FIX_LINKS[check.key] ? (
                <Link href={FIX_LINKS[check.key]} className="hover:opacity-80">
                  {content}
                </Link>
              ) : (
                content
              )}
            </li>
          );
        })}
      </ul>

      {firstTodo && (
        <Link
          href={FIX_LINKS[firstTodo.key]}
          className="mt-auto pt-8 font-secondary text-base font-medium text-primary hover:underline"
        >
          View Setup Guide
        </Link>
      )}
    </Card>
  );
}
