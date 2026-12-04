import { useMemo, useState } from "react";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Plus } from "lucide-react";
import toast from "react-hot-toast";
import { secureApi } from "../../../lib/api";
import { formatDay, toYMD } from "../../../lib/format";
import { getErrorMessage } from "../../../lib/errors";
import { TASK_OPTIONS, TASK_STYLE } from "../../../components/work/constants";
import DateInput from "../../../components/work/DateInput";
import SelectField from "../../../components/form/SelectField";
import DataTable from "../../../components/ui/DataTable";
import PageHeader from "../../../components/shared/PageHeader";
import Spinner from "../../../components/ui/Spinner";

export const WORKS_KEY = ["works", "me"];

export default function WorkSheet() {
  const queryClient = useQueryClient();
  const [task, setTask] = useState("");
  const [hours, setHours] = useState("");
  const [date, setDate] = useState(() => new Date());

  const { data: works = [], isPending } = useQuery({
    queryKey: WORKS_KEY,
    queryFn: async () => (await secureApi.get("/works/me")).data,
  });

  const addWork = useMutation({
    mutationFn: async (body) => (await secureApi.post("/works", body)).data,
    onSuccess: (created) => {
      // Newest entry goes to the top of the table, no refetch needed.
      queryClient.setQueryData(WORKS_KEY, (old = []) => [created, ...old]);
      toast.success(`${created.task} · ${created.hours} h added to your work sheet.`);
      setTask("");
      setHours("");
      setDate(new Date());
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const h = Number(hours);
    if (!task) return toast.error("Please choose a task.");
    if (!(h > 0 && h <= 24)) return toast.error("Hours worked must be between 0 and 24.");
    if (!date) return toast.error("Please pick a date.");
    addWork.mutate({ task, hours: h, date: toYMD(date) });
  };

  const totalHours = works.reduce((sum, w) => sum + (Number(w.hours) || 0), 0);

  const columns = useMemo(
    () => [
      {
        accessorKey: "task",
        header: "Task",
        cell: ({ getValue }) => (
          <span className={`rounded-full px-2.5 py-1 text-xs font-bold ${TASK_STYLE[getValue()] || "bg-ink-50 text-ink-700"}`}>{getValue()}</span>
        ),
      },
      { accessorKey: "hours", header: "Hours worked", cell: ({ getValue }) => <span className="font-semibold tabular-nums">{getValue()} h</span> },
      { accessorKey: "date", header: "Date", sortingFn: "datetime", cell: ({ getValue }) => formatDay(getValue()) },
    ],
    []
  );

  return (
    <>
      <PageHeader title="Work sheet" subtitle="Log what you worked on. New entries appear at the top.">
        <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink-600 ring-1 ring-ink-100">
          Total logged: <span className="text-pulse-700">{totalHours} h</span>
        </span>
      </PageHeader>

      <form onSubmit={handleSubmit} className="card mb-6 grid gap-3 p-4 sm:grid-cols-2 lg:grid-cols-[1.3fr_1fr_1.2fr_auto] lg:items-end">
        <div>
          <label htmlFor="task" className="label">Task</label>
          <SelectField id="task" value={task} onChange={setTask} options={TASK_OPTIONS} placeholder="Choose a task" />
        </div>
        <div>
          <label htmlFor="hours" className="label">Hours worked</label>
          <input id="hours" type="number" min="0.5" max="24" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} className="input" placeholder="e.g. 3.5" />
        </div>
        <div>
          <label htmlFor="date" className="label">Date</label>
          <DateInput id="date" selected={date} onChange={setDate} />
        </div>
        <button type="submit" disabled={addWork.isPending} className="btn-primary h-[42px] sm:col-span-2 lg:col-span-1">
          {addWork.isPending ? <Spinner className="size-4 !text-white" /> : <Plus className="size-4" />} Add
        </button>
      </form>

      <DataTable
        columns={columns}
        data={works}
        loading={isPending}
        getRowId={(row) => row._id}
        emptyTitle="No work logged yet"
        emptyMessage="Use the form above to add your first entry."
      />
    </>
  );
}
