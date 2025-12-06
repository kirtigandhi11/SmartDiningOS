"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { getKitchenOrders, KitchenOrder } from "@/lib/api/kitchen";
import { OrderStatus } from "@prisma/client";
import { OrderCard } from "./order-card";
import { StationFilter } from "./station-filter";
import { KitchenStatsDisplay } from "./kitchen-stats";
import { getKitchenStats } from "@/lib/api/kitchen";
import { KitchenNotifications } from "./kitchen-notifications";
import { Loader2, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { useQueryClient } from "@tanstack/react-query";

interface KitchenDisplayProps {
  restaurantId: string;
}

export function KitchenDisplay({ restaurantId }: KitchenDisplayProps) {
  const [selectedStatus, setSelectedStatus] = useState<OrderStatus | "all">("all");
  const [showStats, setShowStats] = useState(false);
  const queryClient = useQueryClient();

  // Fetch kitchen orders
  const {
    data: ordersData,
    isLoading: ordersLoading,
    error: ordersError,
    refetch: refetchOrders,
  } = useQuery({
    queryKey: ["kitchen-orders", restaurantId, selectedStatus],
    queryFn: () =>
      getKitchenOrders({
        restaurantId,
        status: selectedStatus === "all" ? undefined : selectedStatus,
      }),
    refetchInterval: 5000, // Refetch every 5 seconds
  });

  // Fetch kitchen stats
  const {
    data: statsData,
    isLoading: statsLoading,
  } = useQuery({
    queryKey: ["kitchen-stats", restaurantId],
    queryFn: () => getKitchenStats({ restaurantId, hours: 24 }),
    refetchInterval: 30000, // Refetch every 30 seconds
  });

  const orders = ordersData?.orders || [];
  const stats = statsData?.stats;

  // Group orders by status
  const ordersByStatus = {
    [OrderStatus.PENDING]: orders.filter((o) => o.status === OrderStatus.PENDING),
    [OrderStatus.CONFIRMED]: orders.filter((o) => o.status === OrderStatus.CONFIRMED),
    [OrderStatus.PREPARING]: orders.filter((o) => o.status === OrderStatus.PREPARING),
    [OrderStatus.READY]: orders.filter((o) => o.status === OrderStatus.READY),
  };

  if (ordersError) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading kitchen orders</p>
          <Button 
            onClick={async () => {
              await queryClient.invalidateQueries({ queryKey: ["kitchen-orders"] });
              await refetchOrders();
            }} 
            className="mt-4"
            disabled={ordersLoading}
          >
            {ordersLoading ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                Retrying...
              </>
            ) : (
              "Retry"
            )}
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
          <h1 className="text-3xl font-bold">Kitchen Display</h1>
          <p className="text-muted-foreground">Manage active orders</p>
        </div>
        <div className="flex items-center gap-4">
          <KitchenNotifications
            restaurantId={restaurantId}
            onNewOrder={() => {
              refetchOrders();
              queryClient.invalidateQueries({ queryKey: ["kitchen-orders"] });
            }}
          />
          <Button
            variant="outline"
            size="sm"
            onClick={() => setShowStats(!showStats)}
          >
            {showStats ? "Hide" : "Show"} Stats
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={async () => {
              // Invalidate and refetch orders
              await queryClient.invalidateQueries({ queryKey: ["kitchen-orders"] });
              await refetchOrders();
              // Also refresh stats
              await queryClient.invalidateQueries({ queryKey: ["kitchen-stats"] });
            }}
            disabled={ordersLoading}
          >
            <RefreshCw className={`h-4 w-4 mr-2 ${ordersLoading ? "animate-spin" : ""}`} />
            Refresh
          </Button>
        </div>
      </div>

      {/* Stats */}
      {showStats && stats && <KitchenStatsDisplay stats={stats} />}

      {/* Filters */}
      <StationFilter
        selectedStatus={selectedStatus}
        onStatusChange={setSelectedStatus}
      />

      {/* Loading State */}
      {ordersLoading && (
        <div className="flex items-center justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      )}

      {/* Orders Display */}
      {!ordersLoading && orders.length === 0 && (
        <Card>
          <CardContent className="p-12 text-center">
            <p className="text-muted-foreground">No active orders</p>
          </CardContent>
        </Card>
      )}

      {!ordersLoading && orders.length > 0 && (
        <div className="space-y-8">
          {/* Pending Orders (Need Confirmation) */}
          {ordersByStatus[OrderStatus.PENDING].length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4 text-yellow-600">
                Pending - Need Confirmation ({ordersByStatus[OrderStatus.PENDING].length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ordersByStatus[OrderStatus.PENDING].map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Confirmed Orders */}
          {ordersByStatus[OrderStatus.CONFIRMED].length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Confirmed ({ordersByStatus[OrderStatus.CONFIRMED].length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ordersByStatus[OrderStatus.CONFIRMED].map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Preparing Orders */}
          {ordersByStatus[OrderStatus.PREPARING].length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Preparing ({ordersByStatus[OrderStatus.PREPARING].length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ordersByStatus[OrderStatus.PREPARING].map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* Ready Orders */}
          {ordersByStatus[OrderStatus.READY].length > 0 && (
            <div>
              <h2 className="text-xl font-semibold mb-4">
                Ready ({ordersByStatus[OrderStatus.READY].length})
              </h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {ordersByStatus[OrderStatus.READY].map((order) => (
                  <OrderCard key={order.id} order={order} />
                ))}
              </div>
            </div>
          )}

          {/* All Orders View (if filter is "all") */}
          {selectedStatus === "all" &&
            ordersByStatus[OrderStatus.PENDING].length === 0 &&
            ordersByStatus[OrderStatus.CONFIRMED].length === 0 &&
            ordersByStatus[OrderStatus.PREPARING].length === 0 &&
            ordersByStatus[OrderStatus.READY].length === 0 && (
              <Card>
                <CardContent className="p-12 text-center">
                  <p className="text-muted-foreground">No active orders</p>
                </CardContent>
              </Card>
            )}
        </div>
      )}
    </div>
  );
}

