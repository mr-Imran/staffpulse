import { useState } from "react";

/** Photo with an initials fallback when the image is missing or broken. */
export default function Avatar({ src, name = "", className = "size-10" }) {
  const [broken, setBroken] = useState(false);
  const initials = name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0]?.toUpperCase())
    .join("") || "?";

  if (!src || broken) {
    return (
      <span className={`grid shrink-0 place-items-center rounded-full bg-pulse-100 font-bold text-pulse-800 ${className}`} aria-label={name}>
        <span className="text-[0.8em]">{initials}</span>
      </span>
    );
  }
  return (
    <img
      src={src}
      alt={name}
      referrerPolicy="no-referrer"
      onError={() => setBroken(true)}
      className={`shrink-0 rounded-full object-cover ${className}`}
    />
  );
}
