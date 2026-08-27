import Link from "next/link";
import { listAllFollowups } from "@/lib/actions/interaction";

export default async function FollowupsPage() {
  const followups = await listAllFollowups();

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-slate-900">Follow-ups</h1>
      {followups.length === 0 ? (
        <p className="text-sm text-slate-500">Nothing scheduled.</p>
      ) : (
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {followups.map((f) => (
            <li key={f.id} className="p-3 text-sm">
              <Link href={`/clients/${f.client.clientUid}`} className="font-semibold text-indigo-700">
                {f.client.name}
              </Link>
              <p className="text-xs text-slate-500">
                {f.type} · {f.nextFollowup?.toLocaleDateString()}
              </p>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
