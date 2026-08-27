import { getProfile, updateProfile } from "@/lib/actions/profile";
import SubmitButton from "@/components/SubmitButton";

export default async function ProfilePage() {
  const user = await getProfile();

  return (
    <div className="space-y-4 p-4">
      <h1 className="text-xl font-bold text-slate-900">Profile</h1>
      <p className="text-sm text-slate-500">
        UID: {user.userUid} · Role: {user.role}
      </p>

      <form action={updateProfile} className="space-y-3">
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Name</label>
          <input
            name="name"
            defaultValue={user.name}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Email</label>
          <input
            name="email"
            type="email"
            defaultValue={user.email}
            required
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">Mobile</label>
          <input
            name="mobile"
            defaultValue={user.mobile ?? ""}
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <div>
          <label className="mb-1 block text-xs font-medium text-slate-700">New password (optional)</label>
          <input
            name="password"
            type="password"
            className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm"
          />
        </div>
        <SubmitButton className="w-full">Save</SubmitButton>
      </form>
    </div>
  );
}
