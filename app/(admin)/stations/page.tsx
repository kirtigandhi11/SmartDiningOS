import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StationManagement } from "@/components/kitchen/station-management";

export default async function StationsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Allow ADMIN and STAFF to access stations
  if (userRole !== "ADMIN" && userRole !== "STAFF") {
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
          <h1 className="text-3xl font-bold">Kitchen Station Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage kitchen stations for {restaurant.name}
          </p>
        </div>
      </div>
      <StationManagement restaurantId={restaurant.id} />
    </div>
  );
}

