"use client";

import { useState } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { InventoryItem, CreateInventoryRequest } from "@/lib/api/inventory";

const inventorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  quantity: z.number().min(0, "Quantity must be non-negative"),
  unit: z.string().min(1, "Unit is required"),
  minStock: z.number().min(0).default(0),
  maxStock: z.number().min(0).optional(),
  supplierName: z.string().optional(),
  alertThreshold: z.number().min(0).optional(),
});

type InventoryFormData = z.infer<typeof inventorySchema>;

interface InventoryFormProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSubmit: (data: CreateInventoryRequest) => Promise<void>;
  editingItem?: InventoryItem | null;
  restaurantId: string;
}

export function InventoryForm({
  open,
  onOpenChange,
  onSubmit,
  editingItem,
  restaurantId,
}: InventoryFormProps) {
  const [isSubmitting, setIsSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    formState: { errors },
    reset,
  } = useForm<InventoryFormData>({
    resolver: zodResolver(inventorySchema),
    defaultValues: editingItem
      ? {
          name: editingItem.name,
          description: editingItem.description || "",
          quantity: editingItem.quantity,
          unit: editingItem.unit,
          minStock: editingItem.minStock,
          maxStock: editingItem.maxStock || undefined,
          supplierName: editingItem.supplierName || "",
          alertThreshold: editingItem.alertThreshold || undefined,
        }
      : {
          quantity: 0,
          minStock: 0,
        },
  });

  const handleFormSubmit = async (data: InventoryFormData) => {
    setIsSubmitting(true);
    try {
      await onSubmit({
        ...data,
        restaurantId,
      });
      reset();
      onOpenChange(false);
    } catch (error) {
      console.error("Error submitting form:", error);
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {editingItem ? "Edit Inventory Item" : "Add Inventory Item"}
          </DialogTitle>
          <DialogDescription>
            {editingItem
              ? "Update the inventory item details."
              : "Add a new item to your inventory."}
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="name">Name *</Label>
              <Input
                id="name"
                {...register("name")}
                placeholder="e.g., Tomatoes"
              />
              {errors.name && (
                <p className="text-sm text-destructive">{errors.name.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="unit">Unit *</Label>
              <Input
                id="unit"
                {...register("unit")}
                placeholder="e.g., kg, pieces, liters"
              />
              {errors.unit && (
                <p className="text-sm text-destructive">{errors.unit.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              {...register("description")}
              placeholder="Optional description"
              rows={3}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="quantity">Current Quantity *</Label>
              <Input
                id="quantity"
                type="number"
                step="0.01"
                {...register("quantity", { valueAsNumber: true })}
              />
              {errors.quantity && (
                <p className="text-sm text-destructive">{errors.quantity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="minStock">Minimum Stock</Label>
              <Input
                id="minStock"
                type="number"
                step="0.01"
                {...register("minStock", { valueAsNumber: true })}
              />
              {errors.minStock && (
                <p className="text-sm text-destructive">{errors.minStock.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="maxStock">Maximum Stock</Label>
              <Input
                id="maxStock"
                type="number"
                step="0.01"
                {...register("maxStock", { valueAsNumber: true, setValueAs: (v) => v === "" ? undefined : Number(v) })}
              />
              {errors.maxStock && (
                <p className="text-sm text-destructive">{errors.maxStock.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="alertThreshold">Alert Threshold</Label>
              <Input
                id="alertThreshold"
                type="number"
                step="0.01"
                {...register("alertThreshold", { valueAsNumber: true, setValueAs: (v) => v === "" ? undefined : Number(v) })}
                placeholder="Custom alert level"
              />
              {errors.alertThreshold && (
                <p className="text-sm text-destructive">{errors.alertThreshold.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="supplierName">Supplier Name</Label>
            <Input
              id="supplierName"
              {...register("supplierName")}
              placeholder="Optional supplier information"
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting ? "Saving..." : editingItem ? "Update" : "Create"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

