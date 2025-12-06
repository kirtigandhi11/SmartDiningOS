import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import dynamic from "next/dynamic";

const StaffNavigationWrapper = dynamic(
  () => import("@/components/navigation/staff-navigation-wrapper"),
  { ssr: false }
);

export default async function StaffLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only STAFF, KITCHEN, and ADMIN can access staff routes
  if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex h-screen overflow-hidden">
      <StaffNavigationWrapper />
      <main className="flex-1 overflow-y-auto bg-gray-50">
        <div className="container mx-auto p-6">
          {children}
        </div>
      </main>
    </div>
  );
}

