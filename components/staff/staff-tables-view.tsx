"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { getStaffTables, updateTableStatus } from "@/lib/api/staff";
import { TableGrid } from "./table-grid";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Loader2, RefreshCw, Filter } from "lucide-react";
import { toast } from "sonner";
import { useMutation } from "@tanstack/react-query";

interface StaffTablesViewProps {
  restaurantId: string;
}

export function StaffTablesView({ restaurantId }: StaffTablesViewProps) {
  const queryClient = useQueryClient();
  const [statusFilter, setStatusFilter] = useState<string>("all");

  const {
    data: tablesData,
    isLoading,
    error,
    refetch,
  } = useQuery({
    queryKey: ["staff-tables", restaurantId],
    queryFn: () => getStaffTables({ restaurantId }),
    refetchInterval: 5000,
  });

  const statusUpdateMutation = useMutation({
    mutationFn: ({ tableId, status }: { tableId: string; status: string }) =>
      updateTableStatus(tableId, status as "available" | "occupied" | "reserved" | "cleaning"),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["staff-tables"] });
      queryClient.invalidateQueries({ queryKey: ["staff-dashboard"] });
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      toast.success("Table status updated");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update table status");
    },
  });

  const handleRefresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["staff-tables"] });
    await refetch();
  };

  const handleTableStatusChange = (tableId: string, status: string) => {
    statusUpdateMutation.mutate({ tableId, status });
  };

  const tables = tablesData?.tables || [];
  const filteredTables = statusFilter === "all" 
    ? tables 
    : tables.filter((t) => t.status === statusFilter);

  if (error) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading tables</p>
          <Button onClick={handleRefresh} className="mt-4">
            Retry
          </Button>
        </CardContent>
      </Card>
    );
  }

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold">Table Management</h1>
          <p className="text-muted-foreground">View and manage table status</p>
        </div>
        <Button
          variant="outline"
          size="sm"
          onClick={handleRefresh}
          disabled={isLoading}
        >
          <RefreshCw className={`h-4 w-4 mr-2 ${isLoading ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Filters */}
      <div className="flex items-center gap-2">
        <Filter className="h-4 w-4 text-muted-foreground" />
        <div className="flex gap-2">
          {["all", "available", "occupied", "reserved", "cleaning"].map((status) => (
            <Button
              key={status}
              variant={statusFilter === status ? "default" : "outline"}
              size="sm"
              onClick={() => setStatusFilter(status)}
            >
              {status.charAt(0).toUpperCase() + status.slice(1)}
            </Button>
          ))}
        </div>
        <div className="ml-auto text-sm text-muted-foreground">
          {filteredTables.length} table{filteredTables.length !== 1 ? "s" : ""}
        </div>
      </div>

      {/* Tables Grid */}
      <TableGrid
        tables={filteredTables}
        onStatusChange={handleTableStatusChange}
        isLoading={isLoading}
      />
    </div>
  );
}

