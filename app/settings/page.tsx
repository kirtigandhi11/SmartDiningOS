"use client";

import { useSession } from "next-auth/react";
import { redirect } from "next/navigation";
import { AdminSettings } from "@/components/settings/admin-settings";
import { CustomerSettings } from "@/components/settings/customer-settings";
import { Loader2 } from "lucide-react";

export default function SettingsPage() {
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

  // Render role-specific settings
  if (userRole === "ADMIN" || userRole === "STAFF" || userRole === "KITCHEN") {
    return <AdminSettings />;
  }

  return <CustomerSettings />;
}

