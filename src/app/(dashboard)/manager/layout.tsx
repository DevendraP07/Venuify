import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default async function ManagerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const role = (session.user as { role?: string }).role ?? "customer";
  if (role !== "hall_manager" && role !== "admin") {
    redirect("/customer/dashboard");
  }

  return (
    <DashboardLayout role="hall_manager" userName={session.user.name}>
      {children}
    </DashboardLayout>
  );
}