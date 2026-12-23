"use client";

import { useEffect, type ReactNode } from "react";
import { X } from "lucide-react";

interface DrawerProps {
  open: boolean;
  title: string;
  onClose: () => void;
  children: ReactNode;
}

/** Panneau latéral droit avec voile (ex. "Invite User") */
export default function Drawer({ open, title, onClose, children }: DrawerProps) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 flex justify-end">
      <button
        type="button"
        aria-label="Close"
        onClick={onClose}
        className="absolute inset-0 cursor-default bg-[#B4B4B4]/40"
      />
      <aside
        role="dialog"
        aria-modal="true"
        aria-label={title}
        className="relative flex h-full w-full max-w-[480px] flex-col overflow-y-auto bg-[#09131D] px-8 py-6 shadow-2xl"
      >
        <button
          type="button"
          onClick={onClose}
          aria-label="Close"
          className="ml-auto flex h-10 w-10 items-center justify-center rounded-lg border border-[#56616A] bg-[#1E2A38] text-white hover:bg-white/10"
        >
          <X size={20} />
        </button>
        <h2 className="mt-4 font-primary text-3xl font-bold text-white">{title}</h2>
        <div className="mt-8 flex-1">{children}</div>
      </aside>
    </div>
  );
}
