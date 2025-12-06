"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getStaffOrders, markOrderAsServed, assignOrderToStaff } from "@/lib/api/staff";
import { completeOrder } from "@/lib/api/orders";
import { ActiveOrdersList } from "./active-orders-list";
import { OrderQueue } from "./order-queue";
import { Card, CardContent } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { formatDateTime } from "@/lib/utils/date";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Package, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";
import { OrderStatus } from "@prisma/client";
import { useRouter, useSearchParams } from "next/navigation";

interface StaffOrdersViewProps {
  restaurantId: string;
}

export function StaffOrdersView({ restaurantId }: StaffOrdersViewProps) {
  const queryClient = useQueryClient();
  const router = useRouter();
  const searchParams = useSearchParams();
  const [statusFilter, setStatusFilter] = useState<OrderStatus | "all">(
    (searchParams.get("status") as OrderStatus) || "all"
  );

  const {
    data: ordersData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["staff-orders", restaurantId, statusFilter],
    queryFn: () =>
      getStaffOrders({
        restaurantId,
        status: statusFilter === "all" ? undefined : statusFilter,
      }),
    refetchInterval: 5000,
  });

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["staff-orders"] });
    await refetch();
  };

  const orders = ordersData?.orders || [];
  const readyOrders = orders.filter((o) => o.status === OrderStatus.READY);
  const servedOrders = orders.filter((o) => o.status === OrderStatus.SERVED);
  const activeOrders = orders.filter(
    (o) => 
      o.status !== OrderStatus.READY && 
      o.status !== OrderStatus.SERVED &&
      o.status !== OrderStatus.COMPLETED && 
      o.status !== OrderStatus.CANCELLED
  );

  // Complete order mutation
  const completeOrderMutation = useMutation({
    mutationFn: completeOrder,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-orders"] });
      queryClient.invalidateQueries({ queryKey: ["staff-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["orders"] });
      toast.success("Order completed successfully");
      handleRefresh();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to complete order");
    },
  });

  const handleOrderClick = (orderId: string) => {
    router.push(`/order/${orderId}`);
  };

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading orders</p>
          <Button onClick={handleRefresh} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Order Management</h1>
          <p className="text-muted-foreground">Manage active orders</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex gap-2 flex-wrap">
        {["all", "PENDING", "CONFIRMED", "PREPARING", "READY", "SERVED"].map((status) => (
          <Button
            key={status}
            variant={statusFilter === status ? "default" : "outline"}
            size="sm"
            onClick={() => {
              setStatusFilter(status as OrderStatus | "all");
              router.push(`/staff/orders?status=${status}`);
            }}
          >
            {status === "all" ? "All Orders" : status}
          </Button>
        ))}
      </div>

      {/* Ready Orders (Priority) */}
      {statusFilter === "all" && readyOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-green-600" />
            Ready to Serve ({readyOrders.length})
          </h2>
          <OrderQueue
            orders={readyOrders}
            onOrderServed={() => {
              handleRefresh();
            }}
          />
        </div>
      )}

      {/* Active Orders */}
      {(statusFilter === "all" || statusFilter !== "READY") && (
        <div>
          <h2 className="text-xl font-semibold mb-4">
            {statusFilter === "all" ? "Active Orders" : `${statusFilter} Orders`} ({activeOrders.length})
          </h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <ActiveOrdersList
              orders={activeOrders.map((order) => ({
                id: order.id,
                orderNumber: order.orderNumber,
                status: order.status,
                totalAmount: order.totalAmount,
                table: order.table,
                itemCount: order.items?.length || 0,
                createdAt: order.createdAt,
              }))}
              onOrderClick={handleOrderClick}
            />
          )}
        </div>
      )}

      {/* Ready Orders Only View */}
      {statusFilter === "READY" && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <Package className="h-5 w-5 text-green-600" />
            Ready Orders ({readyOrders.length})
          </h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <OrderQueue
              orders={readyOrders}
              onOrderServed={() => {
                handleRefresh();
              }}
            />
          )}
        </div>
      )}

      {/* Served Orders - Can be completed */}
      {statusFilter === "all" && servedOrders.length > 0 && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-gray-600" />
            Served Orders ({servedOrders.length})
          </h2>
          <div className="space-y-3">
            {servedOrders.map((order) => (
              <Card key={order.id} className="border-gray-300">
                <CardContent className="p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <span className="font-semibold">Order #{order.orderNumber}</span>
                        <Badge className="bg-gray-500 text-white border-0">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Served
                        </Badge>
                      </div>
                      <div className="text-sm text-muted-foreground">
                        {order.table ? `Table ${order.table.number}` : "No table"} • {order.items?.length || 0} item(s) • ${order.totalAmount.toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        Served at: {formatDateTime(order.updatedAt || order.createdAt)}
                      </div>
                    </div>
                    <Button
                      onClick={() => completeOrderMutation.mutate(order.id)}
                      disabled={completeOrderMutation.isPending}
                      size="sm"
                      variant="default"
                      className="ml-4"
                    >
                      <CheckCircle2 className="h-4 w-4 mr-2" />
                      Complete Order
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}

      {/* Served Orders Only View */}
      {statusFilter === "SERVED" && (
        <div>
          <h2 className="text-xl font-semibold mb-4 flex items-center gap-2">
            <CheckCircle2 className="h-5 w-5 text-gray-600" />
            Served Orders ({servedOrders.length})
          </h2>
          {isLoading ? (
            <div className="flex items-center justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
            </div>
          ) : (
            <div className="space-y-3">
              {servedOrders.map((order) => (
                <Card key={order.id} className="border-gray-300">
                  <CardContent className="p-4">
                    <div className="flex items-center justify-between">
                      <div className="flex-1">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-semibold">Order #{order.orderNumber}</span>
                          <Badge className="bg-gray-500 text-white border-0">
                            <CheckCircle2 className="h-3 w-3 mr-1" />
                            Served
                          </Badge>
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {order.table ? `Table ${order.table.number}` : "No table"} • {order.items?.length || 0} item(s) • ${order.totalAmount.toFixed(2)}
                        </div>
                        <div className="text-xs text-muted-foreground mt-1">
                          Served at: {formatDateTime(order.updatedAt || order.createdAt)}
                        </div>
                      </div>
                      <Button
                        onClick={() => completeOrderMutation.mutate(order.id)}
                        disabled={completeOrderMutation.isPending}
                        size="sm"
                        variant="default"
                        className="ml-4"
                      >
                        <CheckCircle2 className="h-4 w-4 mr-2" />
                        Complete Order
                      </Button>
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Empty State */}
      {!isLoading && orders.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No orders found</p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

