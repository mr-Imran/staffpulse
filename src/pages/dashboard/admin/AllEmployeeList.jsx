import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Flame, ShieldPlus } from "lucide-react";
import toast from "react-hot-toast";
import { secureApi } from "../../../lib/api";
import { money } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";
import Avatar from "../../../components/shared/Avatar";
import FireModal from "../../../components/admin/FireModal";

export const ADMIN_USERS_KEY = ["admin", "users"];

export default function AllEmployeeList() {
  const queryClient = useQueryClient();
  const [firing, setFiring] = useState(null);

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
      { accessorKey: "salary", header: "Salary", cell: ({ getValue }) => <span className="font-semibold tabular-nums">{money(getValue())}</span> },
      {
        id: "makeHr",
        header: "Make HR",
        enableSorting: false,
        cell: ({ row }) => {
          const p = row.original;
          if (p.role === "hr") return <span className="text-xs font-bold text-pulse-700">HR</span>;
          if (p.isFired) return <span className="text-xs text-ink-400">—</span>;
          return (
            <button onClick={() => makeHR.mutate(p)} disabled={makeHR.isPending && makeHR.variables?._id === p._id} className="btn-outline btn-sm">
              <ShieldPlus className="size-3.5" /> Make HR
            </button>
          );
        },
      },
      {
        id: "fire",
        header: "Fire",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.isFired ? (
            <span className="rounded-full bg-ember-400/15 px-2.5 py-1 text-xs font-bold text-ember-600">Fired</span>
          ) : (
            <button onClick={() => setFiring(row.original)} className="btn-danger btn-sm">
              <Flame className="size-3.5" /> Fire
            </button>
          ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [makeHR.isPending, makeHR.variables]
  );

  return (
    <>
      <PageHeader title="All employees" subtitle="Verified employees and HR executives. Promote, fire or adjust salaries." />
      <DataTable
        columns={columns}
        data={people}
        loading={isPending}
        pageSize={10}
        getRowId={(row) => row._id}
        emptyTitle="No verified staff yet"
        emptyMessage="Employees appear here once HR verifies them."
      />
      <FireModal person={firing} onClose={() => setFiring(null)} onConfirm={() => fire.mutate(firing)} busy={fire.isPending} />
    </>
  );
}
