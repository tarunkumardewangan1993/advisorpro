import { notFound, redirect } from "next/navigation";
import { getClient, deleteClient, revertClientToLead } from "../actions";
import { listPoliciesForClient, createPolicy, deletePolicy } from "@/lib/actions/insurance";
import { listMutualFundsForClient, createMutualFund, deleteMutualFund } from "@/lib/actions/mutualFund";
import { listInteractionsForClient, createInteraction, deleteInteraction } from "@/lib/actions/interaction";
import SubmitButton from "@/components/SubmitButton";

export default async function ClientDetailPage({
  params,
}: {
  params: Promise<{ clientUid: string }>;
}) {
  const { clientUid } = await params;
  const client = await getClient(clientUid);
  if (!client) notFound();

  const [policies, mutualFunds, interactions] = await Promise.all([
    listPoliciesForClient(clientUid),
    listMutualFundsForClient(clientUid),
    listInteractionsForClient(clientUid),
  ]);

  async function handleDelete() {
    "use server";
    await deleteClient(clientUid);
    redirect("/clients");
  }

  async function handleRevert() {
    "use server";
    await revertClientToLead(clientUid);
    redirect("/leads");
  }

  return (
    <div className="space-y-6 p-4">
      <div>
        <h1 className="text-xl font-bold text-slate-900">{client.name}</h1>
        <p className="text-sm text-slate-500">
          {client.clientUid} · {client.mobile} · {client.status}
        </p>
      </div>

      <div className="flex flex-wrap gap-2">
        <form action={handleRevert}>
          <button className="rounded-lg border border-amber-300 bg-amber-50 px-3 py-1.5 text-xs font-semibold text-amber-800">
            Revert to Lead
          </button>
        </form>
        <form action={handleDelete}>
          <button className="rounded-lg border border-red-300 bg-red-50 px-3 py-1.5 text-xs font-semibold text-red-700">
            Delete Client
          </button>
        </form>
      </div>

      <Section title="Insurance Policies">
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {policies.map((p) => (
            <li key={p.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {p.policyUid} · {p.policyType} · {p.company}
                </p>
                <p className="text-xs text-slate-500">
                  Due {p.nextDueDate.toLocaleDateString()} · ₹{p.premium.toString()}
                </p>
              </div>
              <DeleteButton action={deletePolicy.bind(null, p.id)} />
            </li>
          ))}
          {policies.length === 0 && <li className="p-3 text-sm text-slate-500">None yet.</li>}
        </ul>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm font-medium text-indigo-700">+ Add policy</summary>
          <form action={createPolicy} className="mt-3 space-y-2">
            <input type="hidden" name="clientId" value={client.id} />
            <Select name="policyType" options={["HEALTH", "TERM"]} label="Type" />
            <TextInput name="company" label="Company" />
            <TextInput name="policyNumber" label="Policy number" />
            <TextInput name="sumAssured" label="Sum assured" type="number" />
            <TextInput name="premium" label="Premium" type="number" />
            <Select
              name="paymentFrequency"
              options={["MONTHLY", "QUARTERLY", "HALF_YEARLY", "YEARLY", "ONE_TIME"]}
              label="Payment frequency"
            />
            <TextInput name="nextDueDate" label="Next due date" type="date" />
            <TextInput name="maturityDate" label="Maturity date" type="date" />
            <SubmitButton>Add</SubmitButton>
          </form>
        </details>
      </Section>

      <Section title="Mutual Funds">
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {mutualFunds.map((m) => (
            <li key={m.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {m.mfUid} · {m.fundName} · {m.type}
                </p>
                <p className="text-xs text-slate-500">₹{m.amount.toString()} / {m.paymentFrequency}</p>
              </div>
              <DeleteButton action={deleteMutualFund.bind(null, m.id)} />
            </li>
          ))}
          {mutualFunds.length === 0 && <li className="p-3 text-sm text-slate-500">None yet.</li>}
        </ul>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm font-medium text-indigo-700">+ Add mutual fund</summary>
          <form action={createMutualFund} className="mt-3 space-y-2">
            <input type="hidden" name="clientId" value={client.id} />
            <TextInput name="fundName" label="Fund name" />
            <TextInput name="folioNumber" label="Folio number" />
            <Select name="type" options={["SIP", "LUMPSUM"]} label="Type" />
            <TextInput name="amount" label="Amount" type="number" />
            <Select
              name="paymentFrequency"
              options={["MONTHLY", "QUARTERLY", "HALF_YEARLY", "YEARLY", "ONE_TIME"]}
              label="Payment frequency"
            />
            <TextInput name="nextDueDate" label="Next due date" type="date" />
            <SubmitButton>Add</SubmitButton>
          </form>
        </details>
      </Section>

      <Section title="Interactions">
        <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
          {interactions.map((i) => (
            <li key={i.id} className="flex items-center justify-between p-3 text-sm">
              <div>
                <p className="font-semibold text-slate-900">
                  {i.type} · {i.date.toLocaleDateString()}
                </p>
                <p className="text-xs text-slate-500">{i.notes}</p>
              </div>
              <DeleteButton action={deleteInteraction.bind(null, i.id)} />
            </li>
          ))}
          {interactions.length === 0 && <li className="p-3 text-sm text-slate-500">None yet.</li>}
        </ul>
        <details className="mt-2">
          <summary className="cursor-pointer text-sm font-medium text-indigo-700">+ Log interaction</summary>
          <form action={createInteraction} className="mt-3 space-y-2">
            <input type="hidden" name="clientId" value={client.id} />
            <TextInput name="date" label="Date" type="date" />
            <Select name="type" options={["CALL", "MEETING"]} label="Type" />
            <div>
              <label className="mb-1 block text-sm font-medium text-slate-700">Notes</label>
              <textarea name="notes" required rows={2} className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm" />
            </div>
            <TextInput name="nextFollowup" label="Next follow-up" type="date" />
            <SubmitButton>Add</SubmitButton>
          </form>
        </details>
      </Section>
    </div>
  );
}

function Section({ title, children }: { title: string; children: React.ReactNode }) {
  return (
    <section>
      <h2 className="mb-2 text-sm font-semibold text-slate-700">{title}</h2>
      {children}
    </section>
  );
}

function TextInput({ name, label, type = "text" }: { name: string; label: string; type?: string }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
      <input
        name={name}
        type={type}
        step={type === "number" ? "0.01" : undefined}
        required
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}

function Select({ name, label, options }: { name: string; label: string; options: string[] }) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
      <select name={name} required className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
        {options.map((o) => (
          <option key={o} value={o}>
            {o.replace(/_/g, " ")}
          </option>
        ))}
      </select>
    </div>
  );
}

function DeleteButton({ action }: { action: () => Promise<void> }) {
  return (
    <form action={action}>
      <button className="text-xs font-semibold text-red-600">Delete</button>
    </form>
  );
}
