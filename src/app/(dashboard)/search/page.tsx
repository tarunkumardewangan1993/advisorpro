import Link from "next/link";
import { search } from "@/lib/actions/search";

export default async function SearchPage({
  searchParams,
}: {
  searchParams: Promise<{ q?: string }>;
}) {
  const { q = "" } = await searchParams;
  const { clients, leads } = await search(q);

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-900">Search</h1>
      <form method="get" className="flex gap-2">
        <input
          name="q"
          defaultValue={q}
          placeholder="Name, mobile, UID, PAN…"
          className="flex-1 rounded-lg border border-slate-300 px-3 py-2 text-sm"
        />
        <button className="rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white">Go</button>
      </form>

      {q && (
        <>
          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Clients ({clients.length})</h2>
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {clients.map((c) => (
                <li key={c.id} className="p-3 text-sm">
                  <Link href={`/clients/${c.clientUid}`} className="font-semibold text-indigo-700">
                    {c.name}
                  </Link>
                  <p className="text-xs text-slate-500">
                    {c.clientUid} · {c.mobile}
                  </p>
                </li>
              ))}
              {clients.length === 0 && <li className="p-3 text-sm text-slate-500">No matches.</li>}
            </ul>
          </section>

          <section>
            <h2 className="mb-2 text-sm font-semibold text-slate-700">Leads ({leads.length})</h2>
            <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
              {leads.map((l) => (
                <li key={l.id} className="p-3 text-sm">
                  <p className="font-semibold text-slate-900">{l.name}</p>
                  <p className="text-xs text-slate-500">
                    {l.leadUid} · {l.mobile}
                  </p>
                </li>
              ))}
              {leads.length === 0 && <li className="p-3 text-sm text-slate-500">No matches.</li>}
            </ul>
          </section>
        </>
      )}
    </div>
  );
}
