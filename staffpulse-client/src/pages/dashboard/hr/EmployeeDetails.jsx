import { Link, useParams } from "react-router";
import { useQuery } from "@tanstack/react-query";
import { ArrowLeft, BarChart3 } from "lucide-react";
import { Bar, BarChart, CartesianGrid, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { secureApi } from "../../../lib/api";
import { money, MONTHS } from "../../../lib/format";
import Avatar from "../../../components/shared/Avatar";
import EmptyState from "../../../components/ui/EmptyState";
import { PageLoader } from "../../../components/ui/Spinner";

function ChartTooltip({ active, payload }) {
  if (!active || !payload?.length) return null;
  const p = payload[0].payload;
  return (
    <div className="rounded-xl border border-ink-100 bg-white px-3 py-2 text-sm shadow-lg">
      <p className="font-bold text-ink-900">{p.fullLabel}</p>
      <p className="text-ink-600">{money(p.amount)}</p>
    </div>
  );
}

export default function EmployeeDetails() {
  const { id } = useParams();
  const { data, isPending, isError } = useQuery({
    queryKey: ["employee-details", id],
    queryFn: async () => (await secureApi.get(`/employees/${id}/details`)).data,
  });

  if (isPending) return <PageLoader />;
  if (isError || !data) {
    return (
      <EmptyState title="Employee not found" message="This employee may have been removed or the link is wrong.">
        <Link to="/dashboard/employee-list" className="btn-outline mt-3">Back to employee list</Link>
      </EmptyState>
    );
  }

  const { user, payments } = data;
  const chartData = payments.map((p) => ({
    label: `${MONTHS[p.month - 1].slice(0, 3)} ${p.year}`,
    fullLabel: `${MONTHS[p.month - 1]} ${p.year}`,
    amount: p.amount,
  }));
  const total = payments.reduce((s, p) => s + p.amount, 0);

  return (
    <>
      <Link to="/dashboard/employee-list" className="mb-5 inline-flex items-center gap-1.5 text-sm font-semibold text-ink-500 hover:text-pulse-700">
        <ArrowLeft className="size-4" /> Employee list
      </Link>

      <section className="card relative overflow-hidden p-6 sm:p-8">
        <div aria-hidden="true" className="absolute inset-x-0 top-0 h-24 bg-gradient-to-r from-ink-900 to-pulse-800" />
        <div className="relative flex flex-col items-start gap-5 pt-8 sm:flex-row sm:items-end">
          <Avatar src={user.photo} name={user.name} className="size-28 text-3xl ring-4 ring-white" />
          <div className="flex-1">
            <h1 className="text-2xl font-extrabold text-ink-900">{user.name}</h1>
            <p className="font-semibold text-pulse-700">{user.designation || "No designation"}</p>
            <p className="text-sm text-ink-500">{user.email}</p>
          </div>
          <dl className="grid grid-cols-2 gap-6 text-sm">
            <div>
              <dt className="text-ink-400">Current salary</dt>
              <dd className="text-lg font-extrabold text-ink-900">{money(user.salary)}</dd>
            </div>
            <div>
              <dt className="text-ink-400">Paid so far</dt>
              <dd className="text-lg font-extrabold text-ink-900">{money(total)}</dd>
            </div>
          </dl>
        </div>
      </section>

      <section className="card mt-6 p-4 sm:p-6">
        <h2 className="flex items-center gap-2 font-bold text-ink-900">
          <BarChart3 className="size-5 text-pulse-600" /> Salary vs month
        </h2>
        <p className="text-sm text-ink-500">Every salary paid to {user.name.split(" ")[0]}, in month order.</p>

        {chartData.length === 0 ? (
          <EmptyState title="No salary paid yet" message="Bars appear here once the admin pays a salary request for this employee." />
        ) : (
          <div className="mt-6 h-80">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={chartData} margin={{ top: 10, right: 10, bottom: 30, left: 20 }}>
                <CartesianGrid strokeDasharray="3 3" vertical={false} stroke="#e3e9f0" />
                <XAxis
                  dataKey="label"
                  tick={{ fontSize: 12, fill: "#4b6480" }}
                  tickLine={false}
                  axisLine={{ stroke: "#c6d2de" }}
                  label={{ value: "Month and year", position: "insideBottom", offset: -20, fill: "#364c66", fontSize: 13, fontWeight: 600 }}
                />
                <YAxis
                  tick={{ fontSize: 12, fill: "#4b6480" }}
                  tickLine={false}
                  axisLine={false}
                  tickFormatter={(v) => `$${v.toLocaleString()}`}
                  width={70}
                  label={{ value: "Salary (USD)", angle: -90, position: "insideLeft", offset: -10, fill: "#364c66", fontSize: 13, fontWeight: 600, style: { textAnchor: "middle" } }}
                />
                <Tooltip content={<ChartTooltip />} cursor={{ fill: "#effcf9" }} />
                <Bar dataKey="amount" name="Salary" fill="#14a491" radius={[6, 6, 0, 0]} maxBarSize={56} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        )}
      </section>
    </>
  );
}
