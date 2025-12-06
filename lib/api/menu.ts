import { MenuItem } from "@prisma/client";
import { handleFetchError } from "@/lib/utils/fetch-error-handler";

export interface MenuItemsResponse {
  items: MenuItem[];
  total: number;
  page: number;
  limit: number;
  totalPages: number;
}

export interface CreateMenuItemRequest {
  name: string;
  description?: string;
  price: number;
  category: string;
  dietaryType?: "VEG" | "NON_VEG" | "VEGAN" | "OTHER";
  image?: string;
  available?: boolean;
  preparationTime?: number;
  restaurantId: string;
}

export interface UpdateMenuItemRequest {
  name?: string;
  description?: string;
  price?: number;
  category?: string;
  dietaryType?: "VEG" | "NON_VEG" | "VEGAN" | "OTHER";
  image?: string;
  available?: boolean;
  preparationTime?: number | null;
}

// Fetch menu items
export async function fetchMenuItems(params?: {
  restaurantId?: string;
  category?: string;
  dietaryType?: string;
  available?: boolean;
  page?: number;
  limit?: number;
}): Promise<MenuItemsResponse> {
  const searchParams = new URLSearchParams();
  
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.category) searchParams.set("category", params.category);
  if (params?.dietaryType) searchParams.set("dietaryType", params.dietaryType);
  if (params?.available !== undefined) searchParams.set("available", String(params.available));
  if (params?.page) searchParams.set("page", String(params.page));
  if (params?.limit) searchParams.set("limit", String(params.limit));

  try {
    const response = await fetch(`/api/menu/items?${searchParams.toString()}`);
    
    if (!response.ok) {
      try {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch menu items");
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Failed to fetch menu items: ${response.status} ${response.statusText}`);
      }
    }
    
    return await response.json();
  } catch (error) {
    return handleFetchError(error, "Failed to fetch menu items");
  }
}

// Fetch single menu item
export async function fetchMenuItem(id: string): Promise<MenuItem> {
  try {
    const response = await fetch(`/api/menu/items/${id}`);
    
    if (!response.ok) {
      try {
        const error = await response.json();
        throw new Error(error.error || "Failed to fetch menu item");
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Failed to fetch menu item: ${response.status} ${response.statusText}`);
      }
    }
    
    return await response.json();
  } catch (error) {
    return handleFetchError(error, "Failed to fetch menu item");
  }
}

// Create menu item
export async function createMenuItem(data: CreateMenuItemRequest): Promise<MenuItem> {
  try {
    const response = await fetch("/api/menu/items", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      try {
        const error = await response.json();
        const errorMessage = error.details 
          ? `${error.error}: ${error.details}` 
          : error.error || "Failed to create menu item";
        throw new Error(errorMessage);
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Failed to create menu item: ${response.status} ${response.statusText}`);
      }
    }
    
    return await response.json();
  } catch (error) {
    return handleFetchError(error, "Failed to create menu item");
  }
}

// Update menu item
export async function updateMenuItem(
  id: string,
  data: UpdateMenuItemRequest
): Promise<MenuItem> {
  try {
    const response = await fetch(`/api/menu/items/${id}`, {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(data),
    });
    
    if (!response.ok) {
      try {
        const error = await response.json();
        const errorMessage = error.details 
          ? `${error.error}: ${error.details}` 
          : error.error || "Failed to update menu item";
        throw new Error(errorMessage);
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Failed to update menu item: ${response.status} ${response.statusText}`);
      }
    }
    
    return await response.json();
  } catch (error) {
    return handleFetchError(error, "Failed to update menu item");
  }
}

// Delete menu item
export async function deleteMenuItem(id: string): Promise<void> {
  try {
    const response = await fetch(`/api/menu/items/${id}`, {
      method: "DELETE",
    });
    
    if (!response.ok) {
      try {
        const error = await response.json();
        throw new Error(error.error || "Failed to delete menu item");
      } catch (e) {
        if (e instanceof Error) throw e;
        throw new Error(`Failed to delete menu item: ${response.status} ${response.statusText}`);
      }
    }
  } catch (error) {
    return handleFetchError(error, "Failed to delete menu item");
  }
}

// Fetch categories
export async function fetchCategories(restaurantId?: string): Promise<string[]> {
  const searchParams = new URLSearchParams();
  if (restaurantId) searchParams.set("restaurantId", restaurantId);
  
  const response = await fetch(`/api/menu/categories?${searchParams.toString()}`);
  
  if (!response.ok) {
    throw new Error("Failed to fetch categories");
  }
  
  const data = await response.json();
  return data.categories;
}

// Duplicate menu item
export async function duplicateMenuItem(
  id: string,
  restaurantId: string
): Promise<MenuItem> {
  // First fetch the original item
  const originalItem = await fetchMenuItem(id);
  
  // Create a new item with the same data but with "Copy of" prefix
  const duplicatedItem = await createMenuItem({
    name: `Copy of ${originalItem.name}`,
    description: originalItem.description || undefined,
    price: originalItem.price,
    category: originalItem.category,
    dietaryType: (originalItem as any).dietaryType || "OTHER",
    image: originalItem.image || undefined,
    available: originalItem.available,
    restaurantId,
  });
  
  return duplicatedItem;
}

// Bulk delete menu items
export async function bulkDeleteMenuItems(ids: string[]): Promise<{ count: number; message: string }> {
  const response = await fetch("/api/menu/items/bulk-delete", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ ids }),
  });
  
  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete menu items");
  }
  
  return response.json();
}

