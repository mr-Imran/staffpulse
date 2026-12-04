import { Link } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowRight, BadgeCheck, Briefcase, CircleDollarSign, Landmark, Mail } from "lucide-react";
import { secureApi } from "../../lib/api";
import { money } from "../../lib/format";
import useRole from "../../hooks/useRole";
import { NAV } from "../../layouts/DashboardLayout";
import Avatar from "../../components/shared/Avatar";
import PageHeader from "../../components/shared/PageHeader";
import { PageLoader } from "../../components/ui/Spinner";

const BLURB = {
  "/dashboard/work-sheet": "Log today's tasks and fix earlier entries.",
  "/dashboard/payment-history": "Every salary you've been paid, month by month.",
  "/dashboard/employee-list": "Verify employees and send salary requests.",
  "/dashboard/progress": "Filter everyone's work by person and month.",
  "/dashboard/all-employee-list": "Promote, fire and adjust salaries.",
  "/dashboard/payroll": "Pay salary requests approved by HR.",
  "/dashboard/messages": "Read what visitors sent through Contact us.",
};

export default function Overview() {
  const { role } = useRole();
  const { data: me, isPending } = useQuery({
    queryKey: ["me"],
    queryFn: async () => (await secureApi.get("/users/me")).data,
  });

  if (isPending) return <PageLoader />;

  const facts = [
    { icon: Mail, label: "Email", value: me?.email },
    { icon: Briefcase, label: "Designation", value: me?.designation || "Not set" },
    { icon: CircleDollarSign, label: "Monthly salary", value: me?.salary ? money(me.salary) : "Not set" },
    { icon: Landmark, label: "Bank account", value: me?.bank_account_no || "Not set" },
  ];

  return (
    <>
      <PageHeader title={`Hello, ${(me?.name || "there").split(" ")[0]}`} subtitle="Here's your profile and where to go next." />

      <section className="card flex flex-col gap-6 p-6 sm:flex-row sm:items-center">
        <Avatar src={me?.photo} name={me?.name} className="size-20 text-2xl" />
        <div className="flex-1">
          <div className="flex flex-wrap items-center gap-2">
            <h2 className="text-xl font-bold text-ink-900">{me?.name}</h2>
            <span className="rounded-full bg-pulse-50 px-2.5 py-0.5 text-xs font-bold text-pulse-700 capitalize">{role === "hr" ? "HR" : role}</span>
            {role === "employee" && (
              me?.isVerified ? (
                <span className="inline-flex items-center gap-1 rounded-full bg-pulse-600 px-2.5 py-0.5 text-xs font-bold text-white">
                  <BadgeCheck className="size-3.5" /> Verified
                </span>
              ) : (
                <span className="rounded-full bg-ember-400/15 px-2.5 py-0.5 text-xs font-bold text-ember-600">Awaiting HR verification</span>
              )
            )}
          </div>
          <dl className="mt-4 grid gap-4 sm:grid-cols-2">
            {facts.map(({ icon: Icon, label, value }) => (
              <div key={label} className="flex gap-3">
                <Icon className="mt-0.5 size-4 shrink-0 text-ink-400" />
                <div className="min-w-0">
                  <dt className="text-xs font-semibold text-ink-400">{label}</dt>
                  <dd className="truncate text-sm font-semibold text-ink-800">{value}</dd>
                </div>
              </div>
            ))}
          </dl>
        </div>
      </section>

      <section className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {(NAV[role] || []).map(({ to, label, icon: Icon }) => (
          <Link key={to} to={to} className="card group p-5 transition hover:border-pulse-200 hover:shadow-md">
            <Icon className="size-6 text-pulse-600" />
            <p className="mt-4 flex items-center justify-between font-bold text-ink-900">
              {label} <ArrowRight className="size-4 text-ink-300 transition group-hover:translate-x-1 group-hover:text-pulse-600" />
            </p>
            <p className="mt-1 text-sm text-ink-500">{BLURB[to]}</p>
          </Link>
        ))}
      </section>
    </>
  );
}
