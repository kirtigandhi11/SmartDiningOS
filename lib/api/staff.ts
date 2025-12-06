import { OrderStatus } from "@prisma/client";

export interface StaffDashboard {
  restaurantId: string;
  tables: Array<{
    id: string;
    number: number;
    capacity: number;
    status: string;
    diningArea?: string | null;
    hasActiveOrder: boolean;
  }>;
  activeOrders: Array<{
    id: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: number;
    table?: {
      id: string;
      number: number;
    } | null;
    itemCount: number;
    createdAt: Date;
  }>;
  readyOrders: Array<{
    id: string;
    orderNumber: string;
    table?: {
      id: string;
      number: number;
    } | null;
    totalAmount: number;
    createdAt: Date;
  }>;
  stats: {
    tables: {
      total: number;
      available: number;
      occupied: number;
      reserved: number;
      cleaning: number;
    };
    orders: {
      active: number;
      ready: number;
      confirmed: number;
      preparing: number;
    };
  };
}

export interface StaffNotification {
  id: string;
  type: "order_ready" | "new_order" | "table_call" | "order_update";
  title: string;
  message: string;
  orderId?: string;
  orderNumber?: string;
  tableNumber?: number;
  priority: "high" | "medium" | "low";
  createdAt: Date;
  read: boolean;
}

// Get staff dashboard
export async function getStaffDashboard(params?: {
  restaurantId?: string;
}): Promise<{ dashboard: StaffDashboard }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);

  const response = await fetch(`/api/staff/dashboard?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch staff dashboard");
  }

  return response.json();
}

// Get staff tables
export async function getStaffTables(params?: {
  restaurantId?: string;
}): Promise<{ tables: any[] }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);

  const response = await fetch(`/api/staff/tables?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch tables");
  }

  return response.json();
}

// Update table status
export async function updateTableStatus(
  tableId: string,
  status: "available" | "occupied" | "reserved" | "cleaning"
): Promise<{ table: any }> {
  const response = await fetch(`/api/staff/tables/${tableId}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update table status");
  }

  return response.json();
}

// Get staff orders
export async function getStaffOrders(params?: {
  restaurantId?: string;
  status?: OrderStatus;
}): Promise<{ orders: any[] }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.status) searchParams.set("status", params.status);

  const response = await fetch(`/api/staff/orders?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch orders");
  }

  return response.json();
}

// Assign order to staff
export async function assignOrderToStaff(
  orderId: string,
  assignedToUserId?: string
): Promise<{ message: string; order: any }> {
  const response = await fetch(`/api/staff/orders/${orderId}/assign`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ assignedToUserId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to assign order");
  }

  return response.json();
}

// Mark order as served
export async function markOrderAsServed(orderId: string): Promise<{ order: any }> {
  const response = await fetch(`/api/staff/orders/${orderId}/serve`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to mark order as served");
  }

  return response.json();
}

// Get staff notifications
export async function getStaffNotifications(params?: {
  restaurantId?: string;
  unreadOnly?: boolean;
}): Promise<{
  notifications: StaffNotification[];
  unreadCount: number;
  totalCount: number;
}> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.unreadOnly) searchParams.set("unreadOnly", "true");

  const response = await fetch(`/api/staff/notifications?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch notifications");
  }

  return response.json();
}

