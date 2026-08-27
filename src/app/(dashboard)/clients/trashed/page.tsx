import { listTrashedClients, restoreClient, forceDeleteClient } from "../actions";

export default async function TrashedClientsPage() {
  const clients = await listTrashedClients();

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-slate-900">Recycle Bin</h1>
      {clients.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing here.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {clients.map((c) => (
            <li key={c.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">{c.name}</p>
                <p className="text-xs text-slate-500">
                  {c.clientUid} · deleted {c.deletedAt?.toLocaleDateString()}
                </p>
              </div>
              <div className="flex gap-2">
                <form action={restoreClient.bind(null, c.clientUid)}>
                  <button className="text-xs font-semibold text-indigo-700">Restore</button>
                </form>
                <form action={forceDeleteClient.bind(null, c.clientUid)}>
                  <button className="text-xs font-semibold text-red-600">Delete forever</button>
                </form>
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
