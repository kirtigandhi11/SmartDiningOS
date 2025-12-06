"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { CustomerDashboard } from "@/components/dashboard/customer-dashboard";
import { AdminDashboard } from "@/components/dashboard/admin-dashboard";
import { Loader2 } from "lucide-react";

export default function DashboardPage() {
  const { data: session, status } = useSession();

  if (status === "loading") {
    return (
      <div className="flex items-center justify-center min-h-screen">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!session) {
    redirect("/auth/login");
    return null;
  }

  const userRole = (session.user as any)?.role || "CUSTOMER";

  return (
    <div className="min-h-screen bg-sand">
      <div className="container mx-auto px-4 md:px-6 lg:px-8 py-6 md:py-8">
        <div className="mb-6">
          <h1 className="text-3xl md:text-4xl font-bold text-charcoal mb-2">
            Dashboard
          </h1>
          <p className="text-muted-foreground">
            Welcome back, {session.user?.name || session.user?.email}
          </p>
        </div>

        {userRole === "CUSTOMER" && <CustomerDashboard />}
        {(userRole === "ADMIN" || userRole === "STAFF" || userRole === "KITCHEN") && (
          <AdminDashboard />
        )}
      </div>
    </div>
  );
}

