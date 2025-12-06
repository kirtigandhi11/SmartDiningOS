"use client";

import { useEffect, useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getOrder, OrderResponse } from "@/lib/api/orders";
import { OrderTracking } from "./order-tracking";
import { OrderTimeline } from "./order-timeline";
import { KitchenProgressView } from "./kitchen-progress-view";
import { OrderMessaging } from "./order-messaging";
import { OrderMapTracking } from "./order-map-tracking";
import { OrderAttachmentUpload } from "./order-attachment-upload";
import { SpecialRequestModifier } from "./special-request-modifier";
import { useSocket } from "@/hooks/use-socket";
import { triggerOrderStatusHaptic, triggerCriticalUpdateHaptic } from "@/lib/haptics/haptic-feedback";
import { toast } from "sonner";
import { OrderStatus } from "@prisma/client";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { MessageCircle, Clock, ChefHat, MapPin, Camera, Edit } from "lucide-react";

interface EnhancedOrderTrackingProps {
  order: OrderResponse;
}

export function EnhancedOrderTracking({ order: initialOrder }: EnhancedOrderTrackingProps) {
  const queryClient = useQueryClient();
  const [order, setOrder] = useState(initialOrder);
  const [statusHistory, setStatusHistory] = useState<any[]>([]);

  // Use Socket.io for real-time updates
  const { socket, isConnected } = useSocket(order.id);

  // Fetch order with polling fallback
  const { data: updatedOrder } = useQuery({
    queryKey: ["order", order.id],
    queryFn: () => getOrder(order.id),
    initialData: initialOrder,
    enabled: !isConnected,
    refetchInterval: (query) => {
      if (socket && socket.connected) {
        return false;
      }
      const data = query.state.data;
      if (data?.status === "COMPLETED" || data?.status === "CANCELLED") {
        return false;
      }
      return 5000;
    },
  });

  // Fetch status history
  useEffect(() => {
    fetchStatusHistory();
  }, [order.id]);

  const fetchStatusHistory = async () => {
    try {
      const response = await fetch(`/api/orders/${order.id}/status-history`);
      if (response.ok) {
        const data = await response.json();
        setStatusHistory(data.history || []);
      }
    } catch (error) {
      console.error("Failed to fetch status history:", error);
    }
  };

  // Listen for real-time status updates
  useEffect(() => {
    if (!socket) return;

    const handleStatusUpdate = (data: {
      orderId: string;
      status: OrderStatus;
      order?: OrderResponse;
      estimatedReadyAt?: Date;
      estimatedPrepTime?: number;
    }) => {
      if (data.orderId === order.id) {
        // Trigger haptic feedback for status changes
        if (data.status !== order.status) {
          triggerOrderStatusHaptic(data.status);
          
          // Critical updates get stronger haptic
          if (["READY", "CANCELLED"].includes(data.status)) {
            triggerCriticalUpdateHaptic();
          }
        }

        if (data.order) {
          setOrder(data.order);
          queryClient.setQueryData(["order", order.id], data.order);
          toast.success(`Order status: ${data.status}`);
        } else if (data.status) {
          queryClient.invalidateQueries({ queryKey: ["order", order.id] });
        }
      }
    };

    const handleCriticalUpdate = (data: any) => {
      if (data.orderId === order.id) {
        triggerCriticalUpdateHaptic();
        toast.success(`🚨 ${data.status}: ${order.orderNumber}`, {
          duration: 5000,
        });
      }
    };

    const handleItemProgress = (data: any) => {
      if (data.orderId === order.id) {
        // Update order items progress
        queryClient.invalidateQueries({ queryKey: ["order", order.id] });
      }
    };

    socket.on("status-updated", handleStatusUpdate);
    socket.on("critical-status-update", handleCriticalUpdate);
    socket.on("item-progress", handleItemProgress);

    return () => {
      socket.off("status-updated", handleStatusUpdate);
      socket.off("critical-status-update", handleCriticalUpdate);
      socket.off("item-progress", handleItemProgress);
    };
  }, [socket, order.id, order.status, queryClient]);

  // Update order when query data changes
  useEffect(() => {
    if (updatedOrder && !isConnected) {
      setOrder(updatedOrder);
    }
  }, [updatedOrder, isConnected]);

  return (
    <div className="min-h-screen bg-background">
      <div className="container mx-auto px-4 py-4 md:py-6 max-w-6xl">
        <div className="space-y-4 md:space-y-6">
          {/* Main Order Tracking */}
          <OrderTracking order={order} />

          {/* Enhanced Features Tabs */}
          <Tabs defaultValue="timeline" className="w-full">
            <TabsList className="grid w-full grid-cols-2 md:grid-cols-4 lg:grid-cols-6">
              <TabsTrigger value="timeline">
                <Clock className="h-4 w-4 mr-2" />
                Timeline
              </TabsTrigger>
              <TabsTrigger value="kitchen">
                <ChefHat className="h-4 w-4 mr-2" />
                Kitchen
              </TabsTrigger>
              <TabsTrigger value="messages">
                <MessageCircle className="h-4 w-4 mr-2" />
                Messages
              </TabsTrigger>
              <TabsTrigger value="location">
                <MapPin className="h-4 w-4 mr-2" />
                Location
              </TabsTrigger>
              <TabsTrigger value="requests">
                <Edit className="h-4 w-4 mr-2" />
                Requests
              </TabsTrigger>
              <TabsTrigger value="photos">
                <Camera className="h-4 w-4 mr-2" />
                Photos
              </TabsTrigger>
            </TabsList>

            <TabsContent value="timeline" className="mt-4">
              <OrderTimeline
                currentStatus={order.status}
                statusHistory={statusHistory}
                estimatedReadyAt={order.estimatedReadyAt}
                estimatedPrepTime={order.estimatedPrepTime}
              />
            </TabsContent>

            <TabsContent value="kitchen" className="mt-4">
              <KitchenProgressView
                orderItems={order.items}
                orderStatus={order.status}
              />
            </TabsContent>

            <TabsContent value="messages" className="mt-4">
              <OrderMessaging
                orderId={order.id}
                socket={socket}
                userId={order.userId || undefined}
                userRole={undefined}
              />
            </TabsContent>

            <TabsContent value="location" className="mt-4">
              <OrderMapTracking
                restaurantAddress={undefined}
                estimatedDeliveryTime={order.estimatedReadyAt || undefined}
                orderStatus={order.status}
              />
            </TabsContent>

            <TabsContent value="requests" className="mt-4">
              <div className="space-y-4">
                {order.items.map((item) => (
                  <SpecialRequestModifier
                    key={item.id}
                    orderId={order.id}
                    orderItem={item}
                    currentStatus={order.status}
                    onUpdate={() => {
                      queryClient.invalidateQueries({ queryKey: ["order", order.id] });
                    }}
                  />
                ))}
              </div>
            </TabsContent>

            <TabsContent value="photos" className="mt-4">
              <OrderAttachmentUpload
                orderId={order.id}
                onUploadComplete={() => {
                  toast.success("Photo uploaded successfully");
                }}
              />
            </TabsContent>
          </Tabs>
        </div>
      </div>
    </div>
  );
}

