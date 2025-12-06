import React from "react";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { redirect } from "next/navigation";
import { PaymentHistory } from "@/components/payment/payment-history";
import { prisma } from "@/lib/prisma";

export default async function PaymentsPage() {
  const session = await getServerSession(authOptions);

  if (!session) {
    redirect("/auth/login");
  }

  const userRole = (session.user as any)?.role;

  if (userRole !== "ADMIN") {
    redirect("/dashboard");
  }

  // Get recent orders with payments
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

  const orders = await prisma.order.findMany({
    where: { restaurantId: restaurant.id },
    take: 10,
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="container mx-auto p-6 space-y-6">
      <div>
        <h1 className="text-3xl font-bold">Payment Management</h1>
        <p className="text-muted-foreground mt-1">
          View and manage payment transactions
        </p>
      </div>

      <div className="grid gap-6">
        {orders.map((order) => (
          <PaymentHistory key={order.id} orderId={order.id} />
        ))}
      </div>
    </div>
  );
}

