import { LoaderCircle, TriangleAlert } from "lucide-react";
import Button from "./Button";

export function LoadingState({ label = "Loading..." }: { label?: string }) {
  return (
    <div className="flex items-center gap-2 py-10 font-secondary text-sm text-grey" role="status">
      <LoaderCircle size={18} className="animate-spin text-primary" />
      {label}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry?: () => void }) {
  return (
    <div
      role="alert"
      className="flex flex-wrap items-center gap-3 rounded-xl border border-[#FF0000]/40 bg-[#3D1010]/40 px-4 py-3 font-secondary text-sm text-[#FF8080]"
    >
      <TriangleAlert size={18} />
      <span className="flex-1">{message}</span>
      {onRetry && (
        <Button size="sm" variant="secondary" onClick={onRetry}>
          Retry
        </Button>
      )}
    </div>
  );
}

export function EmptyState({ title, description }: { title: string; description?: string }) {
  return (
    <div className="py-10 text-center font-secondary">
      <p className="text-sm font-medium text-white">{title}</p>
      {description && <p className="mt-1 text-xs text-grey">{description}</p>}
    </div>
  );
}
