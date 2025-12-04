"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { fetchTables, createTable, updateTable, deleteTable, generateTableQR, fetchTable } from "@/lib/api/tables";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Plus, QrCode, Trash2, Loader2, RefreshCw, X, Edit, Check, XCircle, Clock, UtensilsCrossed } from "lucide-react";
import { motion } from "framer-motion";
import { TableStatus } from "@prisma/client";
import { AdminActionBar } from "@/components/admin/admin-action-bar";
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
  restaurantName?: string;
}

export function TableManagement({ restaurantId, restaurantName }: TableManagementProps) {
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
    mutationFn: ({ id, data }: { id: string; data: { number?: number; capacity?: number; status?: TableStatus; diningArea?: string } }) =>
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
    mutationFn: ({ id, status }: { id: string; status: TableStatus }) =>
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

  const handleQuickStatusUpdate = (tableId: string, status: TableStatus) => {
    statusUpdateMutation.mutate({ id: tableId, status });
  };

  const tables = data?.tables || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <div className="relative">
          <Loader2 className="h-8 w-8 animate-spin text-terracotta" />
          <div className="absolute inset-0 h-8 w-8 animate-ping opacity-20">
            <Loader2 className="h-8 w-8 text-terracotta" />
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {qrData && qrTableId && (
        <Card className="glass border-white/20 shadow-modern-lg animate-scale-in">
          <CardHeader className="bg-gradient-to-r from-terracotta/5 to-transparent border-b border-white/10">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
                QR Code - Table {qrData.table.number}
              </CardTitle>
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
                  status: data.status as TableStatus | undefined, 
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
        <>
          <AdminActionBar
            title="Table Management"
            description={restaurantName ? `Manage tables for ${restaurantName}` : undefined}
            primaryAction={{
              label: "Add Table",
              icon: Plus,
              onClick: () => setShowForm(true),
            }}
            secondaryActions={[
              ...(diningAreas.length > 0
                ? diningAreas.map((area) => ({
                    label: area,
                    onClick: () => setSelectedDiningArea(area),
                    variant: selectedDiningArea === area ? ("default" as const) : ("outline" as const),
                  }))
                : []),
            ]}
            showRefresh={true}
            onRefresh={() => {
              queryClient.invalidateQueries({ queryKey: ["tables"] });
            }}
          />
          {/* Dining Area Filter */}
          {diningAreas.length > 0 && (
            <div className="flex items-center gap-2 flex-wrap p-3 rounded-lg glass border border-white/10">
              <span className="text-sm font-semibold text-charcoal/80">Filter by Area:</span>
              <Button
                variant={selectedDiningArea === "all" ? "default" : "outline"}
                size="sm"
                className={selectedDiningArea === "all" ? "shadow-sm" : "border-white/20"}
                onClick={() => setSelectedDiningArea("all")}
              >
                All Areas
              </Button>
              {diningAreas.map((area) => (
                <Button
                  key={area}
                  variant={selectedDiningArea === area ? "default" : "outline"}
                  size="sm"
                  className={selectedDiningArea === area ? "shadow-sm" : "border-white/20"}
                  onClick={() => setSelectedDiningArea(area)}
                >
                  {area}
                </Button>
              ))}
            </div>
          )}
        </>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
        {tables.map((table, index) => (
          <motion.div
            key={table.id}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: index * 0.05 }}
          >
            <Card className="group glass border-white/20 shadow-modern hover:shadow-modern-lg transition-all duration-300 hover:-translate-y-1 cursor-pointer">
              <CardHeader className="bg-gradient-to-r from-terracotta/5 via-transparent to-transparent border-b border-white/10 pb-3">
                <div className="flex items-center justify-between">
                  <CardTitle className="text-lg font-bold bg-gradient-to-r from-charcoal to-charcoal/80 bg-clip-text text-transparent">
                    Table {table.number}
                  </CardTitle>
                  <Badge
                    variant={
                      table.status === TableStatus.AVAILABLE
                        ? "default"
                        : table.status === TableStatus.OCCUPIED
                        ? "destructive"
                        : "secondary"
                    }
                    className="shadow-sm"
                  >
                    {table.status}
                  </Badge>
                </div>
                <CardDescription className="text-xs mt-1.5">
                  <span className="font-medium">Capacity:</span> {table.capacity} seats
                  {(table as any).diningArea && (
                    <> • <span className="text-terracotta/80">{(table as any).diningArea}</span></>
                  )}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3 pt-4">
              <div className="flex items-center justify-between p-2 rounded-lg bg-gradient-to-r from-sand/50 to-transparent">
                <span className="text-xs font-medium text-muted-foreground">Active Orders</span>
                <span className="text-sm font-bold text-terracotta">{table._count.orders}</span>
              </div>
              
              {/* Quick Status Actions */}
              <div className="flex gap-1 pb-2 border-b border-white/10">
                <Button
                  variant={table.status === TableStatus.AVAILABLE ? "default" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, TableStatus.AVAILABLE)}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Available"
                >
                  <Check className="h-3 w-3 mr-1" />
                  Available
                </Button>
                <Button
                  variant={table.status === TableStatus.OCCUPIED ? "destructive" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, TableStatus.OCCUPIED)}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Occupied"
                >
                  <XCircle className="h-3 w-3 mr-1" />
                  Occupied
                </Button>
                <Button
                  variant={table.status === TableStatus.RESERVED ? "secondary" : "outline"}
                  size="sm"
                  className="flex-1 text-xs"
                  onClick={() => handleQuickStatusUpdate(table.id, TableStatus.RESERVED)}
                  disabled={statusUpdateMutation.isPending}
                  title="Mark as Reserved"
                >
                  <Clock className="h-3 w-3 mr-1" />
                  Reserved
                </Button>
              </div>

              {/* Action Buttons */}
              <div className="flex gap-2 pt-1">
                <Button
                  variant="outline"
                  size="sm"
                  className="flex-1 border-white/20 hover:bg-terracotta/10 hover:border-terracotta/30 transition-all group/btn"
                  onClick={() => handleGenerateQR(table.id)}
                  disabled={qrMutation.isPending && qrTableId === table.id}
                >
                  {qrMutation.isPending && qrTableId === table.id ? (
                    <Loader2 className="h-4 w-4 animate-spin text-terracotta" />
                  ) : (
                    <>
                      <QrCode className="h-4 w-4 mr-2 group-hover/btn:scale-110 transition-transform" />
                      <span className="text-xs font-medium">QR Code</span>
                    </>
                  )}
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/20 hover:bg-blue-50 hover:border-blue-200 transition-all"
                  onClick={() => handleEdit(table.id)}
                  disabled={updateMutation.isPending}
                  title="Edit table"
                >
                  <Edit className="h-4 w-4" />
                </Button>
                <Button
                  variant="outline"
                  size="icon"
                  className="border-white/20 hover:bg-red-50 hover:border-red-200 transition-all"
                  onClick={() => handleDelete(table.id)}
                  disabled={deleteMutation.isPending}
                  title="Delete table"
                >
                  <Trash2 className="h-4 w-4" />
                </Button>
              </div>
            </CardContent>
            </Card>
          </motion.div>
        ))}
      </div>

      {tables.length === 0 && (
        <Card className="glass border-white/20 shadow-modern">
          <CardContent className="pt-12 pb-12 text-center">
            <div className="flex flex-col items-center gap-4">
              <div className="w-16 h-16 rounded-full bg-gradient-to-br from-terracotta/20 to-terracotta/10 flex items-center justify-center">
                <UtensilsCrossed className="h-8 w-8 text-terracotta/60" />
              </div>
              <div>
                <p className="text-lg font-semibold text-charcoal mb-1">No tables found</p>
                <p className="text-sm text-muted-foreground">Create your first table to get started</p>
              </div>
              <Button
                onClick={() => setShowForm(true)}
                className="mt-2"
              >
                <Plus className="h-4 w-4 mr-2" />
                Add Table
              </Button>
            </div>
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

