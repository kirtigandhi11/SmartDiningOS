"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Package, CheckCircle2 } from "lucide-react";
import { formatDateTime } from "@/lib/utils/date";
import { toast } from "sonner";
import { markOrderAsServed } from "@/lib/api/staff";
import { useQueryClient } from "@tanstack/react-query";
import { useState } from "react";

interface OrderQueueProps {
  orders: Array<{
    id: string;
    orderNumber: string;
    table?: {
      id: string;
      number: number;
    } | null;
    totalAmount: number;
    createdAt: Date;
  }>;
  onOrderServed?: (orderId: string) => void;
  className?: string;
}

export function OrderQueue({ orders, onOrderServed, className }: OrderQueueProps) {
  const queryClient = useQueryClient();
  const [servingOrderId, setServingOrderId] = useState<string | null>(null);

  const handleServeOrder = async (orderId: string) => {
    try {
      setServingOrderId(orderId);
      await markOrderAsServed(orderId);
      toast.success("Order marked as served");
      
      // Invalidate queries
      queryClient.invalidateQueries({ queryKey: ["staff-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["staff-orders"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      
      if (onOrderServed) {
        onOrderServed(orderId);
      }
    } catch (error: any) {
      toast.error(error.message || "Failed to mark order as served");
    } finally {
      setServingOrderId(null);
    }
  };

  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">No orders ready to serve</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <div className="space-y-3">
        {orders.map((order) => (
          <Card key={order.id} className="border-green-500">
            <CardContent className="p-4">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-semibold">Order #{order.orderNumber}</span>
                    <Badge className="bg-green-500 text-white border-0">
                      <Package className="h-3 w-3 mr-1" />
                      Ready
                    </Badge>
                  </div>
                  <div className="text-sm text-muted-foreground">
                    {order.table ? `Table ${order.table.number}` : "No table"} • ${order.totalAmount.toFixed(2)}
                  </div>
                  <div className="text-xs text-muted-foreground mt-1">
                    Ready at: {formatDateTime(order.createdAt)}
                  </div>
                </div>
                <Button
                  onClick={() => handleServeOrder(order.id)}
                  disabled={servingOrderId === order.id}
                  size="sm"
                  className="ml-4"
                >
                  <CheckCircle2 className="h-4 w-4 mr-2" />
                  Mark Served
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

