import { redirect } from "next/navigation";
import { auth } from "@/lib/auth";
import NavShell from "@/components/NavShell";
import Providers from "@/components/Providers";

export default async function DashboardLayout({ children }: { children: React.ReactNode }) {
  const session = await auth();
  if (!session?.user) redirect("/login");

  return (
    <Providers>
      <NavShell userLabel={session.user.userUid} isAdmin={session.user.role === "ADMIN"}>
        {children}
      </NavShell>
    </Providers>
  );
}
