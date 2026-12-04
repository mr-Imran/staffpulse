import { useEffect, useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import toast from "react-hot-toast";
import Modal from "../ui/Modal";
import SelectField from "../form/SelectField";
import Spinner from "../ui/Spinner";
import { secureApi } from "../../lib/api";
import { MONTHS, money } from "../../lib/format";
import { getErrorMessage } from "../../lib/errors";

const MONTH_OPTIONS = MONTHS.map((m, i) => ({ value: i + 1, label: m }));

/** HR asks the admin to pay one employee's salary for a month. */
export default function PayRequestModal({ employee, onClose }) {
  const queryClient = useQueryClient();
  const now = new Date();
  const [month, setMonth] = useState(now.getMonth() + 1);
  const [year, setYear] = useState(String(now.getFullYear()));

  useEffect(() => {
    if (employee) {
      setMonth(now.getMonth() + 1);
      setYear(String(now.getFullYear()));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [employee]);

  const request = useMutation({
    mutationFn: async (body) => (await secureApi.post("/payroll", body)).data,
    onSuccess: (doc) => {
      toast.success(`Salary request for ${MONTHS[doc.month - 1]} ${doc.year} sent to the admin.`);
      queryClient.invalidateQueries({ queryKey: ["payroll"] });
      onClose();
    },
    onError: (err) => toast.error(getErrorMessage(err)),
  });

  const handleSubmit = (e) => {
    e.preventDefault();
    const y = Number(year);
    if (!Number.isInteger(y) || y < 2000 || y > now.getFullYear() + 1) {
      return toast.error(`Please enter a year between 2000 and ${now.getFullYear() + 1}.`);
    }
    request.mutate({ employeeId: employee._id, month, year: y });
  };

  return (
    <Modal open={!!employee} onClose={onClose} title={`Pay ${employee?.name || ""}`} description="This sends a payment request to the admin's payroll.">
      <form onSubmit={handleSubmit} className="space-y-4">
        <div>
          <label htmlFor="pay-salary" className="label">Salary</label>
          <input id="pay-salary" value={money(employee?.salary)} readOnly disabled className="input font-semibold" />
        </div>
        <div className="grid gap-4 sm:grid-cols-2">
          <div>
            <label htmlFor="pay-month" className="label">Month</label>
            <SelectField id="pay-month" value={month} onChange={setMonth} options={MONTH_OPTIONS} />
          </div>
          <div>
            <label htmlFor="pay-year" className="label">Year</label>
            <input id="pay-year" type="number" min="2000" max={now.getFullYear() + 1} value={year} onChange={(e) => setYear(e.target.value)} className="input" />
          </div>
        </div>
        <div className="flex justify-end gap-2 pt-2">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={request.isPending} className="btn-primary">
            {request.isPending && <Spinner className="size-4 !text-white" />} Pay
          </button>
        </div>
      </form>
    </Modal>
  );
}
