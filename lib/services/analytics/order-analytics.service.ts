/**
 * Order Analytics Service
 * Handles order-related analytics
 */

import { prisma } from "@/lib/prisma";

export class OrderAnalyticsService {
  /**
   * Get order trends and statistics
   */
  async getOrderAnalytics(restaurantId: string, startDate: Date, endDate: Date) {
    const orders = await prisma.order.findMany({
      where: {
        restaurantId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
      },
      include: {
        items: true,
      },
    });

    // Order volume trends
    const orderVolumeByDate: Record<string, number> = {};
    const orderStatusCount: Record<string, number> = {};
    const orderValueDistribution: { range: string; count: number }[] = [
      { range: "0-500", count: 0 },
      { range: "500-1000", count: 0 },
      { range: "1000-2000", count: 0 },
      { range: "2000+", count: 0 },
    ];

    let totalOrders = 0;
    let totalRevenue = 0;
    let cancelledOrders = 0;
    let completedOrders = 0;

    for (const order of orders) {
      const dateKey = order.createdAt.toISOString().split("T")[0];
      orderVolumeByDate[dateKey] = (orderVolumeByDate[dateKey] || 0) + 1;
      
      orderStatusCount[order.status] = (orderStatusCount[order.status] || 0) + 1;
      
      const orderValue = order.finalAmount ?? order.totalAmount;
      totalRevenue += orderValue;
      totalOrders += 1;

      if (order.status === "CANCELLED") {
        cancelledOrders += 1;
      } else if (order.status === "COMPLETED") {
        completedOrders += 1;
      }

      // Order value distribution
      if (orderValue < 500) {
        orderValueDistribution[0].count += 1;
      } else if (orderValue < 1000) {
        orderValueDistribution[1].count += 1;
      } else if (orderValue < 2000) {
        orderValueDistribution[2].count += 1;
      } else {
        orderValueDistribution[3].count += 1;
      }
    }

    const dailyOrderVolume = Object.entries(orderVolumeByDate).map(([date, count]) => ({
      date,
      count,
    }));

    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;
    const cancellationRate = totalOrders > 0 ? (cancelledOrders / totalOrders) * 100 : 0;
    const completionRate = totalOrders > 0 ? (completedOrders / totalOrders) * 100 : 0;

    // Peak hours analysis
    const hourlyOrderCount: Record<number, number> = {};
    for (const order of orders) {
      const hour = new Date(order.createdAt).getHours();
      hourlyOrderCount[hour] = (hourlyOrderCount[hour] || 0) + 1;
    }

    const peakHours = Object.entries(hourlyOrderCount)
      .map(([hour, count]) => ({ hour: parseInt(hour), count }))
      .sort((a, b) => b.count - a.count)
      .slice(0, 3);

    return {
      totalOrders,
      totalRevenue,
      averageOrderValue,
      cancellationRate,
      completionRate,
      dailyOrderVolume,
      orderStatusCount,
      orderValueDistribution,
      peakHours,
    };
  }

  /**
   * Get table turnover analysis
   */
  async getTableTurnover(restaurantId: string, startDate: Date, endDate: Date) {
    const orders = await prisma.order.findMany({
      where: {
        restaurantId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: "COMPLETED",
        tableId: {
          not: null,
        },
      },
      include: {
        table: true,
      },
    });

    const tableTurnover: Record<string, { count: number; totalRevenue: number; avgOrderValue: number }> = {};

    for (const order of orders) {
      if (!order.tableId) continue;

      const tableNumber = order.table?.number?.toString() || order.tableId;
      if (!tableTurnover[tableNumber]) {
        tableTurnover[tableNumber] = { count: 0, totalRevenue: 0, avgOrderValue: 0 };
      }

      tableTurnover[tableNumber].count += 1;
      tableTurnover[tableNumber].totalRevenue += order.finalAmount ?? order.totalAmount;
    }

    // Calculate average order value per table
    for (const tableNumber in tableTurnover) {
      const data = tableTurnover[tableNumber];
      data.avgOrderValue = data.count > 0 ? data.totalRevenue / data.count : 0;
    }

    return Object.entries(tableTurnover).map(([tableNumber, data]) => ({
      tableNumber,
      ...data,
    }));
  }
}

export const orderAnalyticsService = new OrderAnalyticsService();

