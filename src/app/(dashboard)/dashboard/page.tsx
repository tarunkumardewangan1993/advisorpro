import Link from "next/link";
import { getDashboardMetrics } from "@/lib/actions/dashboard";

export default async function DashboardPage() {
  const { clientCount, policyCount, mfCount, upcomingFollowups } = await getDashboardMetrics();

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-900">Dashboard</h1>

      <div className="grid grid-cols-3 gap-3">
        <StatCard label="Clients" value={clientCount} />
        <StatCard label="Policies" value={policyCount} />
        <StatCard label="Mutual Funds" value={mfCount} />
      </div>

      <section>
        <h2 className="mb-2 text-sm font-semibold text-slate-700">Upcoming follow-ups</h2>
        {upcomingFollowups.length === 0 ? (
          <p className="text-sm text-slate-500">Nothing scheduled.</p>
        ) : (
          <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
            {upcomingFollowups.map((f) => (
              <li key={f.id} className="p-3">
                <Link href={`/clients/${f.client.clientUid}`} className="text-sm font-medium text-indigo-700">
                  {f.client.name}
                </Link>
                <p className="text-xs text-slate-500">
                  {f.type} · follow up {f.nextFollowup?.toLocaleDateString()}
                </p>
              </li>
            ))}
          </ul>
        )}
      </section>
    </div>
  );
}

function StatCard({ label, value }: { label: string; value: number }) {
  return (
    <div className="rounded-xl border border-slate-200 bg-white p-4 text-center">
      <p className="text-2xl font-bold text-slate-900">{value}</p>
      <p className="text-xs text-slate-500">{label}</p>
    </div>
  );
}
