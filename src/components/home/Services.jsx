import { BarChart3, Banknote, ClipboardList, ShieldCheck, UserCog, Headset } from "lucide-react";
import SectionTitle from "../ui/SectionTitle";

const services = [
  {
    icon: ClipboardList,
    title: "Daily work sheets",
    text: "Staff log sales, support, content and paperwork hours from one row of inputs, and fix mistakes later in a click.",
  },
  {
    icon: ShieldCheck,
    title: "Employee verification",
    text: "HR checks each new hire's details and marks them verified. Only verified people can be put on payroll.",
  },
  {
    icon: Banknote,
    title: "Card-based payroll",
    text: "Admin pays each approved salary through a secure card payment, and the same month can never be paid twice.",
  },
  {
    icon: BarChart3,
    title: "Salary history charts",
    text: "Every employee's paid salaries plotted month by month, so reviews start from real numbers.",
  },
  {
    icon: UserCog,
    title: "Team management",
    text: "Promote a strong performer to HR, adjust pay upward, or close an account when someone leaves.",
  },
  {
    icon: Headset,
    title: "Onboarding support",
    text: "Our team helps you set up roles and import your staff list, and answers questions within one working day.",
  },
];

export default function Services() {
  return (
    <section id="services" className="container-x scroll-mt-20 py-20 lg:py-28">
      <SectionTitle
        eyebrow="What we do"
        title="One place for work, people and pay"
        subtitle="StaffPulse replaces the timesheet spreadsheet, the HR inbox and the payroll checklist with three dashboards that talk to each other."
      />
      <div className="mt-14 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
        {services.map(({ icon: Icon, title, text }) => (
          <article key={title} className="card group p-6 transition hover:-translate-y-1 hover:border-pulse-200 hover:shadow-lg">
            <span className="grid size-12 place-items-center rounded-xl bg-pulse-50 text-pulse-700 transition group-hover:bg-pulse-600 group-hover:text-white">
              <Icon className="size-6" />
            </span>
            <h3 className="mt-5 text-lg font-bold text-ink-900">{title}</h3>
            <p className="mt-2 text-sm leading-relaxed text-ink-500">{text}</p>
          </article>
        ))}
      </div>
    </section>
  );
}
