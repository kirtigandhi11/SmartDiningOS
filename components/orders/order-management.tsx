"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { getOrders, updateOrderStatus, OrderResponse } from "@/lib/api/orders";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  CheckCircle2,
  Clock,
  ChefHat,
  Package,
  XCircle,
  Loader2,
  RefreshCw,
  Eye,
} from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { OrderTracking } from "./order-tracking";
import { OrderAreaManagement } from "@/components/admin/order-area-management";
import { formatDateTime } from "@/lib/utils/date";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
// Using native select for now - can be replaced with shadcn Select component later

interface OrderManagementProps {
  restaurantId?: string;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; icon: React.ReactNode; color: string; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  PENDING: {
    label: "Pending",
    icon: <Clock className="h-4 w-4" />,
    color: "bg-yellow-500",
    variant: "outline",
  },
  CONFIRMED: {
    label: "Confirmed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-blue-500",
    variant: "default",
  },
  PREPARING: {
    label: "Preparing",
    icon: <ChefHat className="h-4 w-4" />,
    color: "bg-orange-500",
    variant: "default",
  },
  READY: {
    label: "Ready",
    icon: <Package className="h-4 w-4" />,
    color: "bg-green-500",
    variant: "default",
  },
  SERVED: {
    label: "Served",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-green-600",
    variant: "default",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-gray-600",
    variant: "secondary",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <XCircle className="h-4 w-4" />,
    color: "bg-red-500",
    variant: "destructive",
  },
};

export function OrderManagement({ restaurantId }: OrderManagementProps) {
  const queryClient = useQueryClient();
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "all">("all");
  const [selectedOrder, setSelectedOrder] = useState<OrderResponse | null>(null);
  const [viewDialogOpen, setViewDialogOpen] = useState(false);

  const { data, isLoading, refetch } = useQuery({
    queryKey: ["orders", restaurantId, selectedStatus],
    queryFn: () =>
      getOrders({
        restaurantId,
        status: selectedStatus !== "all" ? selectedStatus : undefined,
      }),
  });

  const statusUpdateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: OrderStatus }) =>
      updateOrderStatus(id, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update order status");
    },
  });

  const handleStatusChange = (orderId: string, newStatus: OrderStatus) => {
    statusUpdateMutation.mutate({ id: orderId, status: newStatus });
  };

  const handleViewOrder = (order: OrderResponse) => {
    setSelectedOrder(order);
    setViewDialogOpen(true);
  };

  const orders = data?.orders || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Filters */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-4">
          <div className="flex flex-col gap-1">
            <label htmlFor="order-status-filter" className="text-sm font-medium sr-only">
              Filter orders by status
            </label>
            <select
              id="order-status-filter"
              name="order-status-filter"
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value as OrderStatus | "all")}
              className="flex h-10 w-[180px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              aria-label="Filter orders by status"
              title="Filter orders by status"
            >
            <option value="all">All Orders</option>
            {Object.entries(statusConfig).map(([status, config]) => (
              <option key={status} value={status}>
                {config.label}
              </option>
            ))}
          </select>
          </div>
          <Button 
            variant="outline" 
            size="sm" 
            onClick={async () => {
              // Invalidate queries first, then refetch
              await queryClient.invalidateQueries({ queryKey: ["orders"] });
              await refetch();
            }}
            disabled={isLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
        <div className="text-sm text-muted-foreground">
          {orders.length} order{orders.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Orders List */}
      <div className="grid gap-4">
        {orders.length === 0 ? (
          <Card>
            <CardContent className="pt-6 text-center text-muted-foreground">
              No orders found.
            </CardContent>
          </Card>
        ) : (
          orders.map((order) => {
            const statusInfo = statusConfig[order.status];
            return (
              <Card key={order.id}>
                <CardHeader>
                  <div className="flex items-center justify-between">
                    <div>
                      <CardTitle className="text-lg">
                        Order #{order.orderNumber}
                      </CardTitle>
                      <CardDescription>
                        {formatDateTime(order.createdAt)} • Table{" "}
                        {order.table?.number || "N/A"} • ₹{order.totalAmount.toFixed(2)}
                      </CardDescription>
                    </div>
                    <Badge variant={statusInfo.variant} className="flex items-center gap-2">
                      {statusInfo.icon}
                      {statusInfo.label}
                    </Badge>
                  </div>
                </CardHeader>
                <CardContent>
                  <div className="space-y-4">
                    {/* Order Items Summary */}
                    <div className="space-y-2">
                      {order.items.slice(0, 3).map((item) => (
                        <div
                          key={item.id}
                          className="flex items-center justify-between text-sm"
                        >
                          <span>
                            {item.quantity}x {item.menuItem.name}
                          </span>
                          <span className="text-muted-foreground">
                            ₹{(item.price * item.quantity).toFixed(2)}
                          </span>
                        </div>
                      ))}
                      {order.items.length > 3 && (
                        <p className="text-xs text-muted-foreground">
                          +{order.items.length - 3} more item(s)
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-2 pt-2 border-t">
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => handleViewOrder(order)}
                      >
                        <Eye className="h-4 w-4 mr-2" />
                        View Details
                      </Button>
                      <select
                        id={`order-status-${order.id}`}
                        name={`order-status-${order.id}`}
                        value={order.status}
                        onChange={(e) =>
                          handleStatusChange(order.id, e.target.value as OrderStatus)
                        }
                        disabled={statusUpdateMutation.isPending}
                        className="flex h-10 w-[150px] rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:opacity-50"
                        aria-label={`Update status for order ${order.orderNumber}`}
                        title={`Update status for order ${order.orderNumber}`}
                      >
                        {Object.entries(statusConfig).map(([status, config]) => (
                          <option key={status} value={status}>
                            {config.label}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>

      {/* Order Details Dialog */}
      <Dialog open={viewDialogOpen} onOpenChange={setViewDialogOpen}>
        <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Order Details</DialogTitle>
            <DialogDescription>
              View and manage order information
            </DialogDescription>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <OrderTracking order={selectedOrder} />
              <OrderAreaManagement 
                orderId={selectedOrder.id}
                restaurantId={restaurantId}
                onUpdate={() => {
                  refetch();
                  queryClient.invalidateQueries({ queryKey: ["orders"] });
                }} 
              />
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}

