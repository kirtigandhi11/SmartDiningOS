import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { KitchenStatsClient } from "@/components/kitchen/kitchen-stats-client";

export default async function KitchenStatsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only KITCHEN, STAFF, and ADMIN can access kitchen stats
  if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get restaurant for the user
  let restaurant;
  
  if (userRole === "STAFF") {
    const userId = (session.user as any)?.id;
    const staff = await prisma.staff.findUnique({
      where: { userId },
      include: { restaurant: true },
    });
    restaurant = staff?.restaurant;
  } else {
    restaurant = await prisma.restaurant.findFirst();
  }

  if (!restaurant) {
    return (
      <div className="container mx-auto p-6">
        <div className="text-center py-12">
          <h2 className="text-2xl font-bold mb-4">No Restaurant Found</h2>
          <p className="text-muted-foreground">
            Please contact an administrator to set up your restaurant.
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="container mx-auto p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold">Kitchen Statistics</h1>
        <p className="text-muted-foreground mt-1">
          Performance metrics for {restaurant.name}
        </p>
      </div>
      <KitchenStatsClient restaurantId={restaurant.id} />
    </div>
  );
}

