"use client";

import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Badge } from "@/components/ui/badge";
import { ChefHat, Clock, CheckCircle2 } from "lucide-react";
import { motion } from "framer-motion";

interface OrderItem {
  id: string;
  menuItem: {
    id: string;
    name: string;
  };
  quantity: number;
  specialInstructions?: string | null;
  preparationStatus?: string | null;
}

interface KitchenProgressViewProps {
  orderItems: OrderItem[];
  orderStatus: string;
}

const preparationStatuses = {
  pending: { label: "Pending", color: "bg-yellow-500", progress: 0 },
  "in-progress": { label: "In Progress", color: "bg-orange-500", progress: 50 },
  ready: { label: "Ready", color: "bg-green-500", progress: 100 },
};

export function KitchenProgressView({
  orderItems,
  orderStatus,
}: KitchenProgressViewProps) {
  const getItemProgress = (item: OrderItem) => {
    const status = (item.preparationStatus || "pending").toLowerCase();
    return preparationStatuses[status as keyof typeof preparationStatuses] || preparationStatuses.pending;
  };

  const overallProgress =
    orderItems.reduce((sum, item) => sum + getItemProgress(item).progress, 0) /
    (orderItems.length || 1);

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div>
            <CardTitle className="flex items-center gap-2">
              <ChefHat className="h-5 w-5" />
              Kitchen Progress
            </CardTitle>
            <CardDescription>Real-time preparation status</CardDescription>
          </div>
          <Badge variant="outline" className="text-sm">
            {Math.round(overallProgress)}% Complete
          </Badge>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* Overall Progress */}
        <div className="space-y-2">
          <div className="flex items-center justify-between text-sm">
            <span className="text-muted-foreground">Overall Progress</span>
            <span className="font-medium">{Math.round(overallProgress)}%</span>
          </div>
          <Progress value={overallProgress} className="h-3" />
        </div>

        {/* Individual Items */}
        <div className="space-y-3">
          {orderItems.map((item, index) => {
            const progress = getItemProgress(item);
            
            return (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.05 }}
                className="space-y-2 p-3 border rounded-lg"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h4 className="font-medium text-sm">{item.menuItem.name}</h4>
                      <Badge variant="outline" className="text-xs">
                        x{item.quantity}
                      </Badge>
                    </div>
                    {item.specialInstructions && (
                      <p className="text-xs text-muted-foreground line-clamp-1">
                        {item.specialInstructions}
                      </p>
                    )}
                  </div>
                  <Badge
                    variant="outline"
                    className={`${progress.color} text-white border-0 text-xs`}
                  >
                    {progress.label}
                  </Badge>
                </div>
                <Progress value={progress.progress} className="h-2" />
              </motion.div>
            );
          })}
        </div>

        {/* Status Legend */}
        <div className="pt-4 border-t">
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-yellow-500" />
              <span>Pending</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-orange-500" />
              <span>In Progress</span>
            </div>
            <div className="flex items-center gap-1">
              <div className="w-3 h-3 rounded-full bg-green-500" />
              <span>Ready</span>
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

