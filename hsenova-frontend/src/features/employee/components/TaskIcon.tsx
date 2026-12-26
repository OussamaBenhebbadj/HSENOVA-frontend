import { Award, FlaskConical, Files } from "lucide-react";
import type { EmployeeTaskType } from "../api";

const ICONS = {
  training: { icon: Award, color: "#FFD600", bg: "#3E3710" },
  capa: { icon: FlaskConical, color: "#FF3B1F", bg: "#5A1A0F" },
  document: { icon: Files, color: "#FF7300", bg: "#47250F" },
};

export default function TaskIcon({ type }: { type: EmployeeTaskType }) {
  const { icon: Icon, color, bg } = ICONS[type];
  return (
    <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full" style={{ backgroundColor: bg }}>
      <Icon size={26} style={{ color }} />
    </span>
  );
}
