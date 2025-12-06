import React from "react";
import { prisma } from "@/lib/prisma";
import { OrderTracking } from "@/components/orders/order-tracking";
import { notFound } from "next/navigation";

interface OrderPageProps {
  params: {
    id: string;
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  // Validate order ID
  if (!params.id || params.id === "undefined") {
    console.error("Invalid order ID:", params.id);
    notFound();
  }

  try {
    // Fetch order directly from database (server component)
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
                description: true,
              },
            },
          },
        },
        table: {
          select: {
            id: true,
            number: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
          },
        },
        payment: true,
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!order) {
      console.error("Order not found:", params.id);
      notFound();
    }

    // Transform Prisma order to OrderResponse format
    const orderResponse = {
      ...order,
      items: order.items.map((item) => ({
        ...item,
        menuItem: item.menuItem,
      })),
    };

    return <OrderTracking order={orderResponse as any} />;
  } catch (error) {
    console.error("Error fetching order:", error);
    notFound();
  }
}

