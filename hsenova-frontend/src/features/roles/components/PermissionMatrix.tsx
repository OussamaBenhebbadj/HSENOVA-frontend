import { Checkbox } from "@/src/components/ui/Field";
import type { PermissionAction, PermissionModule } from "../api";

const ACTIONS: { key: PermissionAction; label: string }[] = [
  { key: "create", label: "Create" },
  { key: "edit", label: "Edit" },
  { key: "delete", label: "Delete" },
  { key: "view", label: "View" },
];

interface Props {
  catalog: PermissionModule[];
  selected: Set<string>;
  readOnly: boolean;
  onToggle: (code: string, checked: boolean) => void;
}

/** Grille module x (Create / Edit / Delete / View) de la maquette */
export default function PermissionMatrix({ catalog, selected, readOnly, onToggle }: Props) {
  return (
    <div className="flex flex-col gap-5">
      {catalog.map((mod) => (
        <section key={mod.module}>
          <h3 className="font-secondary text-sm font-semibold uppercase tracking-wide text-white">{mod.label}</h3>
          <div className="mt-3 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {ACTIONS.map(({ key, label }) => {
              const code = mod.actions[key];
              if (!code) return <div key={key} aria-hidden />;
              return (
                <Checkbox
                  key={key}
                  checked={selected.has(code)}
                  disabled={readOnly}
                  onChange={(checked) => onToggle(code, checked)}
                  label={label}
                  className="h-11 justify-center rounded-lg border border-primary/40 px-3 hover:bg-white/5"
                />
              );
            })}
          </div>
        </section>
      ))}
    </div>
  );
}
