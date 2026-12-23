import type { HTMLAttributes } from "react";
import { cn } from "./cn";

interface CardProps extends HTMLAttributes<HTMLDivElement> {
  /** "navy" : fond de page (dashboard) ; "panel" : fond gris des formulaires */
  tone?: "navy" | "panel";
}

export default function Card({ tone = "navy", className, ...props }: CardProps) {
  return (
    <div
      className={cn(
        "rounded-2xl border border-primary/40",
        tone === "navy" ? "bg-[#09131D]" : "bg-[#17181C]",
        className
      )}
      {...props}
    />
  );
}
