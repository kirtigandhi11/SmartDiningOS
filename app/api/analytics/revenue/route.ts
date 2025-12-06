import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { revenueService } from "@/lib/services/analytics/revenue.service";
import { prisma } from "@/lib/prisma";

/**
 * GET /api/analytics/revenue
 * Get revenue analytics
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
    const period = req.nextUrl.searchParams.get("period") as "hour" | "day" | "week" | "month" || "day";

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

    const [revenueData, revenueByPeriod] = await Promise.all([
      revenueService.getRevenueData(userRestaurantId, startDate, endDate),
      revenueService.getRevenueByPeriod(userRestaurantId, startDate, endDate, period),
    ]);

    return NextResponse.json({
      ...revenueData,
      revenueByPeriod,
    });
  } catch (error: any) {
    console.error("Error fetching revenue analytics:", error);
    return NextResponse.json(
      { error: error.message || "Failed to fetch revenue analytics" },
      { status: 500 }
    );
  }
}

