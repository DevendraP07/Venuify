import { redirect } from "next/navigation";
import { getSession } from "@/server/better-auth/server";
import { DashboardLayout } from "@/components/layout/dashboard-layout";

export default async function CustomerLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getSession();
  if (!session?.user) redirect("/login");

  const role = (session.user as { role?: string }).role ?? "customer";
  if (role !== "customer") {
    redirect(`/${role === "hall_manager" ? "manager" : role}/dashboard`);
  }

  return (
    <DashboardLayout role="customer" userName={session.user.name}>
      {children}
    </DashboardLayout>
  );
}