/**
 * Inventory Service
 * Handles inventory management operations
 */

import { prisma } from "@/lib/prisma";
import { CreateInventoryInput, UpdateInventoryInput, AdjustInventoryInput } from "@/lib/validations/inventory";

export class InventoryService {
  /**
   * Get all inventory items for a restaurant
   */
  async getInventory(restaurantId: string, includeLowStock = false) {
    const inventory = await prisma.inventory.findMany({
      where: { restaurantId },
      orderBy: { name: "asc" },
      include: {
        ingredientItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        wasteTracking: {
          orderBy: { createdAt: "desc" },
          take: 10,
        },
      },
    });

    if (includeLowStock) {
      return inventory.filter((item) => {
        const alertLevel = item.alertThreshold ?? item.minStock;
        return item.quantity <= alertLevel;
      });
    }

    return inventory;
  }

  /**
   * Get single inventory item
   */
  async getInventoryItem(id: string) {
    return prisma.inventory.findUnique({
      where: { id },
      include: {
        ingredientItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
              },
            },
          },
        },
        wasteTracking: {
          orderBy: { createdAt: "desc" },
        },
      },
    });
  }

  /**
   * Create inventory item
   */
  async createInventory(data: CreateInventoryInput) {
    return prisma.inventory.create({
      data: {
        name: data.name,
        description: data.description,
        quantity: data.quantity,
        unit: data.unit,
        minStock: data.minStock,
        maxStock: data.maxStock,
        restaurantId: data.restaurantId,
        supplierId: data.supplierId,
        supplierName: data.supplierName,
        alertThreshold: data.alertThreshold,
      },
    });
  }

  /**
   * Update inventory item
   */
  async updateInventory(id: string, data: UpdateInventoryInput) {
    return prisma.inventory.update({
      where: { id },
      data: {
        name: data.name,
        description: data.description,
        quantity: data.quantity,
        unit: data.unit,
        minStock: data.minStock,
        maxStock: data.maxStock,
        supplierId: data.supplierId,
        supplierName: data.supplierName,
        alertThreshold: data.alertThreshold,
      },
    });
  }

  /**
   * Delete inventory item
   */
  async deleteInventory(id: string) {
    return prisma.inventory.delete({
      where: { id },
    });
  }

  /**
   * Adjust inventory quantity
   */
  async adjustInventory(id: string, adjustment: AdjustInventoryInput, userId?: string) {
    const inventory = await prisma.inventory.findUnique({
      where: { id },
    });

    if (!inventory) {
      throw new Error("Inventory item not found");
    }

    const newQuantity = inventory.quantity + adjustment.quantity;

    if (newQuantity < 0) {
      throw new Error("Insufficient stock");
    }

    return prisma.inventory.update({
      where: { id },
      data: {
        quantity: newQuantity,
        updatedAt: new Date(),
      },
    });
  }

  /**
   * Deduct inventory for an order
   */
  async deductInventoryForOrder(orderId: string) {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                ingredients: {
                  include: {
                    inventory: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const deductions: Array<{ inventoryId: string; quantity: number }> = [];

    // Calculate required inventory for each order item
    for (const orderItem of order.items) {
      for (const ingredient of orderItem.menuItem.ingredients) {
        const requiredQuantity = ingredient.quantity * orderItem.quantity;
        
        deductions.push({
          inventoryId: ingredient.inventoryId,
          quantity: requiredQuantity,
        });
      }
    }

    // Group by inventory item and sum quantities
    const groupedDeductions = deductions.reduce((acc, deduction) => {
      if (acc[deduction.inventoryId]) {
        acc[deduction.inventoryId] += deduction.quantity;
      } else {
        acc[deduction.inventoryId] = deduction.quantity;
      }
      return acc;
    }, {} as Record<string, number>);

    // Deduct inventory
    const results = await Promise.all(
      Object.entries(groupedDeductions).map(async ([inventoryId, quantity]) => {
        const inventory = await prisma.inventory.findUnique({
          where: { id: inventoryId },
        });

        if (!inventory) {
          throw new Error(`Inventory item ${inventoryId} not found`);
        }

        const newQuantity = inventory.quantity - quantity;

        if (newQuantity < 0) {
          throw new Error(`Insufficient stock for ${inventory.name}`);
        }

        return prisma.inventory.update({
          where: { id: inventoryId },
          data: {
            quantity: newQuantity,
            updatedAt: new Date(),
          },
        });
      })
    );

    return results;
  }

  /**
   * Get low stock items
   */
  async getLowStockItems(restaurantId: string, threshold?: number) {
    const inventoryItems = await prisma.inventory.findMany({
      where: { restaurantId },
    });

    return inventoryItems.filter((item) => {
      const alertLevel = threshold ?? item.alertThreshold ?? item.minStock;
      return item.quantity <= alertLevel;
    });
  }

  /**
   * Check if order can be fulfilled (enough inventory)
   */
  async canFulfillOrder(orderId: string): Promise<{ canFulfill: boolean; missingItems: Array<{ name: string; required: number; available: number }> }> {
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            menuItem: {
              include: {
                ingredients: {
                  include: {
                    inventory: true,
                  },
                },
              },
            },
          },
        },
      },
    });

    if (!order) {
      throw new Error("Order not found");
    }

    const requiredInventory: Record<string, { name: string; required: number; available: number }> = {};

    for (const orderItem of order.items) {
      for (const ingredient of orderItem.menuItem.ingredients) {
        const requiredQuantity = ingredient.quantity * orderItem.quantity;
        
        if (requiredInventory[ingredient.inventoryId]) {
          requiredInventory[ingredient.inventoryId].required += requiredQuantity;
        } else {
          requiredInventory[ingredient.inventoryId] = {
            name: ingredient.inventory.name,
            required: requiredQuantity,
            available: ingredient.inventory.quantity,
          };
        }
      }
    }

    const missingItems = Object.values(requiredInventory).filter(
      (item) => item.required > item.available
    );

    return {
      canFulfill: missingItems.length === 0,
      missingItems,
    };
  }
}

export const inventoryService = new InventoryService();

