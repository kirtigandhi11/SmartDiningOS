import { Restaurant } from "@prisma/client";

export interface RestaurantWithStats extends Restaurant {
  _count?: {
    menuItems: number;
    tables: number;
    orders: number;
  };
}

export interface CreateRestaurantRequest {
  name: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  settings?: {
    currency?: string;
    timezone?: string;
  };
}

export interface UpdateRestaurantRequest {
  name?: string;
  address?: string;
  phone?: string;
  email?: string;
  logo?: string;
  settings?: {
    currency?: string;
    timezone?: string;
  };
}

// Fetch all restaurants
export async function fetchRestaurants(): Promise<{ restaurants: Restaurant[] }> {
  const response = await fetch("/api/restaurants");

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch restaurants");
  }

  return response.json();
}

// Fetch single restaurant
export async function fetchRestaurant(id: string): Promise<{ restaurant: Restaurant }> {
  const response = await fetch(`/api/restaurants/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch restaurant");
  }

  return response.json();
}

// Create restaurant
export async function createRestaurant(
  data: CreateRestaurantRequest
): Promise<{ restaurant: Restaurant }> {
  const response = await fetch("/api/restaurants", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    let errorMessage = "Failed to create restaurant";
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
      if (error.details) {
        errorMessage += `: ${error.details.join(", ")}`;
      }
    } catch {
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// Update restaurant
export async function updateRestaurant(
  id: string,
  data: UpdateRestaurantRequest
): Promise<{ restaurant: Restaurant }> {
  const response = await fetch(`/api/restaurants/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    let errorMessage = "Failed to update restaurant";
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
      if (error.details) {
        errorMessage += `: ${error.details.join(", ")}`;
      }
    } catch {
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// Delete restaurant
export async function deleteRestaurant(id: string): Promise<void> {
  const response = await fetch(`/api/restaurants/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete restaurant");
  }
}

