import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { Clock, ListChecks, RotateCcw, Users } from "lucide-react";
import { secureApi } from "../../../lib/api";
import { formatDay, MONTHS } from "../../../lib/format";
import { TASK_STYLE } from "../../../components/work/constants";
import SelectField from "../../../components/form/SelectField";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";

const MONTH_OPTIONS = [{ value: "", label: "All months" }, ...MONTHS.map((m, i) => ({ value: i + 1, label: m }))];
const thisYear = new Date().getFullYear();
const YEAR_OPTIONS = Array.from({ length: 5 }, (_, i) => ({ value: thisYear - i, label: String(thisYear - i) }));

export default function Progress() {
  const [email, setEmail] = useState("");
  const [month, setMonth] = useState("");
  const [year, setYear] = useState(thisYear);

  const { data: people = [] } = useQuery({
    queryKey: ["works", "employees"],
    queryFn: async () => (await secureApi.get("/works/employees")).data,
  });

  const { data: works = [], isPending, isPlaceholderData } = useQuery({
    queryKey: ["works", "all", { email, month, year }],
    queryFn: async () => {
      const params = new URLSearchParams({ year: String(year) });
      if (email) params.set("email", email);
      if (month) params.set("month", String(month));
      return (await secureApi.get(`/works?${params}`)).data;
    },
    placeholderData: keepPreviousData,
  });

  const employeeOptions = [{ value: "", label: "All employees" }, ...people.map((p) => ({ value: p.email, label: p.name || p.email }))];

  // Sums follow the filters, so picking one employee shows only their hours.
  const totalHours = works.reduce((s, w) => s + (Number(w.hours) || 0), 0);
  const peopleCount = new Set(works.map((w) => w.email)).size;
  const selectedName = people.find((p) => p.email === email)?.name;
  const period = month ? `${MONTHS[month - 1]} ${year}` : `${year}`;

  const columns = useMemo(
    () => [
      { accessorKey: "name", header: "Employee", cell: ({ row }) => (
        <div>
          <p className="font-semibold text-ink-900">{row.original.name}</p>
          <p className="text-xs text-ink-500">{row.original.email}</p>
        </div>
      ) },
      { accessorKey: "task", header: "Task", cell: ({ getValue }) => (
        <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TASK_STYLE[getValue()] || "bg-ink-50 text-ink-700"}`}>{getValue()}</span>
      ) },
      { accessorKey: "hours", header: "Hours", cell: ({ getValue }) => <span className="font-semibold tabular-nums">{getValue()} h</span> },
      { accessorKey: "date", header: "Date", sortingFn: "datetime", cell: ({ getValue }) => formatDay(getValue()) },
    ],
    []
  );

  const tiles = [
    { icon: Clock, label: selectedName ? `${selectedName.split(" ")[0]}'s hours` : "Total hours", value: `${totalHours} h` },
    { icon: ListChecks, label: "Work entries", value: works.length },
    { icon: Users, label: "Employees", value: peopleCount },
  ];

  return (
    <>
      <PageHeader title="Progress" subtitle="Every work record posted by employees. Filter by person and month." />

      <div className="card mb-4 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.5fr_1fr_0.8fr_auto] lg:items-end">
        <div>
          <label htmlFor="f-emp" className="label">Employee</label>
          <SelectField id="f-emp" value={email} onChange={setEmail} options={employeeOptions} />
        </div>
        <div>
          <label htmlFor="f-month" className="label">Month</label>
          <SelectField id="f-month" value={month} onChange={setMonth} options={MONTH_OPTIONS} />
        </div>
        <div>
          <label htmlFor="f-year" className="label">Year</label>
          <SelectField id="f-year" value={year} onChange={setYear} options={YEAR_OPTIONS} />
        </div>
        <button
          onClick={() => { setEmail(""); setMonth(""); setYear(thisYear); }}
          className="btn-outline h-[42px]"
          disabled={!email && !month && year === thisYear}
        >
          <RotateCcw className="size-4" /> Reset
        </button>
      </div>

      {/* Work-hour summary for the current filter */}
      <div className="mb-6 grid gap-3 sm:grid-cols-3">
        {tiles.map(({ icon: Icon, label, value }, i) => (
          <div key={label} className={`rounded-2xl p-5 ${i === 0 ? "bg-pulse-600 text-white" : "card"}`}>
            <div className="flex items-center justify-between">
              <p className={`text-sm font-semibold ${i === 0 ? "text-pulse-50" : "text-ink-500"}`}>{label}</p>
              <Icon className={`size-5 ${i === 0 ? "text-pulse-100" : "text-pulse-600"}`} />
            </div>
            <p className="mt-2 text-3xl font-extrabold tabular-nums">{value}</p>
            <p className={`text-xs ${i === 0 ? "text-pulse-100" : "text-ink-400"}`}>{period}</p>
          </div>
        ))}
      </div>

      <div className={isPlaceholderData ? "opacity-60 transition" : "transition"}>
        <DataTable
          columns={columns}
          data={works}
          loading={isPending}
          pageSize={10}
          getRowId={(row) => row._id}
          emptyTitle="No work found"
          emptyMessage="No one logged work for this filter. Try another month or employee."
        />
      </div>
    </>
  );
}
