import { useQuery } from "@tanstack/react-query";
import { Activity, CircleDollarSign, Clock, Users } from "lucide-react";
import { publicApi } from "../../lib/api";
import SectionTitle from "../ui/SectionTitle";

const fmt = new Intl.NumberFormat("en-US");
const money = new Intl.NumberFormat("en-US", { style: "currency", currency: "USD", maximumFractionDigits: 0 });

export default function LiveStats() {
  const { data, isPending, isError } = useQuery({
    queryKey: ["stats"],
    queryFn: async () => (await publicApi.get("/stats")).data,
  });

  const tiles = [
    { icon: Users, label: "People on the team", value: data && fmt.format(data.teamSize) },
    { icon: Clock, label: "Hours logged", value: data && fmt.format(data.hoursLogged) },
    { icon: Activity, label: "Work entries", value: data && fmt.format(data.workEntries) },
    { icon: CircleDollarSign, label: "Salaries paid", value: data && money.format(data.salariesPaid) },
  ];
  const maxTask = Math.max(1, ...(data?.hoursByTask || []).map((t) => t.hours));

  return (
    <section className="bg-white py-20 lg:py-24">
      <div className="container-x grid gap-12 lg:grid-cols-[1fr_1.1fr] lg:items-center">
        <div>
          <SectionTitle
            align="left"
            eyebrow="Live from our workspace"
            title="Numbers that update as the team works"
            subtitle="These figures come straight from StaffPulse's own database. Every logged hour and every paid salary moves them."
          />
          {data?.hoursByTask?.length > 0 && (
            <div className="mt-8 space-y-3">
              {data.hoursByTask.map((t) => (
                <div key={t.task}>
                  <div className="flex justify-between text-sm">
                    <span className="font-semibold text-ink-700">{t.task}</span>
                    <span className="text-ink-500">{fmt.format(t.hours)} h</span>
                  </div>
                  <div className="mt-1.5 h-2 rounded-full bg-ink-100">
                    <div className="h-2 rounded-full bg-pulse-500" style={{ width: `${(t.hours / maxTask) * 100}%` }} />
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-4">
          {tiles.map(({ icon: Icon, label, value }) => (
            <div key={label} className="rounded-2xl bg-canvas p-5 sm:p-6">
              <Icon className="size-5 text-pulse-600" />
              <p className="mt-4 text-2xl font-extrabold tracking-tight text-ink-900 tabular-nums sm:text-3xl">
                {isPending ? <span className="inline-block h-8 w-20 animate-pulse rounded-md bg-ink-100" /> : isError ? "–" : value}
              </p>
              <p className="mt-1 text-sm text-ink-500">{label}</p>
            </div>
          ))}
          {isError && <p className="col-span-2 text-sm text-ink-500">Live numbers are unavailable right now.</p>}
        </div>
      </div>
    </section>
  );
}
