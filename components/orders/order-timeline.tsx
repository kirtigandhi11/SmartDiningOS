"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Clock, CheckCircle2, ChefHat, Package, UtensilsCrossed, XCircle } from "lucide-react";
import { OrderStatus } from "@prisma/client";
import { formatDistanceToNow, format } from "date-fns";
import { motion } from "framer-motion";

interface StatusHistoryItem {
  id: string;
  status: OrderStatus;
  createdAt: Date;
  changedBy?: string | null;
  notes?: string | null;
}

interface OrderTimelineProps {
  currentStatus: OrderStatus;
  statusHistory: StatusHistoryItem[];
  estimatedReadyAt?: Date | null;
  estimatedPrepTime?: number | null;
}

const statusConfig: Record<
  OrderStatus,
  { label: string; icon: React.ReactNode; color: string; description: string }
> = {
  PENDING: {
    label: "Order Placed",
    icon: <Clock className="h-4 w-4" />,
    color: "text-yellow-600",
    description: "Your order has been received",
  },
  CONFIRMED: {
    label: "Confirmed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "text-blue-600",
    description: "Order confirmed by restaurant",
  },
  PREPARING: {
    label: "Preparing",
    icon: <ChefHat className="h-4 w-4" />,
    color: "text-orange-600",
    description: "Kitchen is preparing your order",
  },
  READY: {
    label: "Ready",
    icon: <Package className="h-4 w-4" />,
    color: "text-green-600",
    description: "Your order is ready for pickup",
  },
  SERVED: {
    label: "Served",
    icon: <UtensilsCrossed className="h-4 w-4" />,
    color: "text-green-700",
    description: "Order has been served",
  },
  COMPLETED: {
    label: "Completed",
    icon: <CheckCircle2 className="h-4 w-4" />,
    color: "text-gray-600",
    description: "Order completed",
  },
  CANCELLED: {
    label: "Cancelled",
    icon: <XCircle className="h-4 w-4" />,
    color: "text-red-600",
    description: "Order has been cancelled",
  },
};

export function OrderTimeline({
  currentStatus,
  statusHistory,
  estimatedReadyAt,
  estimatedPrepTime,
}: OrderTimelineProps) {
  // Create timeline from status history
  const timeline = statusHistory
    .map((item) => ({
      ...item,
      config: statusConfig[item.status],
    }))
    .sort((a, b) => new Date(a.createdAt).getTime() - new Date(b.createdAt).getTime());

  // Add current status if not in history
  const hasCurrentStatus = timeline.some((item) => item.status === currentStatus);
  if (!hasCurrentStatus && currentStatus) {
    timeline.push({
      id: "current",
      status: currentStatus,
      createdAt: new Date(),
      changedBy: null,
      notes: null,
      config: statusConfig[currentStatus],
    });
  }

  // Calculate estimated time remaining
  const getEstimatedTime = () => {
    if (estimatedReadyAt) {
      const now = new Date();
      const ready = new Date(estimatedReadyAt);
      const diff = ready.getTime() - now.getTime();
      
      if (diff > 0) {
        const minutes = Math.ceil(diff / 60000);
        return `${minutes} minute${minutes !== 1 ? "s" : ""}`;
      }
      return "Ready now";
    }
    
    if (estimatedPrepTime && currentStatus === "PREPARING") {
      return `~${estimatedPrepTime} minutes`;
    }
    
    return null;
  };

  const estimatedTime = getEstimatedTime();

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle>Order Timeline</CardTitle>
            <CardDescription>Track your order progress in real-time</CardDescription>
          </div>
          {estimatedTime && (
            <Badge variant="outline" className="text-sm">
              <Clock className="h-3 w-3 mr-1" />
              {estimatedTime}
            </Badge>
          )}
        </div>
      </CardHeader>
      <CardContent>
        <div className="space-y-4">
          {timeline.map((item, index) => {
            const isActive = item.status === currentStatus;
            const isPast = index < timeline.length - 1 || (isActive && index === timeline.length - 1);
            const isLast = index === timeline.length - 1;

            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, x: -20 }}
                animate={{ opacity: 1, x: 0 }}
                transition={{ delay: index * 0.1 }}
                className="flex gap-4 relative"
              >
                {/* Timeline line */}
                {!isLast && (
                  <div
                    className={`absolute left-5 top-12 w-0.5 h-full ${
                      isPast ? "bg-primary" : "bg-muted"
                    }`}
                  />
                )}

                {/* Status icon */}
                <div
                  className={`relative z-10 flex-shrink-0 w-10 h-10 rounded-full flex items-center justify-center ${
                    isActive
                      ? "bg-primary text-primary-foreground"
                      : isPast
                      ? "bg-primary/20 text-primary"
                      : "bg-muted text-muted-foreground"
                  }`}
                >
                  {item.config.icon}
                </div>

                {/* Content */}
                <div className="flex-1 pb-6">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-1">
                        <h4
                          className={`font-semibold ${
                            isActive ? "text-foreground" : "text-muted-foreground"
                          }`}
                        >
                          {item.config.label}
                        </h4>
                        {isActive && (
                          <Badge variant="outline" className="text-xs">
                            Current
                          </Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mb-1">
                        {item.config.description}
                      </p>
                      {item.notes && (
                        <p className="text-xs text-muted-foreground italic">
                          Note: {item.notes}
                        </p>
                      )}
                      <p className="text-xs text-muted-foreground mt-1">
                        {format(new Date(item.createdAt), "MMM d, h:mm a")} •{" "}
                        {formatDistanceToNow(new Date(item.createdAt), { addSuffix: true })}
                      </p>
                    </div>
                  </div>
                </div>
              </motion.div>
            );
          })}

          {/* Estimated ready time */}
          {estimatedReadyAt && currentStatus !== "COMPLETED" && currentStatus !== "CANCELLED" && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="mt-4 p-4 bg-primary/5 border border-primary/20 rounded-lg"
            >
              <div className="flex items-center gap-2">
                <Clock className="h-4 w-4 text-primary" />
                <div>
                  <p className="text-sm font-medium">Estimated Ready Time</p>
                  <p className="text-sm text-muted-foreground">
                    {format(new Date(estimatedReadyAt), "MMM d, h:mm a")}
                  </p>
                </div>
              </div>
            </motion.div>
          )}
        </div>
      </CardContent>
    </Card>
  );
}

