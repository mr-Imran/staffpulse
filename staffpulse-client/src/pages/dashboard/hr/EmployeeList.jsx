import { useMemo, useState } from "react";
import { Link } from "react-router";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Banknote, Eye, Search } from "lucide-react";
import toast from "react-hot-toast";
import { secureApi } from "../../../lib/api";
import { money } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";
import Avatar from "../../../components/shared/Avatar";
import PayRequestModal from "../../../components/hr/PayRequestModal";

export const EMPLOYEES_KEY = ["employees"];

export default function EmployeeList() {
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [paying, setPaying] = useState(null);

  const { data: employees = [], isPending } = useQuery({
    queryKey: EMPLOYEES_KEY,
    queryFn: async () => (await secureApi.get("/employees")).data,
  });

  const toggleVerify = useMutation({
    mutationFn: async (id) => (await secureApi.patch(`/employees/${id}/verify`)).data,
    onSuccess: ({ isVerified }, id) => {
      queryClient.setQueryData(EMPLOYEES_KEY, (old = []) => old.map((e) => (e._id === id ? { ...e, isVerified } : e)));
      const name = employees.find((e) => e._id === id)?.name || "Employee";
      toast.success(isVerified ? `${name} is now verified.` : `${name} is no longer verified.`);
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    if (!q) return employees;
    return employees.filter((e) => e.name?.toLowerCase().includes(q) || e.email?.toLowerCase().includes(q));
  }, [employees, search]);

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
              <p className="truncate text-xs text-ink-500">{row.original.designation}</p>
            </div>
          </div>
        ),
      },
      { accessorKey: "email", header: "Email" },
      {
        accessorKey: "isVerified",
        header: "Verified",
        cell: ({ row }) => {
          const verified = !!row.original.isVerified;
          const busy = toggleVerify.isPending && toggleVerify.variables === row.original._id;
          return (
            <button
              onClick={() => toggleVerify.mutate(row.original._id)}
              disabled={busy}
              title={verified ? "Verified · click to unverify" : "Not verified · click to verify"}
              aria-label={verified ? `Unverify ${row.original.name}` : `Verify ${row.original.name}`}
              className={`grid size-9 place-items-center rounded-lg text-lg transition disabled:opacity-50 ${verified ? "bg-pulse-50 hover:bg-pulse-100" : "bg-ember-400/10 hover:bg-ember-400/20"}`}
            >
              {verified ? "✅" : "❌"}
            </button>
          );
        },
      },
      { accessorKey: "bank_account_no", header: "Bank account", cell: ({ getValue }) => <span className="font-mono text-xs">{getValue() || "—"}</span> },
      { accessorKey: "salary", header: "Salary", cell: ({ getValue }) => <span className="font-semibold tabular-nums">{money(getValue())}</span> },
      {
        id: "pay",
        header: "Pay",
        enableSorting: false,
        cell: ({ row }) => (
          <button
            onClick={() => setPaying(row.original)}
            disabled={!row.original.isVerified}
            title={row.original.isVerified ? "Request salary payment" : "Verify this employee first"}
            className="btn-primary btn-sm"
          >
            <Banknote className="size-3.5" /> Pay
          </button>
        ),
      },
      {
        id: "details",
        header: "Details",
        enableSorting: false,
        cell: ({ row }) => (
          <Link to={`/dashboard/details/${row.original._id}`} className="btn-outline btn-sm">
            <Eye className="size-3.5" /> Details
          </Link>
        ),
      },
    ],
    // eslint-disable-next-line react-hooks/exhaustive-deps
    [toggleVerify.isPending, toggleVerify.variables]
  );

  return (
    <>
      <PageHeader title="Employee list" subtitle="Verify new employees and send their salary requests to the admin.">
        <div className="relative w-full sm:w-auto">
          <Search className="pointer-events-none absolute top-1/2 left-3 size-4 -translate-y-1/2 text-ink-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} className="input w-full pl-9 sm:w-64" placeholder="Search name or email" aria-label="Search employees" />
        </div>
      </PageHeader>
      <DataTable
        columns={columns}
        data={filtered}
        loading={isPending}
        pageSize={10}
        getRowId={(row) => row._id}
        emptyTitle={search ? "No matches" : "No employees yet"}
        emptyMessage={search ? "Try a different name or email." : "Employees appear here after they register."}
      />
      <PayRequestModal employee={paying} onClose={() => setPaying(null)} />
    </>
  );
}
