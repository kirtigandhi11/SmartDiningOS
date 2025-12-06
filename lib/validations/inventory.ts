import { z } from "zod";

export const createInventorySchema = z.object({
  name: z.string().min(1, "Name is required"),
  description: z.string().optional(),
  quantity: z.number().min(0, "Quantity must be non-negative"),
  unit: z.string().min(1, "Unit is required"),
  minStock: z.number().min(0).default(0),
  maxStock: z.number().min(0).optional(),
  restaurantId: z.string().min(1, "Restaurant ID is required"),
  supplierId: z.string().optional(),
  supplierName: z.string().optional(),
  alertThreshold: z.number().min(0).optional(),
});

export const updateInventorySchema = createInventorySchema.partial().extend({
  id: z.string().min(1),
});

export const adjustInventorySchema = z.object({
  quantity: z.number(),
  reason: z.string().min(1, "Reason is required"),
  notes: z.string().optional(),
});

export const transferInventorySchema = z.object({
  fromLocation: z.string().optional(), // For future multi-location support
  toLocation: z.string().optional(),
  quantity: z.number().min(0.01, "Quantity must be positive"),
  notes: z.string().optional(),
});

export const wasteRecordSchema = z.object({
  inventoryId: z.string().min(1),
  quantity: z.number().min(0.01, "Quantity must be positive"),
  unit: z.string().min(1),
  reason: z.enum(["SPOILAGE", "SPILLAGE", "OVER_PREPARATION", "EXPIRED", "DAMAGED", "OTHER"]),
  reasonDetails: z.string().optional(),
  cost: z.number().min(0).optional(),
});

export type CreateInventoryInput = z.infer<typeof createInventorySchema>;
export type UpdateInventoryInput = z.infer<typeof updateInventorySchema>;
export type AdjustInventoryInput = z.infer<typeof adjustInventorySchema>;
export type TransferInventoryInput = z.infer<typeof transferInventorySchema>;
export type WasteRecordInput = z.infer<typeof wasteRecordSchema>;

