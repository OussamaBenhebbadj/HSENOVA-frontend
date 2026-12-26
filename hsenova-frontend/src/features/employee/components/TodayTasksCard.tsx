"use client";

import { useState } from "react";
import Link from "next/link";
import Card from "@/src/components/ui/Card";
import { useToast } from "@/src/components/providers/ToastProvider";
import { errorMessage } from "@/src/lib/api";
import { acknowledgeDocument, notifyBadgesChanged, type EmployeeTask } from "../api";
import { dueLabel } from "../format";
import TaskIcon from "./TaskIcon";

// Bouton d'action de chaque type de tâche
const ACTIONS = {
  training: { label: "Continue", href: "/employee/training" },
  capa: { label: "Update", href: "/employee/tasks" },
  document: { label: "Acknowledge", href: null },
};

/**
 * Choisit les tâches affichées : la plus urgente de chaque type d'abord
 * (action, formation, document), puis les suivantes par échéance.
 * La liste reçue est déjà triée par échéance.
 */
function pickTasks(tasks: EmployeeTask[], max: number) {
  const firstOfEachType = tasks.filter((t, i) => tasks.findIndex((x) => x.type === t.type) === i);
  const rest = tasks.filter((t) => !firstOfEachType.includes(t));
  return [...firstOfEachType, ...rest].slice(0, max);
}

const buttonClass =
  "inline-flex h-8 min-w-28 shrink-0 items-center justify-center rounded-md border border-white/80 px-4 font-secondary text-xs font-medium text-white transition-colors hover:bg-white/10 disabled:opacity-50";

interface Props {
  tasks: EmployeeTask[];
  onChanged: () => void;
}

export default function TodayTasksCard({ tasks, onChanged }: Props) {
  const toast = useToast();
  const [busyId, setBusyId] = useState<number | null>(null);

  async function acknowledge(task: EmployeeTask) {
    setBusyId(task.id);
    try {
      toast.success((await acknowledgeDocument(task.id)).message);
      notifyBadgesChanged();
      onChanged();
    } catch (err) {
      toast.error(errorMessage(err));
    } finally {
      setBusyId(null);
    }
  }

  return (
    <Card className="flex flex-col p-6">
      <div className="flex items-center justify-between">
        <h2 className="font-primary text-lg font-bold text-white">Today&apos;s tasks</h2>
        <Link href="/employee/tasks" className="font-secondary text-sm text-primary hover:underline">
          View all
        </Link>
      </div>

      {tasks.length === 0 ? (
        <p className="py-16 text-center font-secondary text-sm text-grey">Nothing to do today. Well done!</p>
      ) : (
        <ul className="mt-4">
          {pickTasks(tasks, 3).map((task) => {
            const due = dueLabel(task.dueDate);
            const action = ACTIONS[task.type];
            return (
              <li key={`${task.type}-${task.id}`} className="flex items-center gap-4 border-b border-white/15 py-4 last:border-0">
                <TaskIcon type={task.type} />
                <div className="min-w-0 flex-1 font-secondary">
                  <p className="text-sm text-white">{task.title}</p>
                  <p className={`text-sm ${due?.urgent ? "text-[#FF3B1F]" : "text-white/70"}`}>
                    {due?.label ?? (task.type === "document" ? "Waiting for acknowledgement" : task.subtitle)}
                  </p>
                </div>
                {action.href ? (
                  <Link href={action.href} className={buttonClass}>
                    {action.label}
                  </Link>
                ) : (
                  <button type="button" className={buttonClass} disabled={busyId === task.id} onClick={() => acknowledge(task)}>
                    {busyId === task.id ? "Saving..." : action.label}
                  </button>
                )}
              </li>
            );
          })}
        </ul>
      )}
    </Card>
  );
}
