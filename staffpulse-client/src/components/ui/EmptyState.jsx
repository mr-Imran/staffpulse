import { Inbox } from "lucide-react";

export default function EmptyState({ title = "Nothing here yet", message, icon: Icon = Inbox, children }) {
  return (
    <div className="flex flex-col items-center justify-center gap-2 px-6 py-14 text-center">
      <span className="grid size-12 place-items-center rounded-2xl bg-ink-50 text-ink-400">
        <Icon className="size-6" />
      </span>
      <p className="mt-1 font-bold text-ink-800">{title}</p>
      {message && <p className="max-w-sm text-sm text-ink-500">{message}</p>}
      {children}
    </div>
  );
}
