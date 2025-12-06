import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { KitchenDisplay } from "@/components/kitchen/kitchen-display";

export default async function KitchenPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only KITCHEN, STAFF, and ADMIN can access kitchen
  if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get restaurant for the user
  // For staff, get their restaurant
  // For admin/kitchen, get first restaurant (or allow selection)
  let restaurant;
  
  if (userRole === "STAFF") {
    const userId = (session.user as any)?.id;
    const staff = await prisma.staff.findUnique({
      where: { userId },
      include: { restaurant: true },
    });
    restaurant = staff?.restaurant;
  } else {
    // For KITCHEN and ADMIN, get first restaurant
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

  return <KitchenDisplay restaurantId={restaurant.id} />;
}

