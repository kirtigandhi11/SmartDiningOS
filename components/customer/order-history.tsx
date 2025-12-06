"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Loader2, Clock, CheckCircle2, XCircle, RotateCcw } from "lucide-react";
import { format } from "date-fns";
import { motion } from "framer-motion";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { useCartStore } from "@/stores/cart-store";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface OrderHistoryProps {
  restaurantId?: string;
  limit?: number;
}

interface Order {
  id: string;
  orderNumber: string;
  status: string;
  totalAmount: number;
  createdAt: string;
  items: Array<{
    id: string;
    quantity: number;
    menuItem: {
      id: string;
      name: string;
      price: number;
      image: string | null;
      category: string;
    };
  }>;
  restaurant: {
    id: string;
    name: string;
    logo: string | null;
  };
  table?: {
    number: number;
  } | null;
}

async function fetchOrderHistory(restaurantId?: string, limit = 20) {
  const params = new URLSearchParams();
  if (restaurantId) params.set("restaurantId", restaurantId);
  params.set("limit", limit.toString());

  const response = await fetch(`/api/orders/history?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch order history");
  }
  return response.json();
}

export function OrderHistory({ restaurantId, limit = 20 }: OrderHistoryProps) {
  const router = useRouter();
  const { addItem } = useCartStore();

  const { data, isLoading, error } = useQuery({
    queryKey: ["order-history", restaurantId, limit],
    queryFn: () => fetchOrderHistory(restaurantId, limit),
  });

  const handleReorder = (order: Order) => {
    order.items.forEach((orderItem) => {
      // Create a full MenuItem object from the partial data
      const menuItem: any = {
        id: orderItem.menuItem.id,
        name: orderItem.menuItem.name,
        price: orderItem.menuItem.price,
        image: orderItem.menuItem.image,
        category: orderItem.menuItem.category,
        // Add required fields with defaults
        description: null,
        available: true,
        restaurantId: restaurantId || "",
        createdAt: new Date(),
        updatedAt: new Date(),
        dietaryType: "OTHER" as const,
        preparationTime: null,
      };
      addItem(menuItem, orderItem.quantity);
    });
    toast.success("Items added to cart!");
  };

  const getStatusIcon = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "SERVED":
        return <CheckCircle2 className="h-4 w-4 text-green-600" />;
      case "CANCELLED":
        return <XCircle className="h-4 w-4 text-red-600" />;
      default:
        return <Clock className="h-4 w-4 text-amber-600" />;
    }
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "COMPLETED":
      case "SERVED":
        return "bg-green-100 text-green-800";
      case "CANCELLED":
        return "bg-red-100 text-red-800";
      default:
        return "bg-amber-100 text-amber-800";
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Failed to load order history</p>
      </div>
    );
  }

  const orders = data?.orders || [];

  if (orders.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-muted-foreground">No order history found</p>
      </div>
    );
  }

  return (
    <div className="space-y-4">
      {orders.map((order: Order, index: number) => (
        <motion.div
          key={order.id}
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: index * 0.1 }}
        >
          <Card className="border-charcoal/10 hover:shadow-md transition-shadow">
            <CardHeader className="pb-3">
              <div className="flex items-start justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-2">
                    <CardTitle className="text-lg font-bold text-charcoal">
                      {order.orderNumber}
                    </CardTitle>
                    <Badge
                      className={cn(
                        "text-xs font-semibold flex items-center gap-1",
                        getStatusColor(order.status)
                      )}
                    >
                      {getStatusIcon(order.status)}
                      {order.status}
                    </Badge>
                  </div>
                  <div className="flex items-center gap-4 text-sm text-muted-foreground">
                    <span>
                      {format(new Date(order.createdAt), "MMM dd, yyyy")}
                    </span>
                    {order.table && (
                      <span>Table {order.table.number}</span>
                    )}
                    <span className="font-semibold text-charcoal">
                      ₹{order.totalAmount.toFixed(2)}
                    </span>
                  </div>
                </div>
              </div>
            </CardHeader>
            <CardContent className="space-y-3">
              {/* Order Items */}
              <div className="space-y-2">
                {order.items.slice(0, 3).map((item) => (
                  <div
                    key={item.id}
                    className="flex items-center gap-3 p-2 bg-sand/30 rounded-md"
                  >
                    {item.menuItem.image && (
                      <div className="relative h-12 w-12 rounded-md overflow-hidden flex-shrink-0">
                        <Image
                          src={item.menuItem.image}
                          alt={item.menuItem.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                    )}
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-sm text-charcoal truncate">
                        {item.menuItem.name}
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Qty: {item.quantity} × ₹{item.menuItem.price.toFixed(2)}
                      </p>
                    </div>
                  </div>
                ))}
                {order.items.length > 3 && (
                  <p className="text-xs text-muted-foreground text-center">
                    +{order.items.length - 3} more items
                  </p>
                )}
              </div>

              {/* Actions */}
              <div className="flex gap-2 pt-2 border-t border-charcoal/10">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => router.push(`/order/${order.id}`)}
                >
                  View Details
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  className="flex-1 bg-terracotta hover:bg-terracotta/90"
                  onClick={() => handleReorder(order)}
                >
                  <RotateCcw className="h-4 w-4 mr-2" />
                  Reorder
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      ))}
    </div>
  );
}

