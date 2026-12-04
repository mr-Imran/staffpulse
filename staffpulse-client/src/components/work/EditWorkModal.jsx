import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Modal from "../ui/Modal";
import SelectField from "../form/SelectField";
import DateInput from "./DateInput";
import Spinner from "../ui/Spinner";
import { TASK_OPTIONS } from "./constants";
import { secureApi } from "../../lib/api";
import { fromStored, toYMD } from "../../lib/format";
import { getErrorMessage } from "../../lib/errors";

/** Pre-filled edit form for one work entry; updates the cached table on save. */
export default function EditWorkModal({ work, onClose, queryKey }) {
  const queryClient = useQueryClient();
  const [task, setTask] = useState("");
  const [hours, setHours] = useState("");
  const [date, setDate] = useState(null);

  useEffect(() => {
    if (work) {
      setTask(work.task);
      setHours(String(work.hours));
      setDate(fromStored(work.date));
    }
  }, [work]);

  const update = useMutation({
    mutationFn: async (body) => (await secureApi.patch(`/works/${work._id}`, body)).data,
    onSuccess: (_res, body) => {
      const updated = { ...work, ...body, date: `${body.date}T00:00:00.000Z` };
      queryClient.setQueryData(queryKey, (old = []) => old.map((w) => (w._id === work._id ? updated : w)));
      toast.success("Work entry updated.");
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const h = Number(hours);
    if (!(h > 0 && h <= 24)) return toast.error("Hours worked must be between 0 and 24.");
    if (!date) return toast.error("Please pick a date.");
    update.mutate({ task, hours: h, date: toYMD(date) });
  };

  return (
    <Modal open={!!work} onClose={onClose} title="Edit work entry" description="Change the task, hours or date, then save.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="edit-task" className="label">Task</label>
          <SelectField id="edit-task" value={task} onChange={setTask} options={TASK_OPTIONS} />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="edit-hours" className="label">Hours worked</label>
            <input id="edit-hours" type="number" min="0.5" max="24" step="0.5" value={hours} onChange={(e) => setHours(e.target.value)} className="input" />
          </div>
          <div>
            <label htmlFor="edit-date" className="label">Date</label>
            <DateInput id="edit-date" selected={date} onChange={setDate} />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">Close</button>
          <button type="submit" disabled={update.isPending} className="btn-primary">
            {update.isPending && <Spinner className="size-4 !text-white" />} Update
          </button>
        </div>
      </form>
    </Modal>
  );
}
