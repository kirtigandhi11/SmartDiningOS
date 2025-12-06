import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { StaffDashboard } from "@/components/staff/staff-dashboard";

export default async function StaffPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Only STAFF, KITCHEN, and ADMIN can access staff dashboard
  if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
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

  return (
    <div className="container mx-auto p-6">
      <StaffDashboard restaurantId={restaurant.id} />
    </div>
  );
}

