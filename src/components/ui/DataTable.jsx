import { useState } from "react";
import {
  flexRender,
  getCoreRowModel,
  getPaginationRowModel,
  getSortedRowModel,
  useReactTable,
} from "@tanstack/react-table";
import { ArrowDown, ArrowUp, ArrowUpDown } from "lucide-react";
import EmptyState from "./EmptyState";
import Pagination from "./Pagination";

/**
 * Reusable table built on TanStack Table.
 * - Sorting on any column whose definition doesn't set enableSorting: false
 * - Client-side pagination when pageSize is given
 * - Scrolls sideways on small screens
 */
export default function DataTable({
  columns,
  data,
  loading = false,
  pageSize,
  emptyTitle = "Nothing to show",
  emptyMessage,
  initialSorting = [],
  getRowId,
}) {
  const [sorting, setSorting] = useState(initialSorting);
  const [pagination, setPagination] = useState({ pageIndex: 0, pageSize: pageSize || 1000 });

  const table = useReactTable({
    data,
    columns,
    state: { sorting, pagination },
    onSortingChange: setSorting,
    onPaginationChange: setPagination,
    getRowId,
    getCoreRowModel: getCoreRowModel(),
    getSortedRowModel: getSortedRowModel(),
    getPaginationRowModel: pageSize ? getPaginationRowModel() : undefined,
    autoResetPageIndex: false,
  });

  const pageCount = table.getPageCount();
  // Keep the page in range when rows are removed.
  if (pageSize && pagination.pageIndex > 0 && pagination.pageIndex >= pageCount) {
    queueMicrotask(() => table.setPageIndex(Math.max(pageCount - 1, 0)));
  }

  return (
    <div className="card overflow-hidden">
      <div className="overflow-x-auto">
        <table className="w-full min-w-[640px] text-left text-sm">
          <thead className="border-b border-ink-100 bg-ink-50/60">
            {table.getHeaderGroups().map((hg) => (
              <tr key={hg.id}>
                {hg.headers.map((header) => {
                  const canSort = header.column.getCanSort();
                  const dir = header.column.getIsSorted();
                  return (
                    <th key={header.id} scope="col" className="px-4 py-3 text-xs font-bold tracking-wide whitespace-nowrap text-ink-500 uppercase">
                      {header.isPlaceholder ? null : canSort ? (
                        <button onClick={header.column.getToggleSortingHandler()} className="inline-flex items-center gap-1.5 uppercase hover:text-ink-800">
                          {flexRender(header.column.columnDef.header, header.getContext())}
                          {dir === "asc" ? <ArrowUp className="size-3.5" /> : dir === "desc" ? <ArrowDown className="size-3.5" /> : <ArrowUpDown className="size-3.5 opacity-40" />}
                        </button>
                      ) : (
                        flexRender(header.column.columnDef.header, header.getContext())
                      )}
                    </th>
                  );
                })}
              </tr>
            ))}
          </thead>
          <tbody className="divide-y divide-ink-100">
            {loading
              ? Array.from({ length: 4 }).map((_, i) => (
                  <tr key={i}>
                    {columns.map((_c, j) => (
                      <td key={j} className="px-4 py-4">
                        <span className="block h-4 w-3/4 animate-pulse rounded bg-ink-100" />
                      </td>
                    ))}
                  </tr>
                ))
              : table.getRowModel().rows.map((row) => (
                  <tr key={row.id} className="transition hover:bg-pulse-50/40">
                    {row.getVisibleCells().map((cell) => (
                      <td key={cell.id} className="px-4 py-3 align-middle text-ink-700">
                        {flexRender(cell.column.columnDef.cell, cell.getContext())}
                      </td>
                    ))}
                  </tr>
                ))}
          </tbody>
        </table>
      </div>

      {!loading && data.length === 0 && <EmptyState title={emptyTitle} message={emptyMessage} />}

      {pageSize && pageCount > 1 && (
        <div className="border-t border-ink-100 px-4 py-3">
          <Pagination
            page={pagination.pageIndex + 1}
            totalPages={pageCount}
            onChange={(p) => table.setPageIndex(p - 1)}
            summary={`${data.length} rows`}
          />
        </div>
      )}
    </div>
  );
}
