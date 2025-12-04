"use client";

import { useState, useEffect } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { MenuList } from "./menu-list";
import { MenuForm } from "./menu-form";
import { Button } from "@/components/ui/button";
import { Plus, X, Trash2 } from "lucide-react";
import { AdminActionBar } from "@/components/admin/admin-action-bar";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogClose,
} from "@/components/ui/dialog";
import {
  deleteMenuItem,
  duplicateMenuItem,
  bulkDeleteMenuItems,
} from "@/lib/api/menu";

interface MenuManagementProps {
  restaurantId: string;
  restaurantName?: string;
}

export function MenuManagement({ restaurantId, restaurantName }: MenuManagementProps) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingItemId, setEditingItemId] = useState<string | null>(null);
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);

  const deleteMutation = useMutation({
    mutationFn: deleteMenuItem,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Menu item deleted successfully");
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete menu item");
    },
  });

  const duplicateMutation = useMutation({
    mutationFn: ({ id }: { id: string }) =>
      duplicateMenuItem(id, restaurantId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Menu item duplicated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to duplicate menu item");
    },
  });

  const bulkDeleteMutation = useMutation({
    mutationFn: bulkDeleteMenuItems,
    onSuccess: (data) => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success(`Successfully deleted ${data.count} menu item(s)`);
      setSelectedItems([]);
      setDeleteDialogOpen(false);
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete menu items");
    },
  });

  const handleCreate = () => {
    setEditingItemId(null);
    setShowForm(true);
  };

  const handleEdit = (itemId: string) => {
    setEditingItemId(itemId);
    setShowForm(true);
  };

  const handleDelete = (itemId: string) => {
    setItemToDelete(itemId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (itemToDelete) {
      await deleteMutation.mutateAsync(itemToDelete);
    }
  };

  const handleBulkDelete = () => {
    if (selectedItems.length > 0) {
      setDeleteDialogOpen(true);
    }
  };

  const handleConfirmBulkDelete = async () => {
    if (selectedItems.length > 0) {
      await bulkDeleteMutation.mutateAsync(selectedItems);
    }
  };

  const handleDuplicate = (item: any) => {
    duplicateMutation.mutate({ id: item.id });
  };

  const handleFormSuccess = () => {
    setShowForm(false);
    setEditingItemId(null);
  };

  const handleCancel = () => {
    setShowForm(false);
    setEditingItemId(null);
  };

  const isBulkDelete = !itemToDelete && selectedItems.length > 0;

  return (
    <div className="space-y-6">
      {/* Action Bar */}
      {!showForm && (
        <AdminActionBar
          title="Menu Management"
          description={restaurantName ? `Manage menu items for ${restaurantName}` : undefined}
          primaryAction={{
            label: "Add Menu Item",
            icon: Plus,
            onClick: handleCreate,
          }}
          secondaryActions={[
            ...(selectedItems.length > 0
              ? [
                  {
                    label: "Clear Selection",
                    onClick: () => setSelectedItems([]),
                    variant: "outline" as const,
                  },
                  {
                    label: "Delete Selected",
                    icon: Trash2,
                    onClick: handleBulkDelete,
                    variant: "destructive" as const,
                  },
                ]
              : []),
          ]}
          showRefresh={true}
          onRefresh={() => {
            queryClient.invalidateQueries({ queryKey: ["menu-items"] });
            queryClient.invalidateQueries({ queryKey: ["categories"] });
          }}
        />
      )}

      {/* Bulk Actions Bar */}
      {selectedItems.length > 0 && !showForm && (
        <Card className="bg-primary/5 border-primary/20">
          <CardContent className="pt-6">
            <div className="flex items-center justify-between">
              <span className="text-sm font-medium">
                {selectedItems.length} item(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedItems([])}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="destructive"
                  size="sm"
                  onClick={handleBulkDelete}
                  className="gap-2"
                >
                  <Trash2 className="h-4 w-4" />
                  Delete Selected
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {showForm && (
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>
                  {editingItemId ? "Edit Menu Item" : "Create Menu Item"}
                </CardTitle>
                <CardDescription>
                  {editingItemId
                    ? "Update the menu item details"
                    : "Add a new item to your menu"}
                </CardDescription>
              </div>
              <Button variant="ghost" size="icon" onClick={handleCancel}>
                <X className="h-4 w-4" />
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            <MenuForm
              restaurantId={restaurantId}
              menuItem={editingItemId ? ({ id: editingItemId } as any) : undefined}
              onSuccess={handleFormSuccess}
              onCancel={handleCancel}
            />
          </CardContent>
        </Card>
      )}

      <MenuList
        restaurantId={restaurantId}
        showActions={false}
        showAdminActions={true}
        enableBulkSelection={true}
        selectedItems={selectedItems}
        onSelectionChange={setSelectedItems}
        onEdit={(item) => handleEdit(item.id)}
        onDelete={handleDelete}
        onDuplicate={handleDuplicate}
      />

      {/* Delete Confirmation Dialog */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>
              {isBulkDelete
                ? `Delete ${selectedItems.length} menu item(s)?`
                : "Delete menu item?"}
            </DialogTitle>
            <DialogDescription>
              {isBulkDelete
                ? `Are you sure you want to delete ${selectedItems.length} selected menu item(s)? This action cannot be undone.`
                : "Are you sure you want to delete this menu item? This action cannot be undone."}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setItemToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={isBulkDelete ? handleConfirmBulkDelete : handleConfirmDelete}
              disabled={
                deleteMutation.isPending || bulkDeleteMutation.isPending
              }
            >
              {deleteMutation.isPending || bulkDeleteMutation.isPending
                ? "Deleting..."
                : "Delete"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
