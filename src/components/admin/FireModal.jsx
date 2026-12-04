import { Flame } from "lucide-react";
import Modal from "../ui/Modal";
import Spinner from "../ui/Spinner";

export default function FireModal({ person, onClose, onConfirm, busy }) {
  return (
    <Modal open={!!person} onClose={onClose} title="Fire this person?">
      <div className="flex gap-4">
        <span className="grid size-12 shrink-0 place-items-center rounded-2xl bg-ember-400/15 text-ember-600">
          <Flame className="size-6" />
        </span>
        <p className="text-sm text-ink-600">
          <strong className="text-ink-900">{person?.name}</strong> ({person?.designation || person?.role}) will no longer be able to
          log in. Their records stay in the system. This can't be undone from the dashboard.
        </p>
      </div>
      <div className="mt-6 flex justify-end gap-2">
        <button onClick={onClose} className="btn-outline">Cancel</button>
        <button onClick={onConfirm} disabled={busy} className="btn-danger">
          {busy && <Spinner className="size-4 !text-white" />} Yes, fire
        </button>
      </div>
    </Modal>
  );
}
