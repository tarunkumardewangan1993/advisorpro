import { listLeads, createLead, updateLeadStatus, deleteLead } from "./actions";
import SubmitButton from "@/components/SubmitButton";

const STATUSES = ["NEW", "CONTACTED", "IN_PROGRESS", "CONVERTED", "LOST"] as const;

export default async function LeadsPage() {
  const leads = await listLeads();

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-900">Leads</h1>

      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {leads.map((l) => (
          <li key={l.id} className="space-y-2 p-3 text-sm">
            <div className="flex items-center justify-between">
              <div>
                <p className="font-semibold text-slate-900">{l.name}</p>
                <p className="text-xs text-slate-500">
                  {l.leadUid} · {l.mobile} · {l.source}
                </p>
              </div>
              <form action={deleteLead.bind(null, l.leadUid)}>
                <button className="text-xs font-semibold text-red-600">Delete</button>
              </form>
            </div>
            <form action={updateLeadStatus.bind(null, l.leadUid)} className="flex items-center gap-2">
              <select
                name="status"
                defaultValue={l.status}
                className="rounded-lg border border-slate-300 px-2 py-1 text-xs"
              >
                {STATUSES.map((s) => (
                  <option key={s} value={s}>
                    {s}
                  </option>
                ))}
              </select>
              <button className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold text-slate-700">
                Update status
              </button>
            </form>
          </li>
        ))}
        {leads.length === 0 && <li className="p-3 text-sm text-slate-500">No leads yet.</li>}
      </ul>

      <details>
        <summary className="cursor-pointer text-sm font-medium text-indigo-700">+ New lead</summary>
        <form action={createLead} className="mt-3 space-y-3">
          <TextInput name="name" label="Name" />
          <TextInput name="mobile" label="Mobile" inputMode="numeric" />
          <TextInput name="email" label="Email" type="email" required={false} />
          <TextInput name="pan" label="PAN" required={false} />
          <TextInput name="dob" label="Date of birth" type="date" required={false} />
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Source</label>
            <select name="source" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="REFERRAL">Referral</option>
              <option value="WALK_IN">Walk-in</option>
              <option value="WEBSITE">Website</option>
              <option value="OTHER">Other</option>
            </select>
          </div>
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Notes</label>
            <textarea name="notes" rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
          </div>
          <SubmitButton className="w-full">Create Lead</SubmitButton>
        </form>
      </details>
    </div>
  );
}

function TextInput({
  name,
  label,
  type = "text",
  required = true,
  inputMode,
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        inputMode={inputMode}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
