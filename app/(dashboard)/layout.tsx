import { Navbar } from "@/components/layout/navbar";
import { auth } from "@/lib/auth";
import { redirect } from "next/navigation";

/**
 * Dashboard layout
 * Wraps dashboard pages with navigation
 */
export default async function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await auth.api.getSession();
  if (!session) {
    redirect("/login");
  }
  return (
    <div className="flex flex-col h-screen overflow-hidden">
      <Navbar />
      <main className="flex-1 overflow-y-auto">{children}</main>
    </div>
  );
}