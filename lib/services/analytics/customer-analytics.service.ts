/**
 * Customer Analytics Service
 * Handles customer-related analytics
 */

import { prisma } from "@/lib/prisma";

export class CustomerAnalyticsService {
  /**
   * Get customer insights and analytics
   */
  async getCustomerAnalytics(restaurantId: string, startDate: Date, endDate: Date) {
    const orders = await prisma.order.findMany({
      where: {
        restaurantId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        status: {
          not: "CANCELLED",
        },
        userId: {
          not: null,
        },
      },
      include: {
        user: {
          include: {
            customer: true,
          },
        },
      },
    });

    // Customer order frequency
    const customerOrders: Record<string, { count: number; totalSpent: number; lastOrder: Date }> = {};

    for (const order of orders) {
      if (!order.userId) continue;

      if (!customerOrders[order.userId]) {
        customerOrders[order.userId] = {
          count: 0,
          totalSpent: 0,
          lastOrder: order.createdAt,
        };
      }

      customerOrders[order.userId].count += 1;
      customerOrders[order.userId].totalSpent += order.finalAmount ?? order.totalAmount;
      if (order.createdAt > customerOrders[order.userId].lastOrder) {
        customerOrders[order.userId].lastOrder = order.createdAt;
      }
    }

    // Calculate customer lifetime value (CLV)
    const customerInsights = Object.entries(customerOrders).map(([userId, data]) => {
      const avgOrderValue = data.count > 0 ? data.totalSpent / data.count : 0;
      const clv = data.totalSpent; // Simple CLV calculation

      return {
        userId,
        orderCount: data.count,
        totalSpent: data.totalSpent,
        averageOrderValue: avgOrderValue,
        clv,
        lastOrder: data.lastOrder,
      };
    });

    // Sort by CLV
    customerInsights.sort((a, b) => b.clv - a.clv);

    // Customer segments
    const segments = {
      vip: customerInsights.filter((c) => c.clv >= 5000),
      regular: customerInsights.filter((c) => c.clv >= 1000 && c.clv < 5000),
      occasional: customerInsights.filter((c) => c.clv < 1000),
    };

    // Repeat customer rate
    const totalCustomers = customerInsights.length;
    const repeatCustomers = customerInsights.filter((c) => c.orderCount > 1).length;
    const repeatCustomerRate = totalCustomers > 0 ? (repeatCustomers / totalCustomers) * 100 : 0;

    return {
      totalCustomers,
      repeatCustomers,
      repeatCustomerRate,
      customerInsights,
      topCustomers: customerInsights.slice(0, 10),
      segments,
      averageClv: totalCustomers > 0
        ? customerInsights.reduce((sum, c) => sum + c.clv, 0) / totalCustomers
        : 0,
    };
  }

  /**
   * Get customer order frequency distribution
   */
  async getOrderFrequencyDistribution(restaurantId: string, startDate: Date, endDate: Date) {
    const orders = await prisma.order.findMany({
      where: {
        restaurantId,
        createdAt: {
          gte: startDate,
          lte: endDate,
        },
        userId: {
          not: null,
        },
      },
    });

    const frequencyCount: Record<number, number> = {};

    const customerOrderCount: Record<string, number> = {};
    for (const order of orders) {
      if (!order.userId) continue;
      customerOrderCount[order.userId] = (customerOrderCount[order.userId] || 0) + 1;
    }

    for (const userId in customerOrderCount) {
      const count = customerOrderCount[userId];
      frequencyCount[count] = (frequencyCount[count] || 0) + 1;
    }

    return Object.entries(frequencyCount).map(([frequency, count]) => ({
      frequency: parseInt(frequency),
      customerCount: count,
    }));
  }
}

export const customerAnalyticsService = new CustomerAnalyticsService();

