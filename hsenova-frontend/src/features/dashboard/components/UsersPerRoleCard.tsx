import { Info, Users } from "lucide-react";
import Card from "@/src/components/ui/Card";
import type { RoleCount } from "../api";

// Couleurs des anneaux, de l'extérieur (rôle le plus nombreux) vers l'intérieur
const COLORS = ["#FF0000", "#FF7300", "#FFD600", "#1CEB34", "#3B82F6"];
const MAX_RINGS = COLORS.length;

const SIZE = 220;
const CENTER = SIZE / 2;
const OUTER_RADIUS = 104;
const RING_GAP = 11;
const SWEEP = 0.75; // les anneaux couvrent 270°

interface Props {
  data: RoleCount[];
  total: number;
}

export default function UsersPerRoleCard({ data, total }: Props) {
  // Au-delà de 5 rôles, les plus petits sont regroupés dans "Others"
  const rings =
    data.length > MAX_RINGS
      ? [
          ...data.slice(0, MAX_RINGS - 1),
          {
            roleId: -1,
            role: "Others",
            count: data.slice(MAX_RINGS - 1).reduce((sum, r) => sum + r.count, 0),
          },
        ]
      : data;

  const ringTotal = rings.reduce((sum, r) => sum + r.count, 0);
  // Longueur des arcs relative au rôle le plus nombreux (anneau extérieur presque complet)
  const maxCount = Math.max(...rings.map((r) => r.count), 1);
  const largest = rings[0];

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Users per role</h2>
        <span title="Active users grouped by role" className="text-primary">
          <Info size={22} />
        </span>
      </div>

      {ringTotal === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">No active users yet.</p>
      ) : (
        <>
          <div className="mt-6 flex flex-col items-center gap-6 sm:flex-row">
            <svg
              viewBox={`0 0 ${SIZE} ${SIZE}`}
              className="h-[200px] w-[200px] shrink-0"
              role="img"
              aria-label={`${total} total users`}
            >
              {rings.map((ring, i) => {
                const r = OUTER_RADIUS - i * RING_GAP;
                const circumference = 2 * Math.PI * r;
                const track = circumference * SWEEP;
                const arc = Math.max(track * (ring.count / maxCount), 4);
                return (
                  <g key={ring.roleId} transform={`rotate(135 ${CENTER} ${CENTER})`}>
                    <circle
                      cx={CENTER}
                      cy={CENTER}
                      r={r}
                      fill="none"
                      stroke="rgba(255,255,255,0.06)"
                      strokeWidth={6}
                      strokeDasharray={`${track} ${circumference}`}
                      strokeLinecap="round"
                    />
                    <circle
                      cx={CENTER}
                      cy={CENTER}
                      r={r}
                      fill="none"
                      stroke={COLORS[i]}
                      strokeWidth={6}
                      strokeDasharray={`${arc} ${circumference}`}
                      strokeLinecap="round"
                    />
                  </g>
                );
              })}
              <text x={CENTER} y={CENTER - 2} textAnchor="middle" className="fill-white font-primary text-[28px] font-bold">
                {total}
              </text>
              <text x={CENTER} y={CENTER + 22} textAnchor="middle" className="fill-white font-secondary text-[12px]">
                Total Users
              </text>
            </svg>

            <ul className="w-full flex-1 font-secondary text-sm">
              {[...rings]
                .map((ring, i) => ({ ...ring, color: COLORS[i] }))
                .reverse()
                .map((ring) => (
                  <li
                    key={ring.roleId}
                    className="flex items-center justify-between gap-3 border-b border-white/15 py-2.5"
                  >
                    <span className="flex items-center gap-2 text-white">
                      <span className="h-3 w-3 rounded-full" style={{ backgroundColor: ring.color }} />
                      {ring.role}
                    </span>
                    <span className="text-white">{ring.count}</span>
                  </li>
                ))}
            </ul>
          </div>

          {largest && (
            <div className="mt-6 flex items-center gap-4 rounded-2xl bg-[#F5F5F5] px-5 py-4">
              <Users size={26} className="shrink-0 text-primary" />
              <div className="font-secondary">
                <p className="text-sm font-medium text-[#09131D]">{largest.role} is the largest role group</p>
                <p className="text-xs text-[#09131D]/80">
                  {largest.count} users ({Math.round((largest.count / ringTotal) * 100)}%)
                </p>
              </div>
            </div>
          )}
        </>
      )}
    </Card>
  );
}
