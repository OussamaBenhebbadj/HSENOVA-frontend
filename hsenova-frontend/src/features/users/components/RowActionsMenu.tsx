"use client";

import { useEffect, useRef, useState } from "react";
import { EllipsisVertical } from "lucide-react";
import { cn } from "@/src/components/ui/cn";

export interface MenuAction {
  label: string;
  onClick: () => void;
  danger?: boolean;
  disabled?: boolean;
}

/**
 * Menu "⋮" d'une ligne. Positionné en `fixed` pour ne pas être coupé
 * par le conteneur du tableau.
 */
export default function RowActionsMenu({ actions, label }: { actions: MenuAction[]; label: string }) {
  const [position, setPosition] = useState<{ top: number; right: number } | null>(null);
  const buttonRef = useRef<HTMLButtonElement>(null);

  useEffect(() => {
    if (!position) return;
    const openedAt = Date.now();
    const close = () => setPosition(null);
    // Ignore le défilement déclenché par l'ouverture elle-même (ligne ramenée à l'écran)
    const closeOnScroll = () => Date.now() - openedAt > 200 && close();
    window.addEventListener("click", close);
    window.addEventListener("scroll", closeOnScroll, true);
    window.addEventListener("resize", close);
    return () => {
      window.removeEventListener("click", close);
      window.removeEventListener("scroll", closeOnScroll, true);
      window.removeEventListener("resize", close);
    };
  }, [position]);

  function toggle(e: React.MouseEvent) {
    e.stopPropagation();
    if (position) return setPosition(null);
    const rect = buttonRef.current!.getBoundingClientRect();
    setPosition({ top: rect.bottom + 4, right: window.innerWidth - rect.right });
  }

  return (
    <>
      <button
        ref={buttonRef}
        type="button"
        onClick={toggle}
        aria-label={label}
        aria-haspopup="menu"
        aria-expanded={Boolean(position)}
        className="flex h-8 w-8 items-center justify-center rounded-md text-white hover:bg-white/10"
      >
        <EllipsisVertical size={18} />
      </button>

      {position && (
        <div
          role="menu"
          style={{ top: position.top, right: position.right }}
          className="fixed z-40 min-w-44 overflow-hidden rounded-xl border border-[#56616A] bg-[#17181C] py-1 shadow-2xl"
        >
          {actions.map((action) => (
            <button
              key={action.label}
              type="button"
              role="menuitem"
              disabled={action.disabled}
              onClick={() => {
                setPosition(null);
                action.onClick();
              }}
              className={cn(
                "block w-full px-4 py-2 text-left font-secondary text-sm hover:bg-white/5 disabled:cursor-not-allowed disabled:opacity-40",
                action.danger ? "text-[#FF4D4D]" : "text-white"
              )}
            >
              {action.label}
            </button>
          ))}
        </div>
      )}
    </>
  );
}
