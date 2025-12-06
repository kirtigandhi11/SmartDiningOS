"use client";

import { Button } from "@/components/ui/button";
import { OrderStatus } from "@prisma/client";
import { cn } from "@/lib/utils";

interface StationFilterProps {
  selectedStatus?: OrderStatus | "all";
  onStatusChange: (status: OrderStatus | "all") => void;
  className?: string;
}

const statusOptions: Array<{ value: OrderStatus | "all"; label: string }> = [
  { value: "all", label: "All Orders" },
  { value: OrderStatus.PENDING, label: "Pending" },
  { value: OrderStatus.CONFIRMED, label: "Confirmed" },
  { value: OrderStatus.PREPARING, label: "Preparing" },
  { value: OrderStatus.READY, label: "Ready" },
];

export function StationFilter({
  selectedStatus = "all",
  onStatusChange,
  className,
}: StationFilterProps) {
  return (
    <div className={cn("flex gap-2 flex-wrap", className)}>
      {statusOptions.map((option) => (
        <Button
          key={option.value}
          variant={selectedStatus === option.value ? "default" : "outline"}
          size="sm"
          onClick={() => onStatusChange(option.value)}
        >
          {option.label}
        </Button>
      ))}
    </div>
  );
}

