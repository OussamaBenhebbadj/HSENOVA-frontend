import type { InputHTMLAttributes, ReactNode, SelectHTMLAttributes, TextareaHTMLAttributes } from "react";
import { Check, ChevronDown } from "lucide-react";
import { cn } from "./cn";

const control =
  "w-full rounded-lg border border-[#56616A] bg-transparent px-4 font-secondary text-sm text-white outline-none transition-colors placeholder:text-grey focus:border-primary disabled:opacity-60";

export function Label({ htmlFor, children }: { htmlFor?: string; children: ReactNode }) {
  return (
    <label htmlFor={htmlFor} className="mb-2 block font-secondary text-sm font-medium text-white">
      {children}
    </label>
  );
}

interface InputProps extends InputHTMLAttributes<HTMLInputElement> {
  icon?: ReactNode;
}

export function Input({ icon, className, ...props }: InputProps) {
  if (!icon) return <input className={cn(control, "h-11", className)} {...props} />;
  return (
    <div className={cn("flex h-11 items-center gap-2 rounded-lg border border-[#56616A] px-3 focus-within:border-primary", className)}>
      <span className="shrink-0 text-white">{icon}</span>
      <input
        className="h-full w-full min-w-0 bg-transparent font-secondary text-sm text-white outline-none placeholder:text-grey"
        {...props}
      />
    </div>
  );
}

export function Select({ className, children, ...props }: SelectHTMLAttributes<HTMLSelectElement>) {
  return (
    <div className={cn("relative", className)}>
      <select className={cn(control, "h-11 cursor-pointer appearance-none pr-10 [&>option]:bg-[#09131D]")} {...props}>
        {children}
      </select>
      <ChevronDown size={18} className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-white" />
    </div>
  );
}

export function Textarea({ className, ...props }: TextareaHTMLAttributes<HTMLTextAreaElement>) {
  return <textarea className={cn(control, "min-h-28 resize-y py-3", className)} {...props} />;
}

interface CheckboxProps {
  checked: boolean;
  onChange: (checked: boolean) => void;
  label?: ReactNode;
  disabled?: boolean;
  className?: string;
}

/** Case à cocher orange (maquettes : normes, permissions) */
export function Checkbox({ checked, onChange, label, disabled, className }: CheckboxProps) {
  return (
    <label
      className={cn(
        "relative inline-flex cursor-pointer items-center gap-3 select-none",
        disabled && "cursor-not-allowed opacity-60",
        className
      )}
    >
      <input
        type="checkbox"
        checked={checked}
        disabled={disabled}
        onChange={(e) => onChange(e.target.checked)}
        className="peer sr-only"
      />
      <span className="flex h-[18px] w-[18px] shrink-0 items-center justify-center rounded-[3px] border-2 border-primary peer-focus-visible:ring-2 peer-focus-visible:ring-primary/50">
        {checked && <Check size={12} strokeWidth={4} className="text-primary" />}
      </span>
      {label && <span className="font-secondary text-sm text-white">{label}</span>}
    </label>
  );
}
