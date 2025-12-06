"use client";

import { TableCard } from "./table-card";
import { Loader2 } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";

interface TableGridProps {
  tables: Array<{
    id: string;
    number: number;
    capacity: number;
    status: string;
    diningArea?: string | null;
    hasActiveOrder?: boolean;
    activeOrder?: any;
  }>;
  onTableClick?: (tableId: string) => void;
  onStatusChange?: (tableId: string, status: string) => void;
  isLoading?: boolean;
  className?: string;
}

export function TableGrid({
  tables,
  onTableClick,
  onStatusChange,
  isLoading = false,
  className,
}: TableGridProps) {
  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (tables.length === 0) {
    return (
      <Card>
        <CardContent className="p-12 text-center">
          <p className="text-muted-foreground">No tables found</p>
        </CardContent>
      </Card>
    );
  }

  // Sort tables by number
  const sortedTables = [...tables].sort((a, b) => a.number - b.number);

  return (
    <div className={className}>
      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-4">
        {sortedTables.map((table) => (
          <TableCard
            key={table.id}
            table={table}
            onStatusChange={onStatusChange}
            onClick={onTableClick}
          />
        ))}
      </div>
    </div>
  );
}

