import Link from "next/link";
import Card from "@/src/components/ui/Card";
import type { EmployeeDashboard } from "../api";

export default function TrainingProgressCard({ training }: { training: EmployeeDashboard["training"] }) {
  const r = 70;
  const circumference = 2 * Math.PI * r;

  return (
    <Card className="flex flex-col p-6">
      <h2 className="font-primary text-lg font-bold text-white">Training progress</h2>
      <div className="flex flex-1 flex-col items-center justify-center py-4">
        <svg viewBox="0 0 160 160" className="h-44 w-44" role="img" aria-label={`${training.progress}% of required trainings completed`}>
          <circle cx="80" cy="80" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="9" />
          <circle
            cx="80"
            cy="80"
            r={r}
            fill="none"
            stroke="#22C55E"
            strokeWidth="9"
            strokeLinecap="round"
            strokeDasharray={`${(training.progress / 100) * circumference} ${circumference}`}
            transform="rotate(-90 80 80)"
          />
          <text x="80" y="92" textAnchor="middle" className="fill-white font-primary text-[34px] font-bold">
            {training.progress}%
          </text>
        </svg>
        <p className="mt-4 font-primary text-lg font-semibold text-white/80">
          {training.total === 0
            ? "No required training"
            : training.remaining === 0
              ? "All courses completed"
              : `${training.remaining} course${training.remaining > 1 ? "s" : ""} remaining`}
        </p>
        <Link href="/employee/training" className="mt-2 font-secondary text-xs text-primary hover:underline">
          Open training
        </Link>
      </div>
    </Card>
  );
}
