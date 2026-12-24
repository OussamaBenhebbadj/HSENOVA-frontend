import { CircleCheck, FileWarning, Mail, MapPin, TriangleAlert, Users } from "lucide-react";

/**
 * Aperçu illustratif du produit (construit en HTML, pas une capture d'écran) :
 * reprend les cartes et couleurs du dashboard réel. Données fictives.
 */
export default function DashboardPreview() {
  const stats = [
    { icon: Users, label: "Total users", value: "128", color: "#FF7300", bg: "#47250F" },
    { icon: Mail, label: "Invitations", value: "18", color: "#FFD600", bg: "#3E3710" },
    { icon: MapPin, label: "Sites", value: "14", color: "#1CEB34", bg: "#103D32" },
  ];
  const actions = [
    { title: "Repair forklift reversing alarm", tag: "Critical", tone: "text-[#FF4D4D] border-[#FF0000]/40 bg-[#3D1010]" },
    { title: "Install pedestrian barriers, aisle C", tag: "High", tone: "text-primary border-primary/40 bg-[#47250F]" },
    { title: "Renew electrical certifications", tag: "Done", tone: "text-[#1CEB34] border-[#1CEB34]/40 bg-[#103D32]" },
  ];

  return (
    <div aria-hidden className="relative">
      <div className="absolute -inset-6 rounded-[32px] bg-primary/20 blur-3xl" />
      <div className="relative rounded-2xl border border-primary/40 bg-[#0C1824] p-5 shadow-2xl">
        <div className="flex items-center gap-1.5">
          <span className="h-2.5 w-2.5 rounded-full bg-[#FF5F57]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#FEBC2E]" />
          <span className="h-2.5 w-2.5 rounded-full bg-[#28C840]" />
          <span className="ml-3 font-secondary text-[11px] text-grey">Workspace · Atlas Industries</span>
        </div>

        <div className="mt-4 grid grid-cols-3 gap-3">
          {stats.map(({ icon: Icon, label, value, color, bg }) => (
            <div key={label} className="rounded-xl border border-primary/40 bg-[#09131D] p-3">
              <span className="flex h-7 w-7 items-center justify-center rounded-md" style={{ backgroundColor: bg }}>
                <Icon size={15} color={color} />
              </span>
              <p className="mt-2 font-primary text-xl font-bold text-white">{value}</p>
              <p className="font-secondary text-[10px] text-grey">{label}</p>
            </div>
          ))}
        </div>

        <div className="mt-3 grid grid-cols-5 gap-3">
          <div className="col-span-2 flex flex-col items-center justify-center rounded-xl border border-primary/40 bg-[#09131D] p-3">
            <svg viewBox="0 0 120 120" className="h-28 w-28">
              {[
                { r: 52, c: "#FF0000", f: 0.95 },
                { r: 42, c: "#FF7300", f: 0.6 },
                { r: 32, c: "#FFD600", f: 0.42 },
                { r: 22, c: "#1CEB34", f: 0.25 },
              ].map(({ r, c, f }) => {
                const circ = 2 * Math.PI * r;
                return (
                  <g key={r} transform="rotate(135 60 60)">
                    <circle cx="60" cy="60" r={r} fill="none" stroke="rgba(255,255,255,0.06)" strokeWidth="5" strokeDasharray={`${circ * 0.75} ${circ}`} strokeLinecap="round" />
                    <circle cx="60" cy="60" r={r} fill="none" stroke={c} strokeWidth="5" strokeDasharray={`${circ * 0.75 * f} ${circ}`} strokeLinecap="round" />
                  </g>
                );
              })}
            </svg>
            <p className="mt-1 font-secondary text-[10px] text-grey">Users per role</p>
          </div>

          <div className="col-span-3 rounded-xl border border-primary/40 bg-[#09131D] p-3">
            <p className="flex items-center gap-1.5 font-primary text-xs font-bold text-white">
              <FileWarning size={13} className="text-primary" /> Corrective actions
            </p>
            <ul className="mt-2 flex flex-col gap-2">
              {actions.map((a) => (
                <li key={a.title} className="flex items-center justify-between gap-2 border-b border-white/10 pb-2 last:border-0 last:pb-0">
                  <span className="truncate font-secondary text-[11px] text-white">{a.title}</span>
                  <span className={`shrink-0 rounded-full border px-2 py-0.5 font-secondary text-[9px] ${a.tone}`}>{a.tag}</span>
                </li>
              ))}
            </ul>
          </div>
        </div>

        <div className="mt-3 flex items-center justify-between rounded-xl border border-primary/40 bg-[#09131D] px-4 py-3">
          <span className="flex items-center gap-2 font-secondary text-[11px] text-white">
            <CircleCheck size={15} className="fill-[#1CEB34] text-[#09131D]" /> ISO 45001 audit · 0 major finding
          </span>
          <span className="flex items-center gap-1.5 font-secondary text-[11px] text-[#FFD600]">
            <TriangleAlert size={13} /> 2 trainings expiring
          </span>
        </div>
      </div>
    </div>
  );
}
