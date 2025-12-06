import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { customerAnalyticsService } from "@/lib/services/analytics/customer-analytics.service";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/analytics/customers
 * Get customer analytics
 */
export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || !session.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const user = session.user as any;
    const restaurantId = req.nextUrl.searchParams.get("restaurantId");
    const startDateParam = req.nextUrl.searchParams.get("startDate");
    const endDateParam = req.nextUrl.searchParams.get("endDate");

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

    const endDate = endDateParam ? new Date(endDateParam) : new Date();
    const startDate = startDateParam ? new Date(startDateParam) : new Date();
    startDate.setDate(startDate.getDate() - 30);

    const [customerAnalytics, frequencyDistribution] = await Promise.all([
      customerAnalyticsService.getCustomerAnalytics(userRestaurantId, startDate, endDate),
      customerAnalyticsService.getOrderFrequencyDistribution(userRestaurantId, startDate, endDate),
    ]);

    return NextResponse.json({
      ...customerAnalytics,
      frequencyDistribution,
    });
  } catch (error: any) {
    console.error("Error fetching customer analytics:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch customer analytics" },
      { status: 500 }
    );
  }
}

