import { Check } from "lucide-react";
import Logo from "../../components/ui/Logo";

/** Split layout shared by Login and Register. */
export default function AuthShell({ title, subtitle, children, points }) {
  return (
    <div className="container-x py-10 lg:py-16">
      <div className="mx-auto grid max-w-5xl overflow-hidden rounded-3xl border border-ink-100 bg-white shadow-xl shadow-ink-900/5 lg:grid-cols-[0.9fr_1.1fr]">
        <aside className="relative hidden flex-col justify-between overflow-hidden bg-ink-900 p-10 lg:flex">
          <div aria-hidden="true" className="absolute -top-20 -right-20 size-72 rounded-full bg-pulse-500/25 blur-3xl" />
          <Logo light className="relative" />
          <div className="relative">
            <p className="text-2xl font-extrabold text-white">Work logged. People verified. Salaries paid.</p>
            <ul className="mt-6 space-y-3">
              {points.map((p) => (
                <li key={p} className="flex gap-3 text-sm text-ink-200">
                  <span className="mt-0.5 grid size-5 shrink-0 place-items-center rounded-full bg-pulse-500/20 text-pulse-300">
                    <Check className="size-3" />
                  </span>
                  {p}
                </li>
              ))}
            </ul>
          </div>
          <p className="relative text-xs text-ink-400">Your data is protected with role-based access.</p>
        </aside>
        <div className="p-6 sm:p-10">
          <h1 className="text-2xl font-extrabold tracking-tight text-ink-900 sm:text-3xl">{title}</h1>
          <p className="mt-1.5 text-sm text-ink-500">{subtitle}</p>
          <div className="mt-8">{children}</div>
        </div>
      </div>
    </div>
  );
}
