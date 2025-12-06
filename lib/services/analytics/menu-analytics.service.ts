/**
 * Menu Analytics Service
 * Handles menu item performance analytics
 */

import { prisma } from "@/lib/prisma";

export class MenuAnalyticsService {
  /**
   * Get menu item performance metrics
   */
  async getMenuPerformance(restaurantId: string, startDate: Date, endDate: Date) {
    const orderItems = await prisma.orderItem.findMany({
      where: {
        order: {
          restaurantId,
          createdAt: {
            gte: startDate,
            lte: endDate,
          },
          status: {
            not: "CANCELLED",
          },
        },
      },
      include: {
        menuItem: true,
        order: true,
      },
    });

    const menuItemStats: Record<
      string,
      {
        name: string;
        category: string;
        totalQuantity: number;
        totalRevenue: number;
        orderCount: number;
        averageQuantity: number;
        popularity: number;
      }
    > = {};

    let totalItemsSold = 0;
    let totalRevenue = 0;

    for (const orderItem of orderItems) {
      const menuItemId = orderItem.menuItemId;
      const menuItem = orderItem.menuItem;

      if (!menuItemStats[menuItemId]) {
        menuItemStats[menuItemId] = {
          name: menuItem.name,
          category: menuItem.category,
          totalQuantity: 0,
          totalRevenue: 0,
          orderCount: 0,
          averageQuantity: 0,
          popularity: 0,
        };
      }

      const itemRevenue = orderItem.price * orderItem.quantity;
      menuItemStats[menuItemId].totalQuantity += orderItem.quantity;
      menuItemStats[menuItemId].totalRevenue += itemRevenue;
      menuItemStats[menuItemId].orderCount += 1;
      totalItemsSold += orderItem.quantity;
      totalRevenue += itemRevenue;
    }

    // Calculate averages and popularity
    const menuItems = Object.entries(menuItemStats).map(([id, stats]) => {
      const avgQuantity = stats.orderCount > 0 ? stats.totalQuantity / stats.orderCount : 0;
      const popularity = totalItemsSold > 0 ? (stats.totalQuantity / totalItemsSold) * 100 : 0;

      return {
        id,
        ...stats,
        averageQuantity: avgQuantity,
        popularity,
      };
    });

    // Sort by popularity
    menuItems.sort((a, b) => b.popularity - a.popularity);

    // Category breakdown
    const categoryStats: Record<string, { revenue: number; quantity: number; items: number }> = {};
    for (const item of menuItems) {
      if (!categoryStats[item.category]) {
        categoryStats[item.category] = { revenue: 0, quantity: 0, items: 0 };
      }
      categoryStats[item.category].revenue += item.totalRevenue;
      categoryStats[item.category].quantity += item.totalQuantity;
      categoryStats[item.category].items += 1;
    }

    return {
      menuItems,
      categoryStats,
      topSellingItems: menuItems.slice(0, 10),
      totalItemsSold,
      totalRevenue,
    };
  }

  /**
   * Get menu item profitability analysis
   */
  async getMenuProfitability(restaurantId: string, startDate: Date, endDate: Date) {
    const menuItems = await prisma.menuItem.findMany({
      where: { restaurantId },
      include: {
        ingredients: {
          include: {
            inventory: true,
          },
        },
        orderItems: {
          where: {
            order: {
              createdAt: {
                gte: startDate,
                lte: endDate,
              },
              status: {
                not: "CANCELLED",
              },
            },
          },
        },
      },
    });

    const profitability: Array<{
      id: string;
      name: string;
      price: number;
      totalRevenue: number;
      totalCost: number;
      profit: number;
      profitMargin: number;
      quantitySold: number;
    }> = [];

    for (const menuItem of menuItems) {
      // Calculate cost from ingredients
      let totalCost = 0;
      for (const ingredient of menuItem.ingredients) {
        // Estimate cost (in a real system, you'd track ingredient costs)
        // For now, we'll use a simple estimation
        const estimatedCostPerUnit = ingredient.inventory.lastOrderPrice || 0;
        totalCost += estimatedCostPerUnit * ingredient.quantity;
      }

      // Calculate revenue and quantity sold
      let totalRevenue = 0;
      let quantitySold = 0;
      for (const orderItem of menuItem.orderItems) {
        totalRevenue += orderItem.price * orderItem.quantity;
        quantitySold += orderItem.quantity;
      }

      const profit = totalRevenue - (totalCost * quantitySold);
      const profitMargin = totalRevenue > 0 ? (profit / totalRevenue) * 100 : 0;

      profitability.push({
        id: menuItem.id,
        name: menuItem.name,
        price: menuItem.price,
        totalRevenue,
        totalCost: totalCost * quantitySold,
        profit,
        profitMargin,
        quantitySold,
      });
    }

    return profitability.sort((a, b) => b.profit - a.profit);
  }
}

export const menuAnalyticsService = new MenuAnalyticsService();

