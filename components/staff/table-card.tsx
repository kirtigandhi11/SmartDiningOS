"use client";

import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { TableStatusBadge } from "./table-status-badge";
import { Users, Clock, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableCardProps {
  table: {
    id: string;
    number: number;
    capacity: number;
    status: string;
    diningArea?: string | null;
    hasActiveOrder?: boolean;
    activeOrder?: any;
  };
  onStatusChange?: (tableId: string, status: string) => void;
  onClick?: (tableId: string) => void;
  className?: string;
}

export function TableCard({ table, onStatusChange, onClick, className }: TableCardProps) {
  const handleStatusClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    if (!onStatusChange) return;

    // Cycle through statuses
    const statuses = ["available", "occupied", "reserved", "cleaning"];
    const currentIndex = statuses.indexOf(table.status);
    const nextIndex = (currentIndex + 1) % statuses.length;
    onStatusChange(table.id, statuses[nextIndex]);
  };

  return (
    <Card
      className={cn(
        "cursor-pointer transition-all hover:shadow-lg",
        table.hasActiveOrder && "ring-2 ring-orange-500",
        table.status === "occupied" && "bg-blue-50 dark:bg-blue-950",
        table.status === "reserved" && "bg-yellow-50 dark:bg-yellow-950",
        table.status === "cleaning" && "bg-red-50 dark:bg-red-950",
        className
      )}
      onClick={() => onClick?.(table.id)}
    >
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-2xl font-bold">Table {table.number}</CardTitle>
          <TableStatusBadge status={table.status} />
        </div>
        {table.diningArea && (
          <p className="text-sm text-muted-foreground mt-1">{table.diningArea}</p>
        )}
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Users className="h-4 w-4" />
            <span>{table.capacity} seats</span>
          </div>
          {table.hasActiveOrder && (
            <div className="flex items-center gap-1 text-sm text-orange-600">
              <Clock className="h-4 w-4" />
              <span>Active Order</span>
            </div>
          )}
        </div>
        {onStatusChange && (
          <Button
            variant="outline"
            size="sm"
            className="w-full mt-3"
            onClick={handleStatusClick}
          >
            Change Status
          </Button>
        )}
      </CardContent>
    </Card>
  );
}

