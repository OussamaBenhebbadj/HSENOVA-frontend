import { initials } from "@/src/lib/format";
import { cn } from "./cn";

interface AvatarProps {
  firstName?: string | null;
  lastName?: string | null;
  email?: string | null;
  size?: "sm" | "md" | "lg";
  className?: string;
}

const sizes = { sm: "h-8 w-8 text-[10px]", md: "h-10 w-10 text-xs", lg: "h-12 w-12 text-sm" };

export default function Avatar({ firstName, lastName, email, size = "md", className }: AvatarProps) {
  return (
    <span
      aria-hidden
      className={cn(
        "flex shrink-0 items-center justify-center rounded-full bg-primary font-secondary font-semibold text-white",
        sizes[size],
        className
      )}
    >
      {initials(firstName, lastName, email)}
    </span>
  );
}
