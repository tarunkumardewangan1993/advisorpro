import Link from "next/link";
import { getExpiryReport } from "@/lib/actions/report";

export default async function ReportsPage({
  searchParams,
}: {
  searchParams: Promise<{ days?: string }>;
}) {
  const { days: daysParam } = await searchParams;
  const days = Number(daysParam ?? 60);
  const { policies, mutualFunds } = await getExpiryReport(days);

  return (
    <div className="space-y-6 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Expiry Report</h1>
        <form method="get" className="flex items-center gap-2 text-sm">
          <span className="text-slate-500">Next</span>
          <select name="days" defaultValue={days} className="rounded-lg border border-slate-300 px-2 py-1 text-sm">
            {[30, 60, 90, 180].map((d) => (
              <option key={d} value={d}>
                {d} days
              </option>
            ))}
          </select>
          <button className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold">Go</button>
        </form>
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Policies due</h2>
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {policies.map((p) => (
            <li key={p.id} className="p-3 text-sm">
              <Link href={`/clients/${p.client.clientUid}`} className="font-semibold text-indigo-700">
                {p.client.name}
              </Link>
              <p className="text-xs text-slate-500">
                {p.policyUid} · {p.company} · due {p.nextDueDate.toLocaleDateString()}
              </p>
            </li>
          ))}
          {policies.length === 0 && <li className="p-3 text-sm text-slate-500">None.</li>}
        </ul>
      </section>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Mutual funds due</h2>
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {mutualFunds.map((m) => (
            <li key={m.id} className="p-3 text-sm">
              <Link href={`/clients/${m.client.clientUid}`} className="font-semibold text-indigo-700">
                {m.client.name}
              </Link>
              <p className="text-xs text-slate-500">
                {m.mfUid} · {m.fundName} · due {m.nextDueDate?.toLocaleDateString()}
              </p>
            </li>
          ))}
          {mutualFunds.length === 0 && <li className="p-3 text-sm text-slate-500">None.</li>}
        </ul>
      </section>
    </div>
  );
}
