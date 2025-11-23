import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { TableManagement } from "@/components/tables/table-management";

export default async function TablesPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  if (userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get the first restaurant (for now - in future, admin selects restaurant)
  const restaurant = await prisma.restaurant.findFirst();

  if (!restaurant) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">No Restaurant Found</h2>
          <p className="text-muted-foreground">
            Please create a restaurant first.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="text-3xl font-bold">Table Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage tables for {restaurant.name}
          </p>
        </div>
      </div>
      <TableManagement restaurantId={restaurant.id} />
    </div>
  );
}

