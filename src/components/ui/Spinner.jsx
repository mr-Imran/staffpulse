import { Loader2 } from "lucide-react";

export default function Spinner({ className = "size-5" }) {
  return <Loader2 className={`animate-spin text-pulse-600 ${className}`} aria-hidden="true" />;
}

/** Centered loader for whole pages and panels. */
export function PageLoader({ label = "Loading" }) {
  return (
    <div className="flex min-h-[40vh] flex-col items-center justify-center gap-3 text-ink-500" role="status">
      <Spinner className="size-8" />
      <span className="text-sm font-medium">{label}…</span>
    </div>
  );
}
