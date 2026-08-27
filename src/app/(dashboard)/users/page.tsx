import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";
import { listUsers, createUser, deleteUser } from "@/lib/actions/user";
import SubmitButton from "@/components/SubmitButton";

export default async function UsersPage() {
  const session = await auth();
  if (session?.user.role !== "ADMIN") redirect("/dashboard");

  const users = await listUsers();

  return (
    <div className="space-y-6 p-4">
      <h1 className="text-xl font-bold text-slate-900">Users</h1>

      <ul className="divide-y divide-slate-200 rounded-lg border border-slate-200 bg-white">
        {users.map((u) => (
          <li key={u.id} className="flex items-center justify-between p-3 text-sm">
            <div>
              <p className="font-semibold text-slate-900">{u.name}</p>
              <p className="text-xs text-slate-500">
                {u.userUid} · {u.role} · {u.status}
              </p>
            </div>
            {u.id !== session.user.id && (
              <form action={deleteUser.bind(null, u.id)}>
                <button className="text-xs font-semibold text-red-600">Delete</button>
              </form>
            )}
          </li>
        ))}
      </ul>

      <details>
        <summary className="cursor-pointer text-sm font-medium text-indigo-700">+ New user</summary>
        <form action={createUser} className="mt-3 space-y-3">
          <TextInput name="name" label="Name" />
          <TextInput name="userUid" label="UID (e.g. ADV002)" />
          <TextInput name="email" label="Email" type="email" />
          <TextInput name="mobile" label="Mobile" required={false} />
          <TextInput name="password" label="Password" type="password" />
          <div>
            <label className="mb-1 block text-xs font-medium text-slate-700">Role</label>
            <select name="role" className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm">
              <option value="ADVISOR">Advisor</option>
              <option value="ADMIN">Admin</option>
            </select>
          </div>
          <SubmitButton className="w-full">Create User</SubmitButton>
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
}: {
  name: string;
  label: string;
  type?: string;
  required?: boolean;
}) {
  return (
    <div>
      <label className="mb-1 block text-xs font-medium text-slate-700">{label}</label>
      <input
        name={name}
        type={type}
        required={required}
        className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
      />
    </div>
  );
}
