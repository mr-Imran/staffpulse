export default function SectionTitle({ eyebrow, title, subtitle, align = "center", light = false }) {
  const alignment = align === "center" ? "mx-auto text-center" : "";
  return (
    <div className={`max-w-2xl ${alignment}`}>
      {eyebrow && <p className="eyebrow">{eyebrow}</p>}
      <h2 className={`mt-2 text-3xl font-extrabold tracking-tight text-balance sm:text-4xl ${light ? "text-white" : "text-ink-900"}`}>
        {title}
      </h2>
      {subtitle && <p className={`mt-3 text-base text-pretty ${light ? "text-ink-200" : "text-ink-500"}`}>{subtitle}</p>}
    </div>
  );
}
