/**
 * Revenue Analytics Service
 * Handles revenue calculations and analytics
 */

import { prisma } from "@/lib/prisma";

export class RevenueService {
  /**
   * Get revenue data for a date range
   */
  async getRevenueData(restaurantId: string, startDate: Date, endDate: Date) {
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
      },
      include: {
        payment: true,
      },
    });

    // Group by date
    const revenueByDate: Record<string, { revenue: number; orders: number }> = {};

    let totalRevenue = 0;
    let totalOrders = 0;
    const paymentMethodBreakdown: Record<string, number> = {};

    for (const order of orders) {
      const dateKey = order.createdAt.toISOString().split("T")[0];
      const revenue = order.finalAmount ?? order.totalAmount;

      if (!revenueByDate[dateKey]) {
        revenueByDate[dateKey] = { revenue: 0, orders: 0 };
      }

      revenueByDate[dateKey].revenue += revenue;
      revenueByDate[dateKey].orders += 1;
      totalRevenue += revenue;
      totalOrders += 1;

      // Payment method breakdown
      if (order.payment) {
        const method = order.payment.method || "CASH";
        paymentMethodBreakdown[method] = (paymentMethodBreakdown[method] || 0) + revenue;
      } else {
        paymentMethodBreakdown["CASH"] = (paymentMethodBreakdown["CASH"] || 0) + revenue;
      }
    }

    // Convert to array format
    const dailyRevenue = Object.entries(revenueByDate).map(([date, data]) => ({
      date,
      revenue: data.revenue,
      orders: data.orders,
    }));

    // Calculate average order value
    const averageOrderValue = totalOrders > 0 ? totalRevenue / totalOrders : 0;

    // Calculate growth (compare with previous period)
    const previousStartDate = new Date(startDate);
    const previousEndDate = new Date(endDate);
    const periodLength = endDate.getTime() - startDate.getTime();
    previousStartDate.setTime(previousStartDate.getTime() - periodLength);
    previousEndDate.setTime(previousEndDate.getTime() - periodLength);

    const previousOrders = await prisma.order.findMany({
      where: {
        restaurantId,
        createdAt: {
          gte: previousStartDate,
          lte: previousEndDate,
        },
        status: {
          not: "CANCELLED",
        },
      },
    });

    const previousRevenue = previousOrders.reduce(
      (sum, order) => sum + (order.finalAmount ?? order.totalAmount),
      0
    );

    const revenueGrowth = previousRevenue > 0
      ? ((totalRevenue - previousRevenue) / previousRevenue) * 100
      : 0;

    return {
      totalRevenue,
      totalOrders,
      averageOrderValue,
      revenueGrowth,
      dailyRevenue,
      paymentMethodBreakdown,
    };
  }

  /**
   * Get revenue by time period (hourly, daily, weekly, monthly)
   */
  async getRevenueByPeriod(
    restaurantId: string,
    startDate: Date,
    endDate: Date,
    period: "hour" | "day" | "week" | "month" = "day"
  ) {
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
      },
    });

    const revenueByPeriod: Record<string, number> = {};

    for (const order of orders) {
      let periodKey: string;
      const date = new Date(order.createdAt);

      switch (period) {
        case "hour":
          periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}-${String(date.getDate()).padStart(2, "0")} ${String(date.getHours()).padStart(2, "0")}:00`;
          break;
        case "day":
          periodKey = date.toISOString().split("T")[0];
          break;
        case "week":
          const weekStart = new Date(date);
          weekStart.setDate(date.getDate() - date.getDay());
          periodKey = weekStart.toISOString().split("T")[0];
          break;
        case "month":
          periodKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`;
          break;
        default:
          periodKey = date.toISOString().split("T")[0];
      }

      const revenue = order.finalAmount ?? order.totalAmount;
      revenueByPeriod[periodKey] = (revenueByPeriod[periodKey] || 0) + revenue;
    }

    return Object.entries(revenueByPeriod).map(([period, revenue]) => ({
      period,
      revenue,
    }));
  }
}

export const revenueService = new RevenueService();

