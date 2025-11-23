import { Order, OrderStatus } from "@prisma/client";

export interface CreateOrderRequest {
  items: Array<{
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
  }>;
  tableId?: string;
  restaurantId: string;
  userId?: string;
  specialInstructions?: string;
}

export interface OrderResponse extends Order {
  items: Array<{
    id: string;
    quantity: number;
    price: number;
    specialInstructions?: string | null;
    menuItem: {
      id: string;
      name: string;
      price: number;
      image?: string | null;
    };
  }>;
  table?: {
    id: string;
    number: number;
  } | null;
  restaurant: {
    id: string;
    name: string;
  };
  payment?: any;
}

// Create order
export async function createOrder(
  data: CreateOrderRequest
): Promise<OrderResponse> {
  const response = await fetch("/api/orders", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create order");
  }

  return response.json();
}

// Get order by ID
export async function getOrder(id: string): Promise<OrderResponse> {
  const response = await fetch(`/api/orders/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch order");
  }

  const result = await response.json();
  return result.order;
}

// Get orders
export async function getOrders(params?: {
  tableId?: string;
  restaurantId?: string;
  status?: OrderStatus;
  userId?: string;
}): Promise<{ orders: OrderResponse[] }> {
  const searchParams = new URLSearchParams();
  if (params?.tableId) searchParams.set("tableId", params.tableId);
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.userId) searchParams.set("userId", params.userId);

  const response = await fetch(`/api/orders?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch orders");
  }

  return response.json();
}

// Update order status
export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderResponse> {
  const response = await fetch(`/api/orders/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update order status");
  }

  const data = await response.json();
  return data.order;
}

