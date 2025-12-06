import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import dynamic from "next/dynamic";

const KitchenHeaderWrapper = dynamic(
  () => import("@/components/navigation/kitchen-header-wrapper"),
  { ssr: false }
);

export default async function KitchenLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only KITCHEN, STAFF, and ADMIN can access kitchen
  if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  return (
    <div className="flex flex-col h-screen overflow-hidden bg-gray-900">
      <KitchenHeaderWrapper />
      <main className="flex-1 overflow-y-auto">
        {children}
      </main>
    </div>
  );
}

