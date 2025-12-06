"use client";

import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { InventoryList } from "./inventory-list";
import { InventoryForm } from "./inventory-form";
import { AdminActionBar } from "@/components/admin/admin-action-bar";
import {
  createInventory,
  updateInventory,
  deleteInventory,
  InventoryItem,
  CreateInventoryRequest,
} from "@/lib/api/inventory";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

interface InventoryManagementProps {
  restaurantId: string;
  restaurantName?: string;
}

export function InventoryManagement({
  restaurantId,
  restaurantName,
}: InventoryManagementProps) {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingItem, setEditingItem] = useState<InventoryItem | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [itemToDelete, setItemToDelete] = useState<string | null>(null);
  const [activeTab, setActiveTab] = useState("all");

  const createMutation = useMutation({
    mutationFn: createInventory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["low-stock-items"] });
      toast.success("Inventory item created successfully");
      setShowForm(false);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to create inventory item");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, ...data }: { id: string } & Partial<CreateInventoryRequest>) =>
      updateInventory({ id, ...data } as any),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["low-stock-items"] });
      toast.success("Inventory item updated successfully");
      setShowForm(false);
      setEditingItem(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to update inventory item");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteInventory,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["inventory"] });
      queryClient.invalidateQueries({ queryKey: ["low-stock-items"] });
      toast.success("Inventory item deleted successfully");
      setDeleteDialogOpen(false);
      setItemToDelete(null);
    },
    onError: (error: any) => {
      toast.error(error.message || "Failed to delete inventory item");
    },
  });

  const handleSubmit = async (data: CreateInventoryRequest) => {
    if (editingItem) {
      await updateMutation.mutateAsync({ id: editingItem.id, ...data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const handleEdit = (item: InventoryItem) => {
    setEditingItem(item);
    setShowForm(true);
  };

  const handleDelete = (id: string) => {
    setItemToDelete(id);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = () => {
    if (itemToDelete) {
      deleteMutation.mutate(itemToDelete);
    }
  };

  const handleNewItem = () => {
    setEditingItem(null);
    setShowForm(true);
  };

  return (
    <div className="space-y-6">
      <AdminActionBar
        title="Inventory Management"
        description={`Manage inventory items for ${restaurantName || "your restaurant"}`}
        primaryAction={{
          label: "Add Item",
          onClick: handleNewItem,
        }}
        showRefresh={true}
        onRefresh={() => {
          queryClient.invalidateQueries({ queryKey: ["inventory"] });
          queryClient.invalidateQueries({ queryKey: ["low-stock-items"] });
        }}
      />

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList>
          <TabsTrigger value="all">All Items</TabsTrigger>
          <TabsTrigger value="low-stock">Low Stock</TabsTrigger>
        </TabsList>

        <TabsContent value="all" className="mt-6">
          <InventoryList
            restaurantId={restaurantId}
            showLowStockOnly={false}
          />
        </TabsContent>

        <TabsContent value="low-stock" className="mt-6">
          <InventoryList
            restaurantId={restaurantId}
            showLowStockOnly={true}
          />
        </TabsContent>
      </Tabs>

      <InventoryForm
        open={showForm}
        onOpenChange={(open) => {
          setShowForm(open);
          if (!open) {
            setEditingItem(null);
          }
        }}
        onSubmit={handleSubmit}
        editingItem={editingItem}
        restaurantId={restaurantId}
      />

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Inventory Item</DialogTitle>
            <DialogDescription>
              Are you sure you want to delete this inventory item? This action cannot be undone.
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => setDeleteDialogOpen(false)}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={confirmDelete}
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

