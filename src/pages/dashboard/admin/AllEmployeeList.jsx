import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flame, LayoutGrid, Pencil, ShieldPlus, Table2 } from "lucide-react";
import toast from "react-hot-toast";
import { secureApi } from "../../../lib/api";
import { money } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";
import Avatar from "../../../components/shared/Avatar";
import FireModal from "../../../components/admin/FireModal";
import SalaryModal from "../../../components/admin/SalaryModal";
import EmptyState from "../../../components/ui/EmptyState";
import { PageLoader } from "../../../components/ui/Spinner";

export const ADMIN_USERS_KEY = ["admin", "users"];

export default function AllEmployeeList() {
  const queryClient = useQueryClient();
  const [firing, setFiring] = useState(null);
  const [adjusting, setAdjusting] = useState(null);
  const [view, setView] = useState(() => localStorage.getItem("staffpulse-staff-view") || "table");

  const changeView = (v) => {
    setView(v);
    localStorage.setItem("staffpulse-staff-view", v);
  };

  const { data: people = [], isPending } = useQuery({
    queryKey: ADMIN_USERS_KEY,
    queryFn: async () => (await secureApi.get("/admin/users")).data,
  });

  const patchPerson = (id, changes) =>
    queryClient.setQueryData(ADMIN_USERS_KEY, (old = []) => old.map((p) => (p._id === id ? { ...p, ...changes } : p)));

  const makeHR = useMutation({
    mutationFn: async (person) => (await secureApi.patch(`/admin/users/${person._id}/make-hr`)).data,
    onSuccess: (_r, person) => {
      patchPerson(person._id, { role: "hr" });
      toast.success(`${person.name} is now an HR executive.`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const fire = useMutation({
    mutationFn: async (person) => (await secureApi.patch(`/admin/users/${person._id}/fire`)).data,
    onSuccess: (_r, person) => {
      patchPerson(person._id, { isFired: true });
      toast.success(`${person.name} has been fired and can no longer log in.`);
      setFiring(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const salary = useMutation({
    mutationFn: async ({ person, value }) => (await secureApi.patch(`/admin/users/${person._id}/salary`, { salary: value })).data,
    onSuccess: ({ salary: value }, { person }) => {
      patchPerson(person._id, { salary: value });
      toast.success(`${person.name}'s salary is now ${money(value)}.`);
      setAdjusting(null);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  // Shared by the table and the card grid.
  const renderMakeHR = (p) => {
    if (p.role === "hr") return <span className="text-xs font-bold text-pulse-700">HR</span>;
    if (p.isFired) return <span className="text-xs text-ink-400">—</span>;
    return (
      <button onClick={() => makeHR.mutate(p)} disabled={makeHR.isPending && makeHR.variables?._id === p._id} className="btn-outline btn-sm">
        <ShieldPlus className="size-3.5" /> Make HR
      </button>
    );
  };
  const renderFire = (p) =>
    p.isFired ? (
      <span className="rounded-full bg-ember-400/15 px-2.5 py-1 text-xs font-bold text-ember-600">Fired</span>
    ) : (
      <button onClick={() => setFiring(p)} className="btn-danger btn-sm">
        <Flame className="size-3.5" /> Fire
      </button>
    );
  const renderSalary = (p) => (
    <span className="inline-flex items-center gap-1.5">
      <span className="font-semibold tabular-nums">{money(p.salary)}</span>
      {!p.isFired && (
        <button onClick={() => setAdjusting(p)} className="rounded-md p-1 text-ink-400 hover:bg-pulse-50 hover:text-pulse-700" title="Adjust salary" aria-label={`Adjust ${p.name}'s salary`}>
          <Pencil className="size-3.5" />
        </button>
      )}
    </span>
  );

  const columns = useMemo(
    () => [
      {
        accessorKey: "name",
        header: "Name",
        cell: ({ row }) => (
          <div className="flex items-center gap-3">
            <Avatar src={row.original.photo} name={row.original.name} className="size-9" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink-900">{row.original.name}</p>
              <p className="truncate text-xs text-ink-500">{row.original.email}</p>
            </div>
          </div>
        ),
      },
      {
        accessorKey: "designation",
        header: "Designation",
        cell: ({ row }) => (
          <div>
            <p>{row.original.designation || "—"}</p>
            <p className={`text-xs font-bold ${row.original.role === "hr" ? "text-pulse-700" : "text-ink-400"}`}>
              {row.original.role === "hr" ? "HR" : "Employee"}
            </p>
          </div>
        ),
      },
      { accessorKey: "salary", header: "Salary", cell: ({ row }) => renderSalary(row.original) },
      {
        id: "makeHr",
        header: "Make HR",
        enableSorting: false,
        cell: ({ row }) => renderMakeHR(row.original),
      },
      {
        id: "fire",
        header: "Fire",
        enableSorting: false,
        cell: ({ row }) => renderFire(row.original),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [makeHR.isPending, makeHR.variables, salary.isPending]
  );

  return (
    <>
      <PageHeader title="All employees" subtitle="Verified employees and HR executives. Promote, fire or adjust salaries.">
        <div className="inline-flex rounded-xl bg-white p-1 ring-1 ring-ink-100" role="group" aria-label="Choose view">
          {[
            { v: "table", icon: Table2, label: "Table" },
            { v: "grid", icon: LayoutGrid, label: "Cards" },
          ].map(({ v, icon: Icon, label }) => (
            <button
              key={v}
              onClick={() => changeView(v)}
              aria-pressed={view === v}
              className={`flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-sm font-semibold transition ${view === v ? "bg-ink-900 text-white" : "text-ink-500 hover:text-ink-900"}`}
            >
              <Icon className="size-4" /> {label}
            </button>
          ))}
        </div>
      </PageHeader>

      {view === "grid" ? (
        isPending ? (
          <PageLoader />
        ) : people.length === 0 ? (
          <div className="card"><EmptyState title="No verified staff yet" message="Employees appear here once HR verifies them." /></div>
        ) : (
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
            {people.map((p) => (
              <article key={p._id} className={`card flex flex-col p-5 ${p.isFired ? "opacity-70" : ""}`}>
                <div className="flex items-center gap-3">
                  <Avatar src={p.photo} name={p.name} className="size-12" />
                  <div className="min-w-0">
                    <p className="truncate font-bold text-ink-900">{p.name}</p>
                    <p className="truncate text-sm text-ink-500">{p.designation || "—"}</p>
                  </div>
                  <span className={`ml-auto shrink-0 rounded-full px-2 py-0.5 text-xs font-bold ${p.role === "hr" ? "bg-pulse-50 text-pulse-700" : "bg-ink-50 text-ink-500"}`}>
                    {p.role === "hr" ? "HR" : "Employee"}
                  </span>
                </div>
                <div className="mt-4 flex items-center justify-between rounded-xl bg-canvas px-3 py-2 text-sm">
                  <span className="text-ink-500">Salary</span>
                  {renderSalary(p)}
                </div>
                <div className="mt-4 flex items-center justify-between gap-2">
                  {renderMakeHR(p)}
                  {renderFire(p)}
                </div>
              </article>
            ))}
          </div>
        )
      ) : (
      <DataTable
        columns={columns}
        data={people}
        loading={isPending}
        pageSize={10}
        getRowId={(row) => row._id}
        emptyTitle="No verified staff yet"
        emptyMessage="Employees appear here once HR verifies them."
      />
      )}
      <SalaryModal person={adjusting} onClose={() => setAdjusting(null)} onSave={(value) => salary.mutate({ person: adjusting, value })} busy={salary.isPending} />
      <FireModal person={firing} onClose={() => setFiring(null)} onConfirm={() => fire.mutate(firing)} busy={fire.isPending} />
    </>
  );
}
