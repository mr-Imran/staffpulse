import { useEffect, useState } from "react";
import { TrendingUp } from "lucide-react";
import Modal from "../ui/Modal";
import Spinner from "../ui/Spinner";
import { money } from "../../lib/format";

/** Salary can only go up: the new value must beat the current one. */
export default function SalaryModal({ person, onClose, onSave, busy }) {
  const [value, setValue] = useState("");
  const current = Number(person?.salary) || 0;

  useEffect(() => {
    if (person) setValue(String(current));
  }, [person, current]);

  const next = Number(value);
  const error = value === "" ? "" : !(next > current) ? `New salary must be higher than ${money(current)}.` : "";
  const raise = next > current ? next - current : 0;

  return (
    <Modal open={!!person} onClose={onClose} title={`Adjust salary`} description={`${person?.name || ""} · current salary ${money(current)}`}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          if (!error && next > current) onSave(next);
        }}
        className="space-y-4"
      >
        <div>
          <label htmlFor="new-salary" className="label">New monthly salary (USD)</label>
          <input id="new-salary" type="number" min={current + 1} value={value} onChange={(e) => setValue(e.target.value)} className={`input ${error ? "input-error" : ""}`} autoFocus />
          {error ? (
            <p className="field-error">{error}</p>
          ) : raise > 0 ? (
            <p className="mt-1.5 flex items-center gap-1 text-xs font-semibold text-pulse-700">
              <TrendingUp className="size-3.5" /> Raise of {money(raise)} ({((raise / (current || raise)) * 100).toFixed(1)}%)
            </p>
          ) : (
            <p className="mt-1.5 text-xs text-ink-500">Salaries can be increased, not decreased.</p>
          )}
        </div>
        <div className="flex justify-end gap-2">
          <button type="button" onClick={onClose} className="btn-outline">Cancel</button>
          <button type="submit" disabled={busy || !!error || !(next > current)} className="btn-primary">
            {busy && <Spinner className="size-4 !text-white" />} Save salary
          </button>
        </div>
      </form>
    </Modal>
  );
}
