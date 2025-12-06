"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Clock, CheckCircle2, ChefHat, Package, ArrowRight } from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { formatDateTime } from "@/lib/utils/date";

interface ActiveOrdersListProps {
  orders: Array<{
    id: string;
    orderNumber: string;
    status: OrderStatus;
    totalAmount: number;
    table?: {
      id: string;
      number: number;
    } | null;
    itemCount: number;
    createdAt: Date;
  }>;
  onOrderClick?: (orderId: string) => void;
  className?: string;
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
    color: "bg-gray-500",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "bg-gray-600",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <Clock className="h-4 w-4" />,
    color: "bg-red-500",
  },
};

export function ActiveOrdersList({ orders, onOrderClick, className }: ActiveOrdersListProps) {
  if (orders.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">No active orders</p>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className={className}>
      <div className="space-y-3">
        {orders.map((order) => {
          const statusInfo = statusConfig[order.status];
          return (
            <Card
              key={order.id}
              className="cursor-pointer hover:shadow-md transition-shadow"
              onClick={() => onOrderClick?.(order.id)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between">
                  <div className="flex-1">
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold">Order #{order.orderNumber}</span>
                      <Badge className={`${statusInfo.color} text-white border-0`}>
                        <span className="flex items-center gap-1">
                          {statusInfo.icon}
                          {statusInfo.label}
                        </span>
                      </Badge>
                    </div>
                    <div className="text-sm text-muted-foreground">
                      {order.table ? `Table ${order.table.number}` : "No table"} • {order.itemCount} item(s) • ${order.totalAmount.toFixed(2)}
                    </div>
                    <div className="text-xs text-muted-foreground mt-1">
                      {formatDateTime(order.createdAt)}
                    </div>
                  </div>
                  {onOrderClick && (
                    <Button variant="ghost" size="sm">
                      <ArrowRight className="h-4 w-4" />
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>
    </div>
  );
}

