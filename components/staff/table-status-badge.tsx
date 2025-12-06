"use client";

import { Badge } from "@/components/ui/badge";
import { CheckCircle2, Clock, Users, Wrench } from "lucide-react";
import { cn } from "@/lib/utils";

interface TableStatusBadgeProps {
  status: string;
  className?: string;
}

const statusConfig: Record<
  string,
  { label: string; icon: React.ReactNode; variant: "default" | "secondary" | "destructive" | "outline" }
> = {
  available: {
    label: "Available",
    icon: <CheckCircle2 className="h-3 w-3" />,
    variant: "default",
  },
  occupied: {
    label: "Occupied",
    icon: <Users className="h-3 w-3" />,
    variant: "secondary",
  },
  reserved: {
    label: "Reserved",
    icon: <Clock className="h-3 w-3" />,
    variant: "outline",
  },
  cleaning: {
    label: "Cleaning",
    icon: <Wrench className="h-3 w-3" />,
    variant: "destructive",
  },
};

export function TableStatusBadge({ status, className }: TableStatusBadgeProps) {
  const config = statusConfig[status] || statusConfig.available;

  return (
    <Badge variant={config.variant} className={cn("flex items-center gap-1", className)}>
      {config.icon}
      {config.label}
    </Badge>
  );
}

