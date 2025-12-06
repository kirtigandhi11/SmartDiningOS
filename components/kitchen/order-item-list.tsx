"use client";

import { Badge } from "@/components/ui/badge";
import { Card, CardContent } from "@/components/ui/card";
import { KitchenOrder } from "@/lib/api/kitchen";

interface OrderItemListProps {
  items: KitchenOrder["items"];
  className?: string;
}

export function OrderItemList({ items, className }: OrderItemListProps) {
  return (
    <div className={className}>
      <div className="space-y-2">
        {items.map((item) => (
          <Card key={item.id} className="p-3">
            <CardContent className="p-0">
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1">
                  <div className="flex items-center gap-2">
                    <Badge variant="outline" className="font-mono">
                      {item.quantity}x
                    </Badge>
                    <span className="font-medium">{item.menuItem.name}</span>
                  </div>
                  {item.specialInstructions && (
                    <p className="text-sm text-muted-foreground mt-1 italic">
                      Note: {item.specialInstructions}
                    </p>
                  )}
                  <p className="text-xs text-muted-foreground mt-1">
                    {item.menuItem.category}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold">
                    ${(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

