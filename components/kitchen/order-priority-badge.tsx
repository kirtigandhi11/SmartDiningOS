"use client";

import { Badge } from "@/components/ui/badge";
import { AlertTriangle, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface OrderPriorityBadgeProps {
  elapsedMinutes: number;
  estimatedMinutes: number;
  className?: string;
}

export function OrderPriorityBadge({
  elapsedMinutes,
  estimatedMinutes,
  className,
}: OrderPriorityBadgeProps) {
  const isOverdue = elapsedMinutes > estimatedMinutes;
  const isUrgent = elapsedMinutes > estimatedMinutes * 0.8; // 80% of estimated time
  const isNormal = !isUrgent && !isOverdue;

  if (isOverdue) {
    return (
      <Badge
        variant="destructive"
        className={cn("flex items-center gap-1", className)}
      >
        <AlertTriangle className="h-3 w-3" />
        Overdue
      </Badge>
    );
  }

  if (isUrgent) {
    return (
      <Badge
        className={cn(
          "flex items-center gap-1 bg-orange-500 hover:bg-orange-600",
          className
        )}
      >
        <Clock className="h-3 w-3" />
        Urgent
      </Badge>
    );
  }

  return (
    <Badge
      variant="secondary"
      className={cn("flex items-center gap-1", className)}
    >
      <CheckCircle2 className="h-3 w-3" />
      Normal
    </Badge>
  );
}

