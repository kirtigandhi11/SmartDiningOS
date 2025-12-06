"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getOrder, updateOrderStatus, OrderResponse } from "@/lib/api/orders";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  CheckCircle2,
  Clock,
  ChefHat,
  Package,
  XCircle,
  Loader2,
} from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { useSocket } from "@/hooks/use-socket";
import { toast } from "sonner";
import { formatDateTime } from "@/lib/utils/date";

interface OrderTrackingProps {
  order: OrderResponse;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; icon: React.ReactNode; color: string }
> = {
  PENDING: {
    label: "Pending",
    icon: <Clock className="h-4 w-4" />,
    color: "bg-yellow-500",
  },
  CONFIRMED: {
    label: "Confirmed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-blue-500",
  },
  PREPARING: {
    label: "Preparing",
    icon: <ChefHat className="h-4 w-4" />,
    color: "bg-orange-500",
  },
  READY: {
    label: "Ready",
    icon: <Package className="h-4 w-4" />,
    color: "bg-green-500",
  },
  SERVED: {
    label: "Served",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-green-600",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-gray-600",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <XCircle className="h-4 w-4" />,
    color: "bg-red-500",
  },
};

export function OrderTracking({ order: initialOrder }: OrderTrackingProps) {
  const queryClient = useQueryClient();
  const [order, setOrder] = useState(initialOrder);
  
  // Use Socket.io for real-time updates
  const { socket, isConnected } = useSocket(order.id);

    // Fallback to polling if socket is not available
  const { data: updatedOrder } = useQuery({
    queryKey: ["order", order.id],
    queryFn: () => getOrder(order.id),
    initialData: initialOrder,
    enabled: !isConnected, // Only poll if socket is not connected
    refetchInterval: (query) => {
      if (socket && socket.connected) {
        return false; // Don't poll if socket is connected
      }
      const data = query.state.data;
      // Stop polling if order is completed or cancelled
      if (
        data?.status === "COMPLETED" ||
        data?.status === "CANCELLED"
      ) {
        return false;
      }
      return 5000; // Poll every 5 seconds as fallback
    },
  });

  // Listen for real-time status updates via Socket.io
  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdate = (data: { orderId: string; status: OrderStatus; order?: OrderResponse }) => {
      if (data.orderId === order.id) {
        if (data.order) {
          setOrder(data.order);
          queryClient.setQueryData(["order", order.id], data.order);
          toast.success(`Order status updated to ${data.status}`);
        } else if (data.status) {
          // If only status is provided, refetch the order
          queryClient.invalidateQueries({ queryKey: ["order", order.id] });
        }
      }
    };

    socket.on("order-status-updated", handleStatusUpdate);
    socket.on("status-updated", handleStatusUpdate);

    return () => {
      socket.off("order-status-updated", handleStatusUpdate);
      socket.off("status-updated", handleStatusUpdate);
    };
  }, [socket, order.id, queryClient]);

  // Update order when query data changes (fallback polling)
  useEffect(() => {
    if (updatedOrder && !isConnected) {
      setOrder(updatedOrder);
    }
  }, [updatedOrder, isConnected]);
  
  // Show connection status indicator
  const connectionStatus = isConnected ? (
    <Badge variant="outline" className="bg-green-500 text-white">
      Live
    </Badge>
  ) : (
    <Badge variant="outline" className="bg-yellow-500 text-white">
      Polling
    </Badge>
  );

  const statusInfo = statusConfig[order.status];

  const handleCancel = async () => {
    if (confirm("Are you sure you want to cancel this order?")) {
      try {
        const updated = await updateOrderStatus(order.id, "CANCELLED");
        setOrder(updated);
      } catch (error) {
        console.error("Error cancelling order:", error);
        alert("Failed to cancel order. Please try again.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-4 md:py-6 max-w-4xl">
        <div className="space-y-4 md:space-y-6">
          {/* Order Header - Mobile Optimized */}
          <Card>
            <CardHeader>
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div className="min-w-0 flex-1">
                  <CardTitle className="text-xl md:text-2xl">Order #{order.orderNumber}</CardTitle>
                  <CardDescription className="text-xs md:text-sm">
                    Placed on {formatDateTime(order.createdAt)}
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2 flex-wrap">
                  <Badge
                    variant="outline"
                    className={`flex items-center gap-2 ${statusInfo.color} text-white text-xs md:text-sm`}
                  >
                    {statusInfo.icon}
                    {statusInfo.label}
                  </Badge>
                  {connectionStatus}
                </div>
              </div>
            </CardHeader>
          </Card>

        {/* Order Items - Mobile Optimized */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Order Items</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 md:space-y-4">
              {order.items.map((item) => (
                <div
                  key={item.id}
                  className="flex items-start justify-between p-3 border rounded-lg gap-3"
                >
                  <div className="flex-1 min-w-0">
                    <h4 className="font-medium text-sm md:text-base truncate">{item.menuItem.name}</h4>
                    <p className="text-xs md:text-sm text-muted-foreground mt-1">
                      {item.quantity} × ₹{item.price.toFixed(2)}
                    </p>
                    {item.specialInstructions && (
                      <p className="text-xs text-muted-foreground mt-1 line-clamp-2">
                        Note: {item.specialInstructions}
                      </p>
                    )}
                  </div>
                  <p className="font-semibold text-sm md:text-base flex-shrink-0">
                    ₹{(item.price * item.quantity).toFixed(2)}
                  </p>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-4 border-t flex items-center justify-between text-base md:text-lg font-semibold">
              <span>Total</span>
              <span>₹{order.totalAmount.toFixed(2)}</span>
            </div>
          </CardContent>
        </Card>

        {/* Order Info - Mobile Optimized */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Order Information</CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {order.restaurant && (
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-2">
                <span className="text-xs md:text-sm text-muted-foreground">Restaurant:</span>
                <span className="text-sm md:text-base font-medium">{order.restaurant.name}</span>
              </div>
            )}
            {order.table && (
              <div className="flex flex-col sm:flex-row sm:justify-between gap-1 sm:gap-2">
                <span className="text-xs md:text-sm text-muted-foreground">Table:</span>
                <span className="text-sm md:text-base font-medium">Table {order.table.number}</span>
              </div>
            )}
            <div className="flex flex-col sm:flex-row sm:justify-between sm:items-center gap-1 sm:gap-2">
              <span className="text-xs md:text-sm text-muted-foreground">Status:</span>
              <Badge variant="outline" className="w-fit">{statusInfo.label}</Badge>
            </div>
          </CardContent>
        </Card>

        {/* Cancel Button (only for pending/confirmed orders) */}
        {(order.status === "PENDING" || order.status === "CONFIRMED") && (
          <Card>
            <CardContent className="pt-6">
              <Button
                variant="destructive"
                onClick={handleCancel}
                className="w-full"
              >
                Cancel Order
              </Button>
            </CardContent>
          </Card>
        )}

        {/* Status Progress - Mobile Optimized */}
        <Card>
          <CardHeader>
            <CardTitle className="text-lg md:text-xl">Order Status</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-2 md:space-y-4">
              {Object.entries(statusConfig).map(([status, config]) => {
                const isActive =
                  order.status === status ||
                  (status === "PENDING" && order.status !== "CANCELLED") ||
                  (status === "CONFIRMED" &&
                    ["CONFIRMED", "PREPARING", "READY", "SERVED", "COMPLETED"].includes(
                      order.status
                    )) ||
                  (status === "PREPARING" &&
                    ["PREPARING", "READY", "SERVED", "COMPLETED"].includes(
                      order.status
                    )) ||
                  (status === "READY" &&
                    ["READY", "SERVED", "COMPLETED"].includes(order.status)) ||
                  (status === "SERVED" &&
                    ["SERVED", "COMPLETED"].includes(order.status)) ||
                  (status === "COMPLETED" && order.status === "COMPLETED");

                return (
                  <div
                    key={status}
                    className={`flex items-center gap-2 md:gap-3 p-2 md:p-3 rounded-lg ${
                      isActive ? "bg-primary/10" : "bg-muted/50"
                    }`}
                  >
                    <div
                      className={`p-1.5 md:p-2 rounded-full flex-shrink-0 ${
                        isActive ? config.color : "bg-gray-300"
                      } text-white`}
                    >
                      {config.icon}
                    </div>
                    <span
                      className={`text-sm md:text-base ${
                        isActive ? "font-medium" : "text-muted-foreground"
                      }`}
                    >
                      {config.label}
                    </span>
                  </div>
                );
              })}
            </div>
          </CardContent>
        </Card>
        </div>
      </div>
    </div>
  );
}

