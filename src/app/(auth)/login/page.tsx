import LoginForm from "./LoginForm";

export default function LoginPage() {
  return (
    <main className="flex min-h-dvh flex-col items-center justify-center bg-slate-50 px-6">
      <div className="mb-8 text-center">
        <h1 className="text-2xl font-bold text-slate-900">Advisor Pro</h1>
        <p className="mt-1 text-sm text-slate-500">Sign in with your advisor UID</p>
      </div>
      <LoginForm />
    </main>
  );
}
