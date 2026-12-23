"use client";

import { useState, type ReactNode } from "react";
import { ChevronDown } from "lucide-react";
import Button from "./Button";
import { cn } from "./cn";

export interface SelectableItem {
  id: number;
  title: string;
  subtitle: string;
  badge?: ReactNode;
}

interface Props<T extends SelectableItem> {
  items: T[];
  selectedId: number | null;
  onSelect: (item: T) => void;
  /** Formulaire d'ajout en haut de liste */
  addPlaceholder: string;
  onAdd: (name: string) => Promise<boolean>;
  /** Contenu affiché quand on déplie un élément (chevron) */
  renderDetails?: (item: T) => ReactNode;
  emptyLabel?: string;
}

/**
 * Liste de gauche des écrans "Roles & permissions" et "Departments" :
 * champ + bouton "Add", éléments sélectionnables et dépliables.
 */
export default function SelectableList<T extends SelectableItem>({
  items,
  selectedId,
  onSelect,
  addPlaceholder,
  onAdd,
  renderDetails,
  emptyLabel = "Nothing here yet.",
}: Props<T>) {
  const [name, setName] = useState("");
  const [adding, setAdding] = useState(false);
  const [expandedId, setExpandedId] = useState<number | null>(null);

  async function handleAdd(e: React.FormEvent) {
    e.preventDefault();
    if (!name.trim()) return;
    setAdding(true);
    const ok = await onAdd(name.trim());
    setAdding(false);
    if (ok) setName("");
  }

  return (
    <div className="flex flex-col">
      <form onSubmit={handleAdd} className="flex gap-3">
        <input
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder={addPlaceholder}
          aria-label={addPlaceholder}
          maxLength={100}
          className="h-11 min-w-0 flex-1 rounded-lg border border-primary/50 bg-transparent px-4 font-secondary text-sm text-white outline-none placeholder:text-white/80 focus:border-primary"
        />
        <Button type="submit" loading={adding} className="h-11 min-w-28 text-base">
          + Add
        </Button>
      </form>

      <ul className="mt-6 flex flex-col gap-1">
        {items.length === 0 && <li className="py-6 text-center font-secondary text-sm text-grey">{emptyLabel}</li>}
        {items.map((item) => {
          const selected = item.id === selectedId;
          const expanded = item.id === expandedId;
          return (
            <li key={item.id} className={cn("rounded-lg", selected && "bg-[#7A3E12]")}>
              <div className="flex items-center gap-2 px-2">
                <button
                  type="button"
                  onClick={() => onSelect(item)}
                  aria-current={selected}
                  className="flex min-w-0 flex-1 flex-col items-start px-6 py-3 text-left font-secondary"
                >
                  <span className="flex items-center gap-2 text-sm font-semibold text-white">
                    {item.title}
                    {item.badge}
                  </span>
                  <span className="text-sm font-semibold text-white">{item.subtitle}</span>
                </button>
                {renderDetails && (
                  <button
                    type="button"
                    aria-label={`${expanded ? "Collapse" : "Expand"} ${item.title}`}
                    aria-expanded={expanded}
                    onClick={() => setExpandedId(expanded ? null : item.id)}
                    className="mr-4 flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/10"
                  >
                    <ChevronDown size={20} className={cn("transition-transform", expanded && "rotate-180")} />
                  </button>
                )}
              </div>
              {renderDetails && expanded && <div className="px-8 pb-4">{renderDetails(item)}</div>}
            </li>
          );
        })}
      </ul>
    </div>
  );
}
