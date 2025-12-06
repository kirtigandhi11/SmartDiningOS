"use client";

import { InventoryItem } from "@/lib/api/inventory";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { useMemo } from "react";
import { AlertTriangle, Package, Edit, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

interface InventoryItemCardProps {
  item: InventoryItem;
  onEdit?: (item: InventoryItem) => void;
  onDelete?: (id: string) => void;
}

export function InventoryItemCard({ item, onEdit, onDelete }: InventoryItemCardProps) {
  const alertLevel = item.alertThreshold ?? item.minStock;
  const isLowStock = item.quantity <= alertLevel;
  
  const stockPercentage = useMemo(() => {
    if (item.maxStock) {
      return Math.min((item.quantity / item.maxStock) * 100, 100);
    }
    if (item.quantity > alertLevel * 2) {
      return 100;
    }
    return (item.quantity / (alertLevel * 2)) * 100;
  }, [item.quantity, item.maxStock, alertLevel]);

  const getStockStatus = () => {
    if (isLowStock) return { label: "Low Stock", variant: "destructive" as const };
    if (item.maxStock && item.quantity >= item.maxStock * 0.9)
      return { label: "High Stock", variant: "default" as const };
    return { label: "In Stock", variant: "secondary" as const };
  };

  const status = getStockStatus();

  return (
    <Card className={cn("hover:shadow-md transition-shadow", isLowStock && "border-destructive")}>
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-lg flex items-center gap-2">
              <Package className="h-5 w-5 text-muted-foreground" />
              {item.name}
            </CardTitle>
            {item.description && (
              <p className="text-sm text-muted-foreground mt-1 line-clamp-2">
                {item.description}
              </p>
            )}
          </div>
          {isLowStock && (
            <AlertTriangle className="h-5 w-5 text-destructive shrink-0" />
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Stock Level */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Stock Level</span>
            <div className="flex items-center gap-2">
              <span className="font-semibold">
                {item.quantity} {item.unit}
              </span>
              <Badge variant={status.variant}>{status.label}</Badge>
            </div>
          </div>
          <Progress value={stockPercentage} className="h-2" />
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>Min: {item.minStock} {item.unit}</span>
            {item.maxStock && <span>Max: {item.maxStock} {item.unit}</span>}
          </div>
        </div>

        {/* Supplier Info */}
        {item.supplierName && (
          <div className="text-sm">
            <span className="text-muted-foreground">Supplier: </span>
            <span className="font-medium">{item.supplierName}</span>
          </div>
        )}

        {/* Actions */}
        {(onEdit || onDelete) && (
          <div className="flex items-center gap-2 pt-2 border-t">
            {onEdit && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onEdit(item)}
                className="flex-1"
              >
                <Edit className="h-4 w-4 mr-2" />
                Edit
              </Button>
            )}
            {onDelete && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => onDelete(item.id)}
                className="text-destructive hover:text-destructive"
              >
                <Trash2 className="h-4 w-4" />
              </Button>
            )}
          </div>
        )}
      </CardContent>
    </Card>
  );
}

