import { useMemo, useState } from "react";
import { keepPreviousData, useQuery } from "@tanstack/react-query";
import { secureApi } from "../../../lib/api";
import { formatDate, money, monthName } from "../../../lib/format";
import DataTable from "../../../components/ui/DataTable";
import Pagination from "../../../components/ui/Pagination";
import PageHeader from "../../../components/shared/PageHeader";

const PAGE_SIZE = 5;

export default function PaymentHistory() {
  const [page, setPage] = useState(1);
  const { data, isPending, isPlaceholderData } = useQuery({
    queryKey: ["payments", "me", page],
    queryFn: async () => (await secureApi.get(`/payments/me?page=${page}&limit=${PAGE_SIZE}`)).data,
    placeholderData: keepPreviousData,
  });

  const columns = useMemo(
    () => [
      {
        id: "period",
        header: "Month, Year",
        enableSorting: false,
        cell: ({ row }) => <span className="font-semibold text-ink-900">{monthName(row.original.month)}, {row.original.year}</span>,
      },
      { accessorKey: "amount", header: "Amount", enableSorting: false, cell: ({ getValue }) => <span className="font-semibold tabular-nums">{money(getValue())}</span> },
      {
        accessorKey: "transactionId",
        header: "Transaction ID",
        enableSorting: false,
        cell: ({ getValue }) => <code className="rounded-md bg-ink-50 px-2 py-1 font-mono text-xs text-ink-600">{getValue()}</code>,
      },
      { accessorKey: "paidAt", header: "Paid on", enableSorting: false, cell: ({ getValue }) => formatDate(getValue()) },
    ],
    []
  );

  return (
    <>
      <PageHeader title="Payment history" subtitle="Salaries paid to you, starting from the earliest month.">
        {data && (
          <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink-600 ring-1 ring-ink-100">
            {data.total} payment{data.total === 1 ? "" : "s"}
          </span>
        )}
      </PageHeader>

      <div className={isPlaceholderData ? "opacity-60 transition" : "transition"}>
        <DataTable
          columns={columns}
          data={data?.payments || []}
          loading={isPending}
          getRowId={(row) => row._id}
          emptyTitle="No payments yet"
          emptyMessage="Once HR requests your salary and the admin pays it, it will be listed here."
        />
      </div>

      {data?.totalPages > 1 && (
        <div className="mt-4">
          <Pagination page={page} totalPages={data.totalPages} onChange={setPage} summary={`${data.total} payments`} />
        </div>
      )}
    </>
  );
}
