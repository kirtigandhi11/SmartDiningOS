"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchInventory, fetchLowStockItems, InventoryItem } from "@/lib/api/inventory";
import { InventoryItemCard } from "./inventory-item-card";
import { Loader2, AlertTriangle } from "lucide-react";
import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";

interface InventoryListProps {
  restaurantId?: string;
  showLowStockOnly?: boolean;
}

export function InventoryList({ restaurantId, showLowStockOnly = false }: InventoryListProps) {
  const { data: inventory, isLoading, error } = useQuery({
    queryKey: ["inventory", restaurantId, showLowStockOnly],
    queryFn: () => {
      if (showLowStockOnly) {
        return fetchLowStockItems(restaurantId);
      }
      return fetchInventory(restaurantId);
    },
  });

  const { data: lowStockItems } = useQuery({
    queryKey: ["low-stock-items", restaurantId],
    queryFn: () => fetchLowStockItems(restaurantId),
    enabled: !showLowStockOnly,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <Alert variant="destructive">
        <AlertTriangle className="h-4 w-4" />
        <AlertTitle>Error</AlertTitle>
        <AlertDescription>
          Failed to load inventory items. Please try again.
        </AlertDescription>
      </Alert>
    );
  }

  if (!inventory || inventory.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">
          {showLowStockOnly ? "No low stock items found." : "No inventory items found."}
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {!showLowStockOnly && lowStockItems && lowStockItems.length > 0 && (
        <Alert>
          <AlertTriangle className="h-4 w-4" />
          <AlertTitle>Low Stock Alert</AlertTitle>
          <AlertDescription>
            <Badge variant="destructive" className="mr-2">
              {lowStockItems.length}
            </Badge>
            items are running low on stock.
          </AlertDescription>
        </Alert>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {inventory.map((item) => (
          <InventoryItemCard key={item.id} item={item} />
        ))}
      </div>
    </div>
  );
}

