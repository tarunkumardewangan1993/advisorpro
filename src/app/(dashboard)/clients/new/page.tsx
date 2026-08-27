import { redirect } from "next/navigation";
import { createClient } from "../actions";
import SubmitButton from "@/components/SubmitButton";

async function action(formData: FormData) {
  "use server";
  await createClient(formData);
  redirect("/clients");
}

export default function NewClientPage() {
  return (
    <div className="p-4">
      <h1 className="mb-4 text-xl font-bold text-slate-900">New Client</h1>
      <form action={action} className="space-y-4">
        <Field label="Name" name="name" required />
        <Field label="Mobile" name="mobile" required maxLength={10} inputMode="numeric" />
        <Field label="Date of birth" name="dob" type="date" />
        <Field label="PAN" name="pan" />
        <Field label="Aadhaar" name="aadhaar" />
        <div>
          <label className="mb-1 block text-sm font-medium text-slate-700">Address</label>
          <textarea
            name="address"
            required
            rows={3}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <SubmitButton className="w-full">Create Client</SubmitButton>
      </form>
    </div>
  );
}

function Field({
  label,
  name,
  type = "text",
  required,
  maxLength,
  inputMode,
}: {
  label: string;
  name: string;
  type?: string;
  required?: boolean;
  maxLength?: number;
  inputMode?: "numeric" | "text";
}) {
  return (
    <div>
      <label className="mb-1 block text-sm font-medium text-slate-700">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        maxLength={maxLength}
        inputMode={inputMode}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
