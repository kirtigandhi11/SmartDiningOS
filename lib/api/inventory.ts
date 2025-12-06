/**
 * Inventory API Client
 */

export interface InventoryItem {
  id: string;
  name: string;
  description?: string | null;
  quantity: number;
  unit: string;
  minStock: number;
  maxStock?: number | null;
  restaurantId: string;
  supplierId?: string | null;
  supplierName?: string | null;
  alertThreshold?: number | null;
  createdAt: Date;
  updatedAt: Date;
}

export interface CreateInventoryRequest {
  name: string;
  description?: string;
  quantity: number;
  unit: string;
  minStock?: number;
  maxStock?: number;
  restaurantId: string;
  supplierId?: string;
  supplierName?: string;
  alertThreshold?: number;
}

export interface UpdateInventoryRequest extends Partial<CreateInventoryRequest> {
  id: string;
}

export interface AdjustInventoryRequest {
  quantity: number;
  reason: string;
  notes?: string;
}

/**
 * Fetch all inventory items
 */
export async function fetchInventory(
  restaurantId?: string,
  lowStock?: boolean
): Promise<InventoryItem[]> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (lowStock) params.append("lowStock", "true");

  const response = await fetch(`/api/inventory?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch inventory");
  }
  return response.json();
}

/**
 * Fetch single inventory item
 */
export async function fetchInventoryItem(id: string): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${id}`);
  if (!response.ok) {
    throw new Error("Failed to fetch inventory item");
  }
  return response.json();
}

/**
 * Create inventory item
 */
export async function createInventory(
  data: CreateInventoryRequest
): Promise<InventoryItem> {
  const response = await fetch("/api/inventory", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to create inventory item");
  }

  return response.json();
}

/**
 * Update inventory item
 */
export async function updateInventory(
  data: UpdateInventoryRequest
): Promise<InventoryItem> {
  const { id, ...updateData } = data;
  const response = await fetch(`/api/inventory/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(updateData),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to update inventory item");
  }

  return response.json();
}

/**
 * Delete inventory item
 */
export async function deleteInventory(id: string): Promise<void> {
  const response = await fetch(`/api/inventory/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete inventory item");
  }
}

/**
 * Fetch low stock items
 */
export async function fetchLowStockItems(
  restaurantId?: string,
  threshold?: number
): Promise<InventoryItem[]> {
  const params = new URLSearchParams();
  if (restaurantId) params.append("restaurantId", restaurantId);
  if (threshold) params.append("threshold", threshold.toString());

  const response = await fetch(`/api/inventory/low-stock?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch low stock items");
  }
  return response.json();
}

/**
 * Adjust inventory quantity
 */
export async function adjustInventory(
  id: string,
  adjustment: AdjustInventoryRequest
): Promise<InventoryItem> {
  const response = await fetch(`/api/inventory/${id}/adjust`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(adjustment),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to adjust inventory");
  }

  return response.json();
}

/**
 * Deduct inventory for an order
 */
export async function deductInventoryForOrder(orderId: string): Promise<{
  success: boolean;
  deducted: number;
}> {
  const response = await fetch(`/api/inventory/order/${orderId}/deduct`, {
    method: "POST",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to deduct inventory");
  }

  return response.json();
}

