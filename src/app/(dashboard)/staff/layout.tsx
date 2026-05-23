import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const role = (session.user as { role?: string }).role ?? "customer";
  if (!["staff", "hall_manager", "admin"].includes(role)) {
    redirect("/customer/dashboard");
  }

  return (
    <DashboardLayout role="staff" userName={session.user.name}>
      {children}
    </DashboardLayout>
  );
}