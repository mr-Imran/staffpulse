import { ChevronLeft, ChevronRight } from "lucide-react";

/** Numbered pager; collapses long ranges with ellipses. */
export default function Pagination({ page, totalPages, onChange, summary }) {
  const pages = [];
  for (let p = 1; p <= totalPages; p++) {
    if (p === 1 || p === totalPages || Math.abs(p - page) <= 1) pages.push(p);
    else if (pages[pages.length - 1] !== "…") pages.push("…");
  }
  const btn = "grid size-9 place-items-center rounded-lg text-sm font-semibold transition disabled:opacity-40";

  return (
    <nav className="flex flex-col items-center justify-between gap-3 sm:flex-row" aria-label="Pagination">
      <p className="text-xs text-ink-500">
        Page {page} of {totalPages}
        {summary ? ` · ${summary}` : ""}
      </p>
      <div className="flex items-center gap-1">
        <button className={`${btn} hover:bg-ink-100`} onClick={() => onChange(page - 1)} disabled={page <= 1} aria-label="Previous page">
          <ChevronLeft className="size-4" />
        </button>
        {pages.map((p, i) =>
          p === "…" ? (
            <span key={`gap-${i}`} className="px-1 text-ink-400">…</span>
          ) : (
            <button
              key={p}
              onClick={() => onChange(p)}
              aria-current={p === page ? "page" : undefined}
              className={`${btn} ${p === page ? "bg-pulse-600 text-white" : "text-ink-600 hover:bg-ink-100"}`}
            >
              {p}
            </button>
          )
        )}
        <button className={`${btn} hover:bg-ink-100`} onClick={() => onChange(page + 1)} disabled={page >= totalPages} aria-label="Next page">
          <ChevronRight className="size-4" />
        </button>
      </div>
    </nav>
  );
}
