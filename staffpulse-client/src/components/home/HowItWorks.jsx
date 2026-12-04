import { ClipboardList, ShieldCheck, Banknote } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";

const steps = [
  {
    icon: ClipboardList,
    role: "Employee",
    title: "Log the work",
    text: "Pick a task, enter the hours and the date, press Add. The entry appears at the top of your sheet straight away.",
  },
  {
    icon: ShieldCheck,
    role: "HR",
    title: "Verify and request pay",
    text: "HR verifies new staff, reviews monthly progress, and sends a salary request for the month to the admin.",
  },
  {
    icon: Banknote,
    role: "Admin",
    title: "Approve and pay",
    text: "Admin pays the request by card. The payment date fills in and the employee sees it in their history.",
  },
];

export default function HowItWorks() {
  return (
    <section className="relative overflow-hidden bg-ink-900 py-20 lg:py-28">
      <div aria-hidden="true" className="absolute top-0 left-1/2 h-px w-2/3 -translate-x-1/2 bg-gradient-to-r from-transparent via-pulse-400/60 to-transparent" />
      <div className="container-x">
        <SectionTitle
          light
          eyebrow="How it works"
          title="Three roles, one simple loop"
          subtitle="Each person sees only what they need. The hand-offs between them happen inside StaffPulse."
        />
        <ol className="mt-14 grid gap-6 md:grid-cols-3">
          {steps.map(({ icon: Icon, role, title, text }, i) => (
            <li key={title} className="relative rounded-2xl border border-white/10 bg-white/[0.04] p-6">
              <div className="flex items-center justify-between">
                <span className="grid size-12 place-items-center rounded-xl bg-pulse-500/15 text-pulse-300">
                  <Icon className="size-6" />
                </span>
                <span className="text-5xl font-extrabold text-white/10">0{i + 1}</span>
              </div>
              <p className="mt-5 text-xs font-bold tracking-widest text-ember-400 uppercase">{role}</p>
              <h3 className="mt-1 text-xl font-bold text-white">{title}</h3>
              <p className="mt-2 text-sm leading-relaxed text-ink-300">{text}</p>
            </li>
          ))}
        </ol>
      </div>
    </section>
  );
}
