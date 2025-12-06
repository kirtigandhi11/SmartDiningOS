import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { revenueService } from "@/lib/services/analytics/revenue.service";
import { orderAnalyticsService } from "@/lib/services/analytics/order-analytics.service";
import { menuAnalyticsService } from "@/lib/services/analytics/menu-analytics.service";
import { customerAnalyticsService } from "@/lib/services/analytics/customer-analytics.service";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/analytics/dashboard
 * Get dashboard overview analytics
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const days = parseInt(req.nextUrl.searchParams.get("days") || "30");

    // Get user's restaurant
    let userRestaurantId = restaurantId;
    if (!userRestaurantId) {
      if (user.role === "ADMIN") {
        // Admin can access first restaurant (for now)
        const firstRestaurant = await prisma.restaurant.findFirst();
        userRestaurantId = firstRestaurant?.id || null;
      } else if (user.role === "STAFF") {
        const staff = await prisma.staff.findUnique({
          where: { userId: user.id },
        });
        userRestaurantId = staff?.restaurantId || null;
      }
    }

    if (!userRestaurantId) {
      return NextResponse.json(
        { error: "Restaurant ID is required" },
        { status: 400 }
      );
    }

    // Calculate date range
    const endDate = new Date();
    const startDate = new Date();
    startDate.setDate(startDate.getDate() - days);

    // Get all analytics in parallel
    const [revenue, orders, menu, customers] = await Promise.all([
      revenueService.getRevenueData(userRestaurantId, startDate, endDate),
      orderAnalyticsService.getOrderAnalytics(userRestaurantId, startDate, endDate),
      menuAnalyticsService.getMenuPerformance(userRestaurantId, startDate, endDate),
      customerAnalyticsService.getCustomerAnalytics(userRestaurantId, startDate, endDate),
    ]);

    return NextResponse.json({
      period: {
        startDate: startDate.toISOString(),
        endDate: endDate.toISOString(),
        days,
      },
      revenue,
      orders,
      menu,
      customers,
    });
  } catch (error: any) {
    console.error("Error fetching dashboard analytics:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch analytics" },
      { status: 500 }
    );
  }
}

