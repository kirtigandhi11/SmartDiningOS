"use client";

import { useEffect, useState } from "react";
import { Clock } from "lucide-react";
import { cn } from "@/lib/utils";

interface KitchenTimerProps {
  startTime: Date;
  estimatedMinutes?: number;
  className?: string;
}

export function KitchenTimer({ startTime, estimatedMinutes = 15, className }: KitchenTimerProps) {
  const [elapsedMinutes, setElapsedMinutes] = useState(0);

  useEffect(() => {
    const updateTimer = () => {
      const now = new Date();
      const elapsed = Math.floor((now.getTime() - startTime.getTime()) / (1000 * 60));
      setElapsedMinutes(elapsed);
    };

    updateTimer();
    const interval = setInterval(updateTimer, 1000); // Update every second

    return () => clearInterval(interval);
  }, [startTime]);

  const isOverdue = elapsedMinutes > estimatedMinutes;
  const remainingMinutes = Math.max(0, estimatedMinutes - elapsedMinutes);

  return (
    <div className={cn("flex items-center gap-2", className)}>
      <Clock className={cn("h-4 w-4", isOverdue ? "text-red-500" : "text-muted-foreground")} />
      <div className="flex flex-col">
        <span className={cn("text-sm font-medium", isOverdue ? "text-red-500" : "text-foreground")}>
          {elapsedMinutes}m elapsed
        </span>
        {remainingMinutes > 0 && (
          <span className="text-xs text-muted-foreground">
            ~{remainingMinutes}m remaining
          </span>
        )}
        {isOverdue && (
          <span className="text-xs font-semibold text-red-500">
            Overdue!
          </span>
        )}
      </div>
    </div>
  );
}

