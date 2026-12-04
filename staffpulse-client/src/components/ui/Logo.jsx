import { Link } from "react-router";

/** Brand mark: a heartbeat line inside a rounded square, plus the wordmark. */
export default function Logo({ light = false, className = "" }) {
  return (
    <Link to="/" className={`inline-flex items-center gap-2.5 ${className}`} aria-label="StaffPulse home">
      <svg viewBox="0 0 32 32" className="size-9 shrink-0" aria-hidden="true">
        <rect width="32" height="32" rx="9" fill={light ? "#ffffff" : "#0b1b2b"} />
        <path
          d="M5 17h5l3-7 5 13 3-6h6"
          fill="none"
          stroke={light ? "#0d8376" : "#2dc0aa"}
          strokeWidth="2.6"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      <span className={`text-xl font-extrabold tracking-tight ${light ? "text-white" : "text-ink-900"}`}>
        Staff<span className={light ? "text-pulse-300" : "text-pulse-600"}>Pulse</span>
      </span>
    </Link>
  );
}
