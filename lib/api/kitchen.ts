import { OrderStatus } from "@prisma/client";

export interface KitchenOrder {
  id: string;
  orderNumber: string;
  status: OrderStatus;
  totalAmount: number;
  tableId?: string | null;
  userId?: string | null;
  restaurantId: string;
  createdAt: Date;
  updatedAt: Date;
  elapsedMinutes: number;
  estimatedTime: number;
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
      category: string;
      description?: string | null;
    };
  }>;
  table?: {
    id: string;
    number: number;
    capacity: number;
  } | null;
  restaurant: {
    id: string;
    name: string;
  };
  user?: {
    id: string;
    name: string | null;
  } | null;
}

export interface KitchenStats {
  totalOrders: number;
  completedOrders: number;
  preparingOrders: number;
  readyOrders: number;
  confirmedOrders: number;
  activeOrders: number;
  avgPreparationTime: number;
  ordersPerHour: number;
  completionRate: number;
  timeRange: string;
}

// Get kitchen orders
export async function getKitchenOrders(params?: {
  restaurantId?: string;
  status?: OrderStatus;
  station?: string;
}): Promise<{ orders: KitchenOrder[] }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.station) searchParams.set("station", params.station);

  const response = await fetch(`/api/kitchen/orders?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch kitchen orders");
  }

  return response.json();
}

// Get kitchen order by ID
export async function getKitchenOrder(id: string): Promise<{ order: KitchenOrder }> {
  const response = await fetch(`/api/kitchen/orders/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch kitchen order");
  }

  return response.json();
}

// Update kitchen order status
export async function updateKitchenOrderStatus(
  id: string,
  status: OrderStatus
): Promise<{ order: KitchenOrder }> {
  const response = await fetch(`/api/kitchen/orders/${id}/status`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ status }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update kitchen order status");
  }

  return response.json();
}

// Get kitchen stats
export async function getKitchenStats(params?: {
  restaurantId?: string;
  hours?: number;
}): Promise<{ stats: KitchenStats }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.hours) searchParams.set("hours", params.hours.toString());

  const response = await fetch(`/api/kitchen/stats?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch kitchen stats");
  }

  return response.json();
}

// Kitchen Station Management

export interface KitchenStation {
  id: string;
  name: string;
  description?: string | null;
  restaurantId: string;
  capacity?: number | null;
  isActive: boolean;
  color?: string | null;
  icon?: string | null;
  createdAt: Date;
  updatedAt: Date;
  menuItemCount?: number;
  menuItems?: Array<{
    id: string;
    menuItem: {
      id: string;
      name: string;
      category: string;
    };
    priority: number | null;
  }>;
}

export interface StationOrder extends KitchenOrder {
  station: {
    id: string;
    name: string;
    description?: string | null;
    capacity?: number | null;
    isActive: boolean;
  };
}

// Get all kitchen stations
export async function getKitchenStations(restaurantId: string): Promise<{
  stations: KitchenStation[];
}> {
  const response = await fetch(`/api/kitchen/stations?restaurantId=${restaurantId}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch kitchen stations");
  }

  return response.json();
}

// Get kitchen station by ID
export async function getKitchenStation(id: string): Promise<{
  station: KitchenStation;
}> {
  const response = await fetch(`/api/kitchen/stations/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch kitchen station");
  }

  return response.json();
}

// Create kitchen station
export async function createKitchenStation(data: {
  name: string;
  description?: string;
  restaurantId: string;
  capacity?: number;
  color?: string;
  icon?: string;
  isActive?: boolean;
}): Promise<{ station: KitchenStation }> {
  const response = await fetch("/api/kitchen/stations", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create kitchen station");
  }

  return response.json();
}

// Update kitchen station
export async function updateKitchenStation(
  id: string,
  data: {
    name?: string;
    description?: string;
    capacity?: number;
    color?: string;
    icon?: string;
    isActive?: boolean;
  }
): Promise<{ station: KitchenStation }> {
  const response = await fetch(`/api/kitchen/stations/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update kitchen station");
  }

  return response.json();
}

// Delete kitchen station
export async function deleteKitchenStation(id: string): Promise<void> {
  const response = await fetch(`/api/kitchen/stations/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete kitchen station");
  }
}

// Get orders for a station
export async function getStationOrders(id: string): Promise<{
  orders: StationOrder[];
  station: {
    id: string;
    name: string;
    description?: string | null;
    capacity?: number | null;
    isActive: boolean;
  };
}> {
  const response = await fetch(`/api/kitchen/stations/${id}/orders`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch station orders");
  }

  return response.json();
}

// Map menu item to stations
export async function mapMenuItemToStations(
  menuItemId: string,
  stationIds: string[],
  priority?: number
): Promise<{
  message: string;
  mappings: Array<{
    id: string;
    station: {
      id: string;
      name: string;
      description?: string | null;
    };
    menuItem: {
      id: string;
      name: string;
      category: string;
    };
    priority: number | null;
  }>;
}> {
  const response = await fetch(`/api/menu/items/${menuItemId}/stations`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ stationIds, priority }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to map menu item to stations");
  }

  return response.json();
}

// Get stations for a menu item
export async function getMenuItemStations(menuItemId: string): Promise<{
  menuItem: {
    id: string;
    name: string;
    category: string;
  };
  stations: Array<{
    id: string;
    station: {
      id: string;
      name: string;
      description?: string | null;
      capacity?: number | null;
      isActive: boolean;
      color?: string | null;
      icon?: string | null;
    };
    priority: number | null;
  }>;
}> {
  const response = await fetch(`/api/menu/items/${menuItemId}/stations`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch menu item stations");
  }

  return response.json();
}

