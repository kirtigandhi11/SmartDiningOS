"use client";

import { useState } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { KitchenOrder, updateKitchenOrderStatus } from "@/lib/api/kitchen";
import { OrderStatus } from "@prisma/client";
import { KitchenTimer } from "./kitchen-timer";
import { OrderItemList } from "./order-item-list";
import { OrderPriorityBadge } from "./order-priority-badge";
import { ChefHat, Package, CheckCircle2, Clock } from "lucide-react";
import { toast } from "sonner";
import { useQueryClient } from "@tanstack/react-query";

interface OrderCardProps {
  order: KitchenOrder;
  onStatusUpdate?: () => void;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; icon: React.ReactNode; color: string; bgColor: string }
> = {
  PENDING: {
    label: "Pending",
    icon: <Clock className="h-4 w-4" />,
    color: "text-yellow-600",
    bgColor: "bg-yellow-100",
  },
  CONFIRMED: {
    label: "Confirmed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "text-blue-600",
    bgColor: "bg-blue-100",
  },
  PREPARING: {
    label: "Preparing",
    icon: <ChefHat className="h-4 w-4" />,
    color: "text-orange-600",
    bgColor: "bg-orange-100",
  },
  READY: {
    label: "Ready",
    icon: <Package className="h-4 w-4" />,
    color: "text-green-600",
    bgColor: "bg-green-100",
  },
  SERVED: {
    label: "Served",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "text-gray-600",
    bgColor: "bg-gray-100",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <Clock className="h-4 w-4" />,
    color: "text-red-600",
    bgColor: "bg-red-100",
  },
};

export function OrderCard({ order, onStatusUpdate }: OrderCardProps) {
  const queryClient = useQueryClient();
  const statusInfo = statusConfig[order.status];
  const [isUpdating, setIsUpdating] = useState(false);

  const handleStatusUpdate = async (newStatus: OrderStatus) => {
    try {
      setIsUpdating(true);
      await updateKitchenOrderStatus(order.id, newStatus);
      toast.success(`Order ${order.orderNumber} status updated to ${statusConfig[newStatus].label}`);
      
      // Invalidate queries to refresh data
      queryClient.invalidateQueries({ queryKey: ["kitchen-orders"] });
      queryClient.invalidateQueries({ queryKey: ["kitchen-order", order.id] });
      
      if (onStatusUpdate) {
        onStatusUpdate();
      }
    } catch (error) {
      toast.error("Failed to update order status");
      console.error("Error updating order status:", error);
    } finally {
      setIsUpdating(false);
    }
  };

  return (
    <Card className="h-full flex flex-col">
      <CardHeader className="pb-3">
        <div className="flex items-start justify-between gap-2">
          <div className="flex-1">
            <div className="flex items-center gap-2 mb-1">
              <CardTitle className="text-lg font-bold">
                Order #{order.orderNumber}
              </CardTitle>
              <OrderPriorityBadge
                elapsedMinutes={order.elapsedMinutes}
                estimatedMinutes={order.estimatedTime}
              />
            </div>
            {order.table && (
              <p className="text-sm text-muted-foreground mt-1">
                Table {order.table.number} ({order.table.capacity} seats)
              </p>
            )}
          </div>
          <Badge className={`${statusInfo.bgColor} ${statusInfo.color} border-0`}>
            <span className="flex items-center gap-1">
              {statusInfo.icon}
              {statusInfo.label}
            </span>
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="flex-1 flex flex-col gap-4">
        <KitchenTimer
          startTime={new Date(order.createdAt)}
          estimatedMinutes={order.estimatedTime}
        />
        
        <OrderItemList items={order.items} />
        
        <div className="mt-auto pt-4 border-t space-y-2">
          <div className="flex items-center justify-between">
            <span className="text-sm font-medium">Total:</span>
            <span className="text-lg font-bold">${order.totalAmount.toFixed(2)}</span>
          </div>
          
          <div className="flex gap-2">
            {order.status === OrderStatus.PENDING && (
              <Button
                onClick={() => handleStatusUpdate(OrderStatus.CONFIRMED)}
                disabled={isUpdating}
                className="flex-1"
                size="sm"
                variant="default"
              >
                <CheckCircle2 className="h-4 w-4 mr-2" />
                Confirm Order
              </Button>
            )}
            {order.status === OrderStatus.CONFIRMED && (
              <Button
                onClick={() => handleStatusUpdate(OrderStatus.PREPARING)}
                disabled={isUpdating}
                className="flex-1"
                size="sm"
              >
                <ChefHat className="h-4 w-4 mr-2" />
                Start Preparing
              </Button>
            )}
            {order.status === OrderStatus.PREPARING && (
              <Button
                onClick={() => handleStatusUpdate(OrderStatus.READY)}
                disabled={isUpdating}
                className="flex-1"
                size="sm"
                variant="default"
              >
                <Package className="h-4 w-4 mr-2" />
                Mark Ready
              </Button>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

