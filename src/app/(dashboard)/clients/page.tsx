import Link from "next/link";
import { listClients } from "./actions";

export default async function ClientsPage() {
  const clients = await listClients();

  return (
    <div className="space-y-4 p-4">
      <div className="flex items-center justify-between">
        <h1 className="text-xl font-bold text-slate-900">Clients</h1>
        <div className="flex gap-3">
          <Link href="/clients/trashed" className="text-sm text-slate-500">
            Trash
          </Link>
          <Link href="/clients/new" className="rounded-lg bg-indigo-600 px-3 py-1.5 text-sm font-semibold text-white">
            + New
          </Link>
        </div>
      </div>

      {clients.length === 0 ? (
        <p className="text-sm text-slate-500">No clients yet.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {clients.map((c) => (
            <li key={c.id}>
              <Link href={`/clients/${c.clientUid}`} className="flex items-center justify-between p-3">
                <div>
                  <p className="text-sm font-semibold text-slate-900">{c.name}</p>
                  <p className="text-xs text-slate-500">
                    {c.clientUid} · {c.mobile}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {c.insurancePolicies.length} pol · {c.mutualFunds.length} mf
                </span>
              </Link>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
