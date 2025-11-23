"use client";

import { useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Loader2 } from "lucide-react";
import { Table } from "@prisma/client";
import { TableWithRelations } from "@/lib/api/tables";

const tableSchema = z.object({
  number: z.coerce
    .number("Table number must be a valid number")
    .positive("Table number must be positive")
    .int("Table number must be an integer"),
  capacity: z.coerce
    .number("Capacity must be a valid number")
    .positive("Capacity must be positive")
    .int("Capacity must be an integer")
    .default(4),
  status: z.enum(["available", "occupied", "reserved"]).default("available"),
  diningArea: z.string().optional(),
});

type TableFormData = z.infer<typeof tableSchema>;

interface TableFormProps {
  restaurantId: string;
  table?: TableWithRelations | Table | null;
  onSubmit: (data: { number: number; restaurantId: string; capacity?: number; status?: string; diningArea?: string }) => void;
  onCancel: () => void;
  isLoading?: boolean;
}

export function TableForm({
  restaurantId,
  table,
  onSubmit,
  onCancel,
  isLoading = false,
}: TableFormProps) {
  const isEditing = !!table;
  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
  } = useForm<TableFormData>({
    resolver: zodResolver(tableSchema),
    defaultValues: {
      number: table?.number || undefined,
      capacity: table?.capacity || 4,
      status: (table?.status as "available" | "occupied" | "reserved") || "available",
      diningArea: ((table as any)?.diningArea as string | undefined) || "",
    },
  });

  useEffect(() => {
    if (table) {
      setValue("number", table.number);
      setValue("capacity", table.capacity);
      setValue("status", table.status as "available" | "occupied" | "reserved");
      setValue("diningArea", (table as any).diningArea || "");
    }
  }, [table, setValue]);

  const onSubmitForm = (data: TableFormData) => {
    onSubmit({
      ...data,
      restaurantId,
    });
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? `Edit Table ${table.number}` : "Create Table"}</CardTitle>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmitForm)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="number">Table Number *</Label>
            <Input
              id="number"
              type="number"
              {...register("number")}
              placeholder="e.g., 1, 2, 3"
              disabled={isEditing}
            />
            {errors.number && (
              <p className="text-sm text-destructive">{errors.number.message}</p>
            )}
            {isEditing && (
              <p className="text-xs text-muted-foreground">
                Table number cannot be changed
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity *</Label>
              <Input
                id="capacity"
                type="number"
                {...register("capacity")}
                placeholder="e.g., 4"
              />
              {errors.capacity && (
                <p className="text-sm text-destructive">{errors.capacity.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="status">Status *</Label>
              <select
                id="status"
                {...register("status")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="available">Available</option>
                <option value="occupied">Occupied</option>
                <option value="reserved">Reserved</option>
              </select>
              {errors.status && (
                <p className="text-sm text-destructive">{errors.status.message}</p>
              )}
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="diningArea">Dining Area</Label>
            <select
              id="diningArea"
              {...register("diningArea")}
              className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
            >
              <option value="">Select Dining Area</option>
              <option value="Indoor">Indoor</option>
              <option value="Outdoor">Outdoor</option>
              <option value="Patio">Patio</option>
              <option value="Bar">Bar</option>
              <option value="VIP">VIP</option>
              <option value="Private Room">Private Room</option>
              <option value="Window">Window</option>
            </select>
            {errors.diningArea && (
              <p className="text-sm text-destructive">{errors.diningArea.message}</p>
            )}
            <p className="text-xs text-muted-foreground">
              Optional: Select the dining area for this table
            </p>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Update" : "Create"}
            </Button>
            <Button type="button" variant="outline" onClick={onCancel}>
              Cancel
            </Button>
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

