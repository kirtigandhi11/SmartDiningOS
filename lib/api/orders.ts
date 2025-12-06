import { Order, OrderStatus } from "@prisma/client";
import { handleFetchError } from "@/lib/utils/fetch-error-handler";

// Helper function to safely parse JSON responses
async function safeJsonResponse<T>(response: Response): Promise<T> {
  const text = await response.text();
  if (!text) {
    throw new Error("Empty response from server");
  }
  try {
    return JSON.parse(text) as T;
  } catch (e) {
    throw new Error(`Invalid JSON response: ${text.substring(0, 100)}`);
  }
}

// Helper function to handle API errors
async function handleApiError(response: Response): Promise<never> {
  let errorMessage = `Request failed with status ${response.status}`;
  try {
    const text = await response.text();
    if (text) {
      const error = JSON.parse(text);
      errorMessage = error.error || error.message || errorMessage;
    }
  } catch (e) {
    errorMessage = response.statusText || errorMessage;
  }
  throw new Error(errorMessage);
}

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
  discountAmount?: number;
  finalAmount?: number;
  promotionId?: string;
}

export interface OrderResponse {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  tableId?: string | null;
  userId?: string | null;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
  discountAmount: number; // Required in Order model, default 0
  finalAmount?: number | null;
  assignedTo?: string | null;
  estimatedPrepTime?: number | null;
  estimatedReadyAt?: Date | null;
  isRushOrder: boolean;
  isSplitBill: boolean;
  priority: number;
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
  try {
    const response = await fetch("/api/orders", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const result = await safeJsonResponse<{ order: OrderResponse }>(response);
    
    // Debug logging
    if (process.env.NODE_ENV === "development") {
      console.log("Order API response:", result);
      console.log("Order object:", result.order);
      console.log("Order ID:", result.order?.id);
    }
    
    // Ensure we return the order object, not the wrapper
    if (!result.order) {
      console.error("API response missing 'order' property:", result);
      throw new Error("Invalid order response from server");
    }
    
    if (!result.order.id) {
      console.error("Order object missing 'id' property:", result.order);
      throw new Error("Order created but missing ID");
    }
    
    return result.order; // Extract order from { order: {...} } response
  } catch (error) {
    return handleFetchError(error, "Failed to create order");
  }
}

// Get order by ID
export async function getOrder(id: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}`);

    if (!response.ok) {
      await handleApiError(response);
    }

    const result = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!result.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return result.order;
  } catch (error) {
    return handleFetchError(error, "Failed to fetch order");
  }
}

// Get orders
export async function getOrders(params?: {
  tableId?: string;
  restaurantId?: string;
  status?: OrderStatus;
  userId?: string;
}): Promise<{ orders: OrderResponse[] }> {
  try {
    const searchParams = new URLSearchParams();
    if (params?.tableId) searchParams.set("tableId", params.tableId);
    if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
    if (params?.status) searchParams.set("status", params.status);
    if (params?.userId) searchParams.set("userId", params.userId);

    const response = await fetch(`/api/orders?${searchParams.toString()}`);

    if (!response.ok) {
      await handleApiError(response);
    }

    return safeJsonResponse<{ orders: OrderResponse[] }>(response);
  } catch (error) {
    return handleFetchError(error, "Failed to fetch orders");
  }
}

// Update order status
export async function updateOrderStatus(
  id: string,
  status: OrderStatus
): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/status`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status }),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to update order status");
  }
}

// Confirm order (PENDING → CONFIRMED)
export async function confirmOrder(id: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/confirm`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to confirm order");
  }
}

// Cancel order
export async function cancelOrder(id: string, reason?: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/cancel`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reason }),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to cancel order");
  }
}

// Mark order as ready (PREPARING → READY)
export async function markOrderReady(id: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/ready`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to mark order as ready");
  }
}

// Complete order (SERVED → COMPLETED)
export async function completeOrder(id: string): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/complete`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to complete order");
  }
}

// Add items to existing order
export async function addItemsToOrder(
  id: string,
  items: Array<{
    menuItemId: string;
    quantity: number;
    specialInstructions?: string;
  }>
): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/add-items`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ items }),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to add items to order");
  }
}

// Modify order
export async function modifyOrder(
  id: string,
  modifications: {
    items?: Array<{
      menuItemId: string;
      quantity: number;
      specialInstructions?: string;
    }>;
    specialInstructions?: string;
  }
): Promise<OrderResponse> {
  try {
    const response = await fetch(`/api/orders/${id}/modify`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(modifications),
    });

    if (!response.ok) {
      await handleApiError(response);
    }

    const data = await safeJsonResponse<{ order: OrderResponse }>(response);
    if (!data.order) {
      throw new Error("Invalid response: order not found in response");
    }
    return data.order;
  } catch (error) {
    return handleFetchError(error, "Failed to modify order");
  }
}

// Get order queue
export async function getOrderQueue(params?: {
  restaurantId?: string;
  status?: OrderStatus;
}): Promise<{
  queue: {
    pending: OrderResponse[];
    confirmed: OrderResponse[];
    preparing: OrderResponse[];
    ready: OrderResponse[];
    served: OrderResponse[];
  };
  total: number;
  counts: {
    pending: number;
    confirmed: number;
    preparing: number;
    ready: number;
    served: number;
  };
}> {
  try {
    const searchParams = new URLSearchParams();
    if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
    if (params?.status) searchParams.set("status", params.status);

    const response = await fetch(`/api/orders/queue?${searchParams.toString()}`);

    if (!response.ok) {
      await handleApiError(response);
    }

    return safeJsonResponse<{
      queue: {
        pending: OrderResponse[];
        confirmed: OrderResponse[];
        preparing: OrderResponse[];
        ready: OrderResponse[];
        served: OrderResponse[];
      };
      total: number;
      counts: {
        pending: number;
        confirmed: number;
        preparing: number;
        ready: number;
        served: number;
      };
    }>(response);
  } catch (error) {
    return handleFetchError(error, "Failed to fetch order queue");
  }
}

