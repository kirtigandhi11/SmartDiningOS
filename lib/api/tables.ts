import { Table, TableStatus } from "@prisma/client";

export interface TableWithRelations extends Omit<Table, 'diningArea'> {
  diningArea?: string | null;
  restaurant: {
    id: string;
    name: string;
  };
  _count: {
    orders: number;
  };
}

export interface CreateTableRequest {
  number: number;
  restaurantId: string;
  capacity?: number;
  diningArea?: string;
}

export interface UpdateTableRequest {
  number?: number;
  capacity?: number;
  status?: TableStatus;
  diningArea?: string;
}

// Fetch tables
export async function fetchTables(params?: {
  restaurantId?: string;
  status?: string;
  diningArea?: string;
}): Promise<{ tables: TableWithRelations[] }> {
  const searchParams = new URLSearchParams();
  if (params?.restaurantId) searchParams.set("restaurantId", params.restaurantId);
  if (params?.status) searchParams.set("status", params.status);
  if (params?.diningArea) searchParams.set("diningArea", params.diningArea);

  const response = await fetch(`/api/tables?${searchParams.toString()}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch tables");
  }

  return response.json();
}

// Fetch single table
export async function fetchTable(id: string): Promise<{ table: TableWithRelations }> {
  const response = await fetch(`/api/tables/${id}`);

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to fetch table");
  }

  return response.json();
}

// Create table
export async function createTable(data: CreateTableRequest): Promise<{ table: TableWithRelations & { qrUrl: string } }> {
  const response = await fetch("/api/tables", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    let errorMessage = "Failed to create table";
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
    } catch {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
    }
    throw new Error(errorMessage);
  }

  return response.json();
}

// Update table
export async function updateTable(
  id: string,
  data: UpdateTableRequest & { status?: TableStatus | string }
): Promise<{ table: TableWithRelations }> {
  const response = await fetch(`/api/tables/${id}`, {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(data),
  });

  if (!response.ok) {
    let errorMessage = "Failed to update table";
    try {
      const error = await response.json();
      errorMessage = error.error || errorMessage;
      // Include details if available
      if (error.details) {
        errorMessage += `: ${error.details}`;
      }
      if (error.code) {
        errorMessage += ` (Code: ${error.code})`;
      }
    } catch (parseError) {
      // If response is not JSON, use status text
      errorMessage = response.statusText || errorMessage;
      console.error("Failed to parse error response:", parseError);
    }
    console.error("Update table error:", errorMessage, "Status:", response.status);
    throw new Error(errorMessage);
  }

  return response.json();
}

// Delete table
export async function deleteTable(id: string): Promise<void> {
  const response = await fetch(`/api/tables/${id}`, {
    method: "DELETE",
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to delete table");
  }
}

// Generate QR code for table
export async function generateTableQR(tableId: string): Promise<{
  qrCode: string;
  url: string;
  table: {
    id: string;
    number: number;
    restaurantId: string;
  };
}> {
  const response = await fetch("/api/qr/generate", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ tableId }),
  });

  if (!response.ok) {
    const error = await response.json();
    throw new Error(error.error || "Failed to generate QR code");
  }

  return response.json();
}

