import { Check } from "lucide-react";
import { cn } from "@/src/components/ui/cn";

/** Progression 1 - 2 - 3 de la maquette (vert = fait, orange = en cours) */
export default function Stepper({ steps, current }: { steps: string[]; current: number }) {
  return (
    <ol className="flex w-full max-w-[720px] items-start" aria-label="Progress">
      {steps.map((label, i) => {
        const done = i < current;
        const active = i === current;
        return (
          <li key={label} className={cn("flex items-start", i < steps.length - 1 && "flex-1")}>
            <div className="flex w-24 flex-col items-center text-center" aria-current={active ? "step" : undefined}>
              <span
                className={cn(
                  "flex h-14 w-14 items-center justify-center rounded-full font-secondary text-xl",
                  done && "bg-[#22C55E] text-white",
                  active && "bg-primary text-white",
                  !done && !active && "border border-white/60 text-white/80"
                )}
              >
                {done ? <Check size={24} strokeWidth={3} /> : i + 1}
              </span>
              <span className={cn("mt-3 font-secondary text-sm", done ? "text-[#22C55E]" : active ? "text-white" : "text-white/70")}>
                {label}
              </span>
            </div>
            {i < steps.length - 1 && (
              <span className={cn("mt-7 h-px flex-1", done ? "bg-[#22C55E]" : "bg-white/40")} aria-hidden />
            )}
          </li>
        );
      })}
    </ol>
  );
}
