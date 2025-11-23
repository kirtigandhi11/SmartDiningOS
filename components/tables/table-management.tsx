"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchTables, createTable, updateTable, deleteTable, generateTableQR, fetchTable } from "@/lib/api/tables";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, QrCode, Trash2, Loader2, RefreshCw, X, Edit, Check, XCircle, Clock } from "lucide-react";
import { Table } from "@prisma/client";
import { TableWithRelations } from "@/lib/api/tables";
import { QRDisplay } from "@/components/qr/qr-display";
import { TableForm } from "@/components/tables/table-form";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";

interface TableManagementProps {
  restaurantId: string;
}

export function TableManagement({ restaurantId }: TableManagementProps) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingTable, setEditingTable] = useState<TableWithRelations | null>(null);
  const [selectedDiningArea, setSelectedDiningArea] = useState<string>("all");
  const [qrTableId, setQrTableId] = useState<string | null>(null);
  const [qrData, setQrData] = useState<{
    qrCode: string;
    url: string;
    table: { id: string; number: number; restaurantId: string };
  } | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["tables", restaurantId, selectedDiningArea],
    queryFn: () => fetchTables({ 
      restaurantId, 
      diningArea: selectedDiningArea !== "all" ? selectedDiningArea : undefined 
    }),
  });

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [tableToDelete, setTableToDelete] = useState<string | null>(null);
  
  // Get unique dining areas from tables
  const diningAreas = Array.from(
    new Set(
      (data?.tables || [])
        .map((t) => (t as any).diningArea)
        .filter((area): area is string => !!area)
    )
  ).sort();

  const createMutation = useMutation({
    mutationFn: createTable,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      setShowForm(false);
      toast.success(`Table ${data.table.number} created successfully`);
      // Auto-generate QR code for new table
      handleGenerateQR(data.table.id);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create table");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: { number?: number; capacity?: number; status?: "available" | "occupied" | "reserved"; diningArea?: string } }) =>
      updateTable(id, data),
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      setShowForm(false);
      setEditingTable(null);
      toast.success(`Table ${data.table.number} updated successfully`);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update table");
    },
  });

  const statusUpdateMutation = useMutation({
    mutationFn: ({ id, status }: { id: string; status: "available" | "occupied" | "reserved" }) =>
      updateTable(id, { status }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      toast.success("Table status updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update table status");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteTable,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tables"] });
      toast.success("Table deleted successfully");
      setDeleteDialogOpen(false);
      setTableToDelete(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete table");
    },
  });

  const qrMutation = useMutation({
    mutationFn: generateTableQR,
    onSuccess: (data) => {
      setQrData(data);
      toast.success("QR code generated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to generate QR code");
    },
  });

  const handleGenerateQR = async (tableId: string) => {
    setQrTableId(tableId);
    qrMutation.mutate(tableId);
  };

  const handleDelete = (tableId: string) => {
    setTableToDelete(tableId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (tableToDelete) {
      await deleteMutation.mutateAsync(tableToDelete);
    }
  };

  const handleRegenerateQR = (tableId: string) => {
    setQrTableId(tableId);
    qrMutation.mutate(tableId);
  };

  const handleEdit = async (tableId: string) => {
    try {
      const { table } = await fetchTable(tableId);
      setEditingTable(table);
      setShowForm(true);
    } catch (error) {
      toast.error("Failed to load table details");
    }
  };

  const handleQuickStatusUpdate = (tableId: string, status: "available" | "occupied" | "reserved") => {
    statusUpdateMutation.mutate({ id: tableId, status });
  };

  const tables = data?.tables || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {qrData && qrTableId && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <CardTitle>QR Code - Table {qrData.table.number}</CardTitle>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => handleRegenerateQR(qrTableId)}
                  disabled={qrMutation.isPending}
                >
                  <RefreshCw className={`h-4 w-4 mr-2 ${qrMutation.isPending ? "animate-spin" : ""}`} />
                  Regenerate
                </Button>
                <Button
                  variant="ghost"
                  size="icon"
                  onClick={() => {
                    setQrData(null);
                    setQrTableId(null);
                  }}
                >
                  <X className="h-4 w-4" />
                </Button>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <QRDisplay
              qrCode={qrData.qrCode}
              url={qrData.url}
              tableNumber={qrData.table.number}
            />
          </CardContent>
        </Card>
      )}

      {showForm ? (
        <TableForm
          restaurantId={restaurantId}
          table={editingTable}
          onSubmit={(data) => {
            if (editingTable) {
              updateMutation.mutate({
                id: editingTable.id,
                data: { 
                  capacity: data.capacity, 
                  status: data.status as "available" | "occupied" | "reserved", 
                  diningArea: data.diningArea 
                },
              });
            } else {
              createMutation.mutate(data);
            }
          }}
          onCancel={() => {
            setShowForm(false);
            setEditingTable(null);
          }}
          isLoading={createMutation.isPending || updateMutation.isPending}
        />
      ) : (
        <div className="flex justify-between items-center">
          {/* Dining Area Filter */}
          {diningAreas.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap">
              <span className="text-sm font-medium">Filter:</span>
              <Button
                variant={selectedDiningArea === "all" ? "default" : "outline"}
                size="sm"
                onClick={() => setSelectedDiningArea("all")}
              >
                All Areas
              </Button>
              {diningAreas.map((area) => (
                <Button
                  key={area}
                  variant={selectedDiningArea === area ? "default" : "outline"}
                  size="sm"
                  onClick={() => setSelectedDiningArea(area)}
                >
                  {area}
                </Button>
              ))}
            </div>
          )}
          <Button onClick={() => setShowForm(true)} className="gap-2">
            <Plus className="h-4 w-4" />
            Add Table
          </Button>
        </div>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {tables.map((table) => (
          <Card key={table.id}>
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle>Table {table.number}</CardTitle>
                <Badge
                  variant={
                    table.status === "available"
                      ? "default"
                      : table.status === "occupied"
                      ? "destructive"
                      : "secondary"
                  }
                >
                  {table.status}
                </Badge>
              </div>
              <CardDescription>
                Capacity: {table.capacity} seats
                {(table as any).diningArea && (
                  <> • {(table as any).diningArea}</>
                )}
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="text-sm text-muted-foreground">
                Active Orders: {table._count.orders}
              </div>
              
              {/* Quick Status Actions */}
              <div className="flex gap-1 pb-2 border-b">
                <Button
                  variant={table.status === "available" ? "default" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, "available")}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Available"
                >
                  <Check className="h-3 w-3 mr-1" />
                  Available
                </Button>
                <Button
                  variant={table.status === "occupied" ? "destructive" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, "occupied")}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Occupied"
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Occupied
                </Button>
                <Button
                  variant={table.status === "reserved" ? "secondary" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, "reserved")}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Reserved"
                >
                  <Clock className="h-3 w-3 mr-1" />
                  Reserved
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1"
                  onClick={() => handleGenerateQR(table.id)}
                  disabled={qrMutation.isPending && qrTableId === table.id}
                >
                  {qrMutation.isPending && qrTableId === table.id ? (
                    <Loader2 className="h-4 w-4 animate-spin" />
                  ) : (
                    <>
                      <QrCode className="h-4 w-4 mr-2" />
                      QR Code
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleEdit(table.id)}
                  disabled={updateMutation.isPending}
                  title="Edit table"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  onClick={() => handleDelete(table.id)}
                  disabled={deleteMutation.isPending}
                  title="Delete table"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>

      {tables.length === 0 && (
        <Card>
          <CardContent className="pt-6 text-center text-muted-foreground">
            No tables found. Create your first table to get started.
          </CardContent>
        </Card>
      )}

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Table?</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this table? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setTableToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
              disabled={deleteMutation.isPending}
            >
              {deleteMutation.isPending ? "Deleting..." : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

