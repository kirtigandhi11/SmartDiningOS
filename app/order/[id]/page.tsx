import React from "react";
import { getOrder } from "@/lib/api/orders";
import { OrderTracking } from "@/components/orders/order-tracking";
import { notFound } from "next/navigation";

interface OrderPageProps {
  params: {
    id: string;
  };
}

export default async function OrderPage({ params }: OrderPageProps) {
  try {
    const order = await getOrder(params.id);
    return <OrderTracking order={order} />;
  } catch (error) {
    console.error("Error fetching order:", error);
    notFound();
  }
}

