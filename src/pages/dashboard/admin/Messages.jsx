import { useQuery } from "@tanstack/react-query";
import { Mail } from "lucide-react";
import { secureApi } from "../../../lib/api";
import { formatDate } from "../../../lib/format";
import PageHeader from "../../../components/shared/PageHeader";
import EmptyState from "../../../components/ui/EmptyState";
import Avatar from "../../../components/shared/Avatar";
import { PageLoader } from "../../../components/ui/Spinner";

export default function Messages() {
  const { data: messages = [], isPending } = useQuery({
    queryKey: ["messages"],
    queryFn: async () => (await secureApi.get("/messages")).data,
  });

  return (
    <>
      <PageHeader title="Messages" subtitle="What visitors sent through the Contact us page, newest first.">
        <span className="rounded-xl bg-white px-3 py-2 text-sm font-semibold text-ink-600 ring-1 ring-ink-100">{messages.length} total</span>
      </PageHeader>
      {isPending ? (
        <PageLoader />
      ) : messages.length === 0 ? (
        <div className="card"><EmptyState icon={Mail} title="No messages yet" message="Messages sent from the Contact us page will appear here." /></div>
      ) : (
        <ul className="space-y-3">
          {messages.map((m) => (
            <li key={m._id} className="card p-5">
              <div className="flex flex-wrap items-center gap-3">
                <Avatar name={m.name || m.email} className="size-10" />
                <div className="min-w-0 flex-1">
                  <p className="truncate font-bold text-ink-900">{m.name || "Visitor"}</p>
                  <a href={`mailto:${m.email}`} className="truncate text-sm text-pulse-700 hover:underline">{m.email}</a>
                </div>
                <time className="text-xs text-ink-400">{formatDate(m.createdAt)}</time>
              </div>
              <p className="mt-4 text-sm leading-relaxed whitespace-pre-line text-ink-700">{m.message}</p>
            </li>
          ))}
        </ul>
      )}
    </>
  );
}
