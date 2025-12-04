"use client";

import { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { toast } from "sonner";
import { Loader2, ChefHat, Clock, MapPin, Zap } from "lucide-react";

interface OrderItem {
  id: string;
  menuItem: {
    id: string;
    name: string;
    preparationTime: number | null;
  };
  quantity: number;
  price: number;
  preparationStatus: string | null;
  stationId: string | null;
  station?: {
    id: string;
    name: string;
    color: string | null;
  };
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  restaurantId?: string;
  items: OrderItem[];
  table?: {
    number: number;
  };
  createdAt: string;
}

interface KitchenStation {
  id: string;
  name: string;
  description: string | null;
  category: string;
  color: string | null;
  capacity: number | null;
  isActive: boolean;
}

interface OrderAreaManagementProps {
  orderId: string;
  restaurantId?: string;
  onUpdate?: () => void;
}

export function OrderAreaManagement({ orderId, restaurantId, onUpdate }: OrderAreaManagementProps) {
  const queryClient = useQueryClient();
  const [selectedItems, setSelectedItems] = useState<Set<string>>(new Set());

  // Fetch order details
  const { data: order, isLoading: orderLoading } = useQuery<Order>({
    queryKey: ["order", orderId],
    queryFn: async () => {
      const res = await fetch(`/api/orders/${orderId}`);
      if (!res.ok) throw new Error("Failed to fetch order");
      const data = await res.json();
      return data.order;
    },
  });

  // Fetch kitchen stations
  const { data: stations, isLoading: stationsLoading } = useQuery<KitchenStation[]>({
    queryKey: ["kitchen-stations", restaurantId],
    queryFn: async () => {
      if (!restaurantId) {
        // Try to get restaurantId from order
        if (order?.restaurantId) {
          const res = await fetch(`/api/kitchen/stations?restaurantId=${order.restaurantId}`);
          if (!res.ok) throw new Error("Failed to fetch stations");
          const data = await res.json();
          return data.stations || [];
        }
        return [];
      }
      const res = await fetch(`/api/kitchen/stations?restaurantId=${restaurantId}`);
      if (!res.ok) throw new Error("Failed to fetch stations");
      const data = await res.json();
      return data.stations || [];
    },
    enabled: !!order || !!restaurantId,
  });

  // Assign order item to station
  const assignMutation = useMutation({
    mutationFn: async ({ orderItemId, stationId }: { orderItemId: string; stationId: string }) => {
      const res = await fetch(`/api/admin/orders/${orderId}/assign-station`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderItemId, stationId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to assign");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Order item assigned to station");
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      onUpdate?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to assign order item");
    },
  });

  // Remove station assignment
  const removeMutation = useMutation({
    mutationFn: async (orderItemId: string) => {
      const res = await fetch(`/api/admin/orders/${orderId}/assign-station?orderItemId=${orderItemId}`, {
        method: "DELETE",
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to remove assignment");
      }
      return res.json();
    },
    onSuccess: () => {
      toast.success("Station assignment removed");
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      onUpdate?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to remove assignment");
    },
  });

  const handleAssign = (orderItemId: string, stationId: string) => {
    assignMutation.mutate({ orderItemId, stationId });
  };

  const handleRemove = (orderItemId: string) => {
    removeMutation.mutate(orderItemId);
  };

  // Auto-assign all items based on categories
  const autoAssignMutation = useMutation({
    mutationFn: async () => {
      const res = await fetch("/api/admin/orders/auto-assign-stations", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ orderId }),
      });
      if (!res.ok) {
        const error = await res.json();
        throw new Error(error.error || "Failed to auto-assign");
      }
      return res.json();
    },
    onSuccess: (data) => {
      toast.success(`Auto-assigned ${data.assigned} items to stations`);
      if (data.unassigned > 0) {
        toast.warning(`${data.unassigned} items could not be auto-assigned`);
      }
      queryClient.invalidateQueries({ queryKey: ["order", orderId] });
      onUpdate?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to auto-assign stations");
    },
  });

  const toggleItemSelection = (itemId: string) => {
    const newSelected = new Set(selectedItems);
    if (newSelected.has(itemId)) {
      newSelected.delete(itemId);
    } else {
      newSelected.add(itemId);
    }
    setSelectedItems(newSelected);
  };

  const getStatusColor = (status: string | null) => {
    switch (status) {
      case "ready":
        return "bg-green-500";
      case "in-progress":
        return "bg-yellow-500";
      case "pending":
      default:
        return "bg-gray-500";
    }
  };

  if (orderLoading || stationsLoading) {
    return (
      <Card>
        <CardContent className="flex items-center justify-center p-6">
          <Loader2 className="h-6 w-6 animate-spin" />
        </CardContent>
      </Card>
    );
  }

  if (!order || !stations) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-muted-foreground">Failed to load order or stations</p>
        </CardContent>
      </Card>
    );
  }

  const activeStations = stations.filter((s) => s.isActive);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <MapPin className="h-5 w-5" />
              Order Area Management
            </CardTitle>
            <CardDescription>
              Assign order items to kitchen stations for preparation
            </CardDescription>
          </div>
          <Button
            onClick={() => autoAssignMutation.mutate()}
            disabled={autoAssignMutation.isPending}
            variant="outline"
          >
            {autoAssignMutation.isPending ? (
              <Loader2 className="h-4 w-4 mr-2 animate-spin" />
            ) : (
              <Zap className="h-4 w-4 mr-2" />
            )}
            Auto-Assign by Category
          </Button>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="space-y-2">
          <div className="text-sm font-medium">Order #{order.orderNumber}</div>
          {order.table && (
            <div className="text-sm text-muted-foreground">Table {order.table.number}</div>
          )}
        </div>

        <div className="space-y-3">
          {order.items.map((item) => (
            <div
              key={item.id}
              className={`border rounded-lg p-4 space-y-3 ${
                selectedItems.has(item.id) ? "border-primary ring-2 ring-primary/20" : ""
              }`}
            >
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="font-medium">{item.menuItem.name}</div>
                  <div className="text-sm text-muted-foreground">
                    Quantity: {item.quantity} × ₹{item.price.toFixed(2)}
                  </div>
                  {item.menuItem.preparationTime && (
                    <div className="flex items-center gap-1 text-xs text-muted-foreground mt-1">
                      <Clock className="h-3 w-3" />
                      {item.menuItem.preparationTime} min prep time
                    </div>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  <Badge
                    className={getStatusColor(item.preparationStatus || "pending")}
                    variant="secondary"
                  >
                    {item.preparationStatus || "pending"}
                  </Badge>
                  {item.station && (
                    <Badge
                      style={{
                        backgroundColor: item.station.color || undefined,
                      }}
                      variant="outline"
                    >
                      {item.station.name}
                    </Badge>
                  )}
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Select
                  value={item.stationId || ""}
                  onValueChange={(stationId) => {
                    if (stationId) {
                      handleAssign(item.id, stationId);
                    } else {
                      handleRemove(item.id);
                    }
                  }}
                  disabled={assignMutation.isPending || removeMutation.isPending}
                >
                  <SelectTrigger className="flex-1">
                    <SelectValue placeholder="Select station" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="">No station</SelectItem>
                    {activeStations.map((station) => (
                      <SelectItem key={station.id} value={station.id}>
                        <div className="flex items-center gap-2">
                          {station.color && (
                            <div
                              className="w-3 h-3 rounded-full"
                              style={{ backgroundColor: station.color }}
                            />
                          )}
                          <span>{station.name}</span>
                          {station.category && station.category !== "GENERAL" && (
                            <Badge variant="outline" className="ml-2 text-xs">
                              {station.category}
                            </Badge>
                          )}
                        </div>
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => toggleItemSelection(item.id)}
                  className={selectedItems.has(item.id) ? "bg-primary/10" : ""}
                >
                  <ChefHat className="h-4 w-4" />
                </Button>
              </div>
            </div>
          ))}
        </div>

        {selectedItems.size > 0 && (
          <div className="pt-4 border-t">
            <div className="text-sm font-medium mb-2">
              Bulk assign {selectedItems.size} item(s) to:
            </div>
            <Select
              onValueChange={(stationId) => {
                selectedItems.forEach((itemId) => {
                  handleAssign(itemId, stationId);
                });
                setSelectedItems(new Set());
              }}
            >
              <SelectTrigger>
                <SelectValue placeholder="Select station for all selected" />
              </SelectTrigger>
              <SelectContent>
                {activeStations.map((station) => (
                  <SelectItem key={station.id} value={station.id}>
                    {station.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

