import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import dynamic from "next/dynamic";

const AdminSidebarWrapper = dynamic(
  () => import("@/components/navigation/admin-sidebar-wrapper"),
  { ssr: false }
);

const AdminMobileNav = dynamic(
  () => import("@/components/navigation/admin-mobile-nav").then((mod) => ({ default: mod.AdminMobileNav })),
  { ssr: false }
);

export default async function AdminLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  if (userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen overflow-hidden bg-gradient-to-br from-gray-50 to-gray-100">
      <AdminSidebarWrapper />
      <AdminMobileNav />
      <main className="flex-1 overflow-y-auto bg-gradient-to-br from-gray-50 via-white to-gray-50 md:ml-0 pt-16 md:pt-0">
        <div className="container mx-auto p-4 md:p-6 max-w-7xl">
          {children}
        </div>
      </main>
    </div>
  );
}

