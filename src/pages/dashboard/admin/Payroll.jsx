import { useMemo, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, CreditCard } from "lucide-react";
import Swal from "sweetalert2";
import { secureApi } from "../../../lib/api";
import { escapeHtml, formatDate, money, monthName } from "../../../lib/format";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";
import PaySalaryModal from "../../../components/admin/PaySalaryModal";

const PAYROLL_KEY = ["payroll"];

export default function Payroll() {
  const queryClient = useQueryClient();
  const [paying, setPaying] = useState(null);

  const { data: records = [], isPending } = useQuery({
    queryKey: PAYROLL_KEY,
    queryFn: async () => (await secureApi.get("/payroll")).data,
  });

  const pendingTotal = records.filter((r) => r.status !== "paid").reduce((s, r) => s + r.amount, 0);
  const pendingCount = records.filter((r) => r.status !== "paid").length;

  const handlePaid = (record, paid) => {
    // Update the row in place: date filled in, button disabled.
    queryClient.setQueryData(PAYROLL_KEY, (old = []) =>
      old.map((r) => (r._id === record._id ? { ...r, status: "paid", paidAt: paid.paidAt, transactionId: paid.transactionId } : r))
    );
    queryClient.invalidateQueries({ queryKey: ["stats"] });
    setPaying(null);
    Swal.fire({
      icon: "success",
      title: "Salary paid",
      html: `${money(record.amount)} paid to <b>${escapeHtml(record.employeeName)}</b> for ${monthName(record.month)} ${record.year}.<br/><small>Transaction: ${escapeHtml(paid.transactionId)}</small>`,
      confirmButtonColor: "#0d8376",
    });
  };

  const columns = useMemo(
    () => [
      {
        accessorKey: "employeeName",
        header: "Employee",
        cell: ({ row }) => (
          <div>
            <p className="font-semibold text-ink-900">{row.original.employeeName}</p>
            <p className="text-xs text-ink-500">{row.original.designation || row.original.employeeEmail}</p>
          </div>
        ),
      },
      { accessorKey: "amount", header: "Salary", cell: ({ getValue }) => <span className="font-semibold tabular-nums">{money(getValue())}</span> },
      {
        id: "period",
        header: "Month & year",
        accessorFn: (r) => r.year * 100 + r.month,
        cell: ({ row }) => `${monthName(row.original.month)} ${row.original.year}`,
      },
      {
        accessorKey: "paidAt",
        header: "Payment date",
        cell: ({ getValue }) => (getValue() ? formatDate(getValue()) : <span className="text-ink-300">—</span>),
      },
      {
        id: "pay",
        header: "Pay",
        enableSorting: false,
        cell: ({ row }) =>
          row.original.status === "paid" ? (
            <button disabled className="btn btn-sm bg-pulse-50 text-pulse-700 disabled:opacity-100">
              <CheckCircle2 className="size-3.5" /> Paid
            </button>
          ) : (
            <button onClick={() => setPaying(row.original)} className="btn-primary btn-sm">
              <CreditCard className="size-3.5" /> Pay
            </button>
          ),
      },
    ],
    []
  );

  return (
    <>
      <PageHeader title="Payroll" subtitle="Salary requests from HR. Each employee can be paid once per month.">
        <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink-600 ring-1 ring-ink-100">
          {pendingCount} waiting · <span className="text-pulse-700">{money(pendingTotal)}</span>
        </span>
      </PageHeader>
      <DataTable
        columns={columns}
        data={records}
        loading={isPending}
        pageSize={10}
        getRowId={(row) => row._id}
        emptyTitle="No salary requests"
        emptyMessage="When HR requests a salary payment, it shows up here."
      />
      <PaySalaryModal record={paying} onClose={() => setPaying(null)} onPaid={handlePaid} />
    </>
  );
}
