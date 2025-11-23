import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { prisma } from "@/lib/prisma";
import { OrderManagement } from "@/components/orders/order-management";

export default async function OrdersPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  // Allow ADMIN, STAFF, and KITCHEN to view orders
  if (!["ADMIN", "STAFF", "KITCHEN"].includes(userRole)) {
    redirect("/dashboard");
  }

  // Get the first restaurant (for now - in future, user selects restaurant)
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
          <h1 className="text-3xl font-bold">Order Management</h1>
          <p className="text-muted-foreground mt-1">
            Manage orders for {restaurant.name}
          </p>
        </div>
      </div>
      <OrderManagement restaurantId={restaurant.id} />
    </div>
  );
}

