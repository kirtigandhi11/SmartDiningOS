"use client";

import { useState, useEffect, useCallback } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { MapPin, Users, Clock, Sparkles, X } from "lucide-react";
import { motion, AnimatePresence } from "framer-motion";
import { TableStatus } from "@prisma/client";
import { toast } from "sonner";

interface Table {
  id: string;
  number: number;
  capacity: number;
  status: TableStatus;
  diningArea?: string | null;
  x?: number | null;
  y?: number | null;
  shape?: string | null;
  width?: number | null;
  height?: number | null;
  assignedTo?: string | null;
  lastCleanedAt?: Date | null;
  turnoverTime?: number | null;
}

interface TableFloorPlanProps {
  restaurantId: string;
  onTableClick?: (table: Table) => void;
  onTableUpdate?: (tableId: string, updates: Partial<Table>) => void;
}

const statusColors: Record<TableStatus, string> = {
  AVAILABLE: "bg-green-500",
  OCCUPIED: "bg-blue-500",
  RESERVED: "bg-yellow-500",
  DIRTY: "bg-red-500",
  CLEANING: "bg-orange-500",
  OUT_OF_SERVICE: "bg-gray-500",
};

const statusLabels: Record<TableStatus, string> = {
  AVAILABLE: "Available",
  OCCUPIED: "Occupied",
  RESERVED: "Reserved",
  DIRTY: "Dirty",
  CLEANING: "Cleaning",
  OUT_OF_SERVICE: "Out of Service",
};

export function TableFloorPlan({
  restaurantId,
  onTableClick,
  onTableUpdate,
}: TableFloorPlanProps) {
  const [tables, setTables] = useState<Table[]>([]);
  const [selectedTable, setSelectedTable] = useState<Table | null>(null);
  const [isDragging, setIsDragging] = useState(false);
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 });
  const [diningAreaFilter, setDiningAreaFilter] = useState<string>("all");
  const [viewMode, setViewMode] = useState<"map" | "list">("map");

  // Fetch tables
  useEffect(() => {
    fetchTables();
  }, [restaurantId, diningAreaFilter]);

  const fetchTables = async () => {
    try {
      const params = new URLSearchParams({ restaurantId });
      if (diningAreaFilter !== "all") {
        params.append("diningArea", diningAreaFilter);
      }
      const response = await fetch(`/api/tables?${params}`);
      if (response.ok) {
        const data = await response.json();
        setTables(data.tables || []);
      }
    } catch (error) {
      console.error("Failed to fetch tables:", error);
    }
  };

  const handleTableClick = (table: Table) => {
    setSelectedTable(table);
    onTableClick?.(table);
  };

  const handleTableDrag = useCallback(
    (tableId: string, newX: number, newY: number) => {
      const table = tables.find((t) => t.id === tableId);
      if (!table) return;

      // Normalize coordinates (0-100)
      const normalizedX = Math.max(0, Math.min(100, newX));
      const normalizedY = Math.max(0, Math.min(100, newY));

      const updatedTable = { ...table, x: normalizedX, y: normalizedY };
      setTables(tables.map((t) => (t.id === tableId ? updatedTable : t)));
      onTableUpdate?.(tableId, { x: normalizedX, y: normalizedY });
    },
    [tables, onTableUpdate]
  );

  const handleStatusChange = async (tableId: string, newStatus: TableStatus) => {
    try {
      const response = await fetch(`/api/tables/${tableId}`, {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        const updated = await response.json();
        setTables(tables.map((t) => (t.id === tableId ? updated.table : t)));
        toast.success(`Table ${updated.table.number} status updated`);
      }
    } catch (error) {
      toast.error("Failed to update table status");
    }
  };

  const handleQuickClean = async (tableId: string) => {
    try {
      const response = await fetch(`/api/tables/${tableId}/clean`, {
        method: "POST",
      });

      if (response.ok) {
        await fetchTables();
        toast.success("Table marked as cleaned");
      }
    } catch (error) {
      toast.error("Failed to clean table");
    }
  };

  const handleAutoAssign = async (partySize: number) => {
    try {
      const response = await fetch(`/api/tables/assign`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ restaurantId, partySize }),
      });

      if (response.ok) {
        const data = await response.json();
        if (data.table) {
          toast.success(`Assigned to Table ${data.table.number}`);
          await fetchTables();
        } else {
          toast.error("No available tables for this party size");
        }
      }
    } catch (error) {
      toast.error("Failed to assign table");
    }
  };

  // Get unique dining areas
  const diningAreas = Array.from(new Set(tables.map((t) => t.diningArea).filter(Boolean)));

  // Filter tables by dining area
  const filteredTables = diningAreaFilter === "all" 
    ? tables 
    : tables.filter((t) => t.diningArea === diningAreaFilter);

  return (
    <div className="space-y-4">
      {/* Controls */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>Table Management</CardTitle>
              <CardDescription>Interactive floor plan and table status</CardDescription>
            </div>
            <div className="flex items-center gap-2">
              <Select value={diningAreaFilter} onValueChange={setDiningAreaFilter}>
                <SelectTrigger className="w-40">
                  <SelectValue placeholder="All Areas" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Areas</SelectItem>
                  {diningAreas.map((area) => (
                    <SelectItem key={area} value={area || ""}>
                      {area}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
              <Button
                variant="outline"
                onClick={() => setViewMode(viewMode === "map" ? "list" : "map")}
              >
                {viewMode === "map" ? "List View" : "Map View"}
              </Button>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          {/* Quick Actions */}
          <div className="flex items-center gap-2 mb-4 flex-wrap">
            <span className="text-sm text-muted-foreground">Quick Assign:</span>
            {[2, 4, 6, 8].map((size) => (
              <Button
                key={size}
                variant="outline"
                size="sm"
                onClick={() => handleAutoAssign(size)}
              >
                <Users className="h-3 w-3 mr-1" />
                {size}
              </Button>
            ))}
          </div>

          {/* Status Legend */}
          <div className="flex items-center gap-4 flex-wrap text-xs">
            {Object.entries(statusLabels).map(([status, label]) => (
              <div key={status} className="flex items-center gap-1">
                <div className={`w-3 h-3 rounded-full ${statusColors[status as TableStatus]}`} />
                <span>{label}</span>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Floor Plan */}
      {viewMode === "map" ? (
        <Card>
          <CardContent className="p-6">
            <div className="relative w-full h-[600px] border-2 border-dashed border-muted rounded-lg overflow-hidden bg-muted/20">
              {filteredTables.map((table) => {
                const x = table.x ?? 10 + (table.number % 10) * 8;
                const y = table.y ?? 10 + Math.floor(table.number / 10) * 15;
                const width = table.width ?? 60;
                const height = table.height ?? 60;

                return (
                  <motion.div
                    key={table.id}
                    className={`absolute cursor-pointer ${statusColors[table.status]}`}
                    style={{
                      left: `${x}%`,
                      top: `${y}%`,
                      width: `${width}px`,
                      height: `${height}px`,
                      borderRadius: table.shape === "circle" ? "50%" : "8px",
                      transform: `rotate(${(table as any).rotation ?? 0}deg)`,
                    }}
                    whileHover={{ scale: 1.1 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleTableClick(table)}
                    drag
                    dragMomentum={false}
                    onDragEnd={(e, info) => {
                      const target = e.currentTarget as HTMLElement;
                      const rect = target.parentElement?.getBoundingClientRect();
                      if (rect) {
                        const newX = ((info.point.x - rect.left) / rect.width) * 100;
                        const newY = ((info.point.y - rect.top) / rect.height) * 100;
                        handleTableDrag(table.id, newX, newY);
                      }
                    }}
                  >
                    <div className="flex flex-col items-center justify-center h-full text-white text-xs font-semibold">
                      <span>{table.number}</span>
                      <span className="text-[10px] opacity-80">
                        <Users className="h-3 w-3 inline" /> {table.capacity}
                      </span>
                    </div>
                  </motion.div>
                );
              })}
            </div>
          </CardContent>
        </Card>
      ) : (
        /* List View */
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredTables.map((table) => (
            <Card
              key={table.id}
              className={`cursor-pointer hover:shadow-md transition-shadow ${
                selectedTable?.id === table.id ? "ring-2 ring-primary" : ""
              }`}
              onClick={() => handleTableClick(table)}
            >
              <CardContent className="p-4">
                <div className="flex items-center justify-between mb-2">
                  <div className="flex items-center gap-2">
                    <div className={`w-4 h-4 rounded-full ${statusColors[table.status]}`} />
                    <span className="font-semibold">Table {table.number}</span>
                  </div>
                  <Badge variant="outline">{statusLabels[table.status]}</Badge>
                </div>
                <div className="space-y-1 text-sm text-muted-foreground">
                  <div className="flex items-center gap-2">
                    <Users className="h-3 w-3" />
                    <span>Capacity: {table.capacity}</span>
                  </div>
                  {table.diningArea && (
                    <div className="flex items-center gap-2">
                      <MapPin className="h-3 w-3" />
                      <span>{table.diningArea}</span>
                    </div>
                  )}
                  {table.turnoverTime && (
                    <div className="flex items-center gap-2">
                      <Clock className="h-3 w-3" />
                      <span>Avg: {table.turnoverTime.toFixed(1)} min</span>
                    </div>
                  )}
                </div>
                {table.status === "DIRTY" && (
                  <Button
                    size="sm"
                    className="w-full mt-2"
                    onClick={(e) => {
                      e.stopPropagation();
                      handleQuickClean(table.id);
                    }}
                  >
                    <Sparkles className="h-3 w-3 mr-1" />
                    Quick Clean
                  </Button>
                )}
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      {/* Table Details Modal */}
      <AnimatePresence>
        {selectedTable && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            className="fixed inset-0 bg-black/50 flex items-center justify-center z-50 p-4"
            onClick={() => setSelectedTable(null)}
          >
            <motion.div
              initial={{ scale: 0.9 }}
              animate={{ scale: 1 }}
              exit={{ scale: 0.9 }}
              className="bg-background rounded-lg p-6 max-w-md w-full"
              onClick={(e) => e.stopPropagation()}
            >
              <div className="flex items-center justify-between mb-4">
                <h3 className="text-lg font-semibold">Table {selectedTable.number}</h3>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => setSelectedTable(null)}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium">Status</label>
                  <Select
                    value={selectedTable.status}
                    onValueChange={(value) =>
                      handleStatusChange(selectedTable.id, value as TableStatus)
                    }
                  >
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      {Object.entries(statusLabels).map(([value, label]) => (
                        <SelectItem key={value} value={value}>
                          {label}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <span className="text-muted-foreground">Capacity:</span>
                    <span className="ml-2 font-medium">{selectedTable.capacity}</span>
                  </div>
                  <div>
                    <span className="text-muted-foreground">Area:</span>
                    <span className="ml-2 font-medium">{selectedTable.diningArea || "N/A"}</span>
                  </div>
                </div>
                {selectedTable.status === "DIRTY" && (
                  <Button
                    className="w-full"
                    onClick={() => {
                      handleQuickClean(selectedTable.id);
                      setSelectedTable(null);
                    }}
                  >
                    <Sparkles className="h-4 w-4 mr-2" />
                    Mark as Cleaned
                  </Button>
                )}
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

