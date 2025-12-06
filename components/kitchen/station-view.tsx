"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { getStationOrders, StationOrder } from "@/lib/api/kitchen";
import { OrderCard } from "./order-card";
import { KitchenTimer } from "./kitchen-timer";
import { Utensils } from "lucide-react";
import { cn } from "@/lib/utils";

interface StationViewProps {
  stationId: string;
}

export function StationView({ stationId }: StationViewProps) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["station-orders", stationId],
    queryFn: () => getStationOrders(stationId),
    refetchInterval: 5000, // Refresh every 5 seconds
  });

  if (isLoading) {
    return (
      <div className="space-y-4">
        <Card className="animate-pulse">
          <CardHeader>
            <div className="h-6 bg-muted rounded w-1/3" />
          </CardHeader>
        </Card>
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {[1, 2, 3].map((i) => (
            <Card key={i} className="animate-pulse">
              <CardHeader>
                <div className="h-6 bg-muted rounded w-3/4" />
              </CardHeader>
            </Card>
          ))}
        </div>
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-center text-muted-foreground">
            Failed to load station orders. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  const station = data?.station;
  const orders = data?.orders || [];

  if (!station) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-center text-muted-foreground">Station not found</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-3">
              <div
                className={cn(
                  "p-3 rounded-lg",
                  !(station as any).color && "bg-muted"
                )}
                {...((station as any).color && {
                  style: {
                    backgroundColor: `${(station as any).color}20`,
                  } as React.CSSProperties,
                })}
              >
                <Utensils className="h-6 w-6" />
              </div>
              <div>
                <CardTitle className="text-2xl">{station.name}</CardTitle>
                {station.description && (
                  <p className="text-sm text-muted-foreground mt-1">
                    {station.description}
                  </p>
                )}
              </div>
            </div>
            <Badge variant={station.isActive ? "default" : "secondary"}>
              {station.isActive ? "Active" : "Inactive"}
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex items-center gap-6 text-sm">
            <div>
              <span className="text-muted-foreground">Active Orders: </span>
              <span className="font-semibold">{orders.length}</span>
            </div>
            {station.capacity && (
              <div>
                <span className="text-muted-foreground">Capacity: </span>
                <span className="font-semibold">
                  {orders.length} / {station.capacity}
                </span>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {orders.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Utensils className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No Active Orders</h3>
            <p className="text-muted-foreground">
              Orders for this station will appear here when they are created.
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {orders.map((order) => (
            <OrderCard key={order.id} order={order} />
          ))}
        </div>
      )}
    </div>
  );
}

