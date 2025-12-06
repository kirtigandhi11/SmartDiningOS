import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/kitchen/stats - Kitchen performance stats
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    
    // Only KITCHEN, STAFF, and ADMIN can access kitchen stats
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const hours = parseInt(searchParams.get("hours") || "24", 10);

    const where: any = {
      createdAt: {
        gte: new Date(Date.now() - hours * 60 * 60 * 1000),
      },
    };

    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    // Get all orders in the time period
    const orders = await prisma.order.findMany({
      where,
      include: {
        items: true,
      },
    });

    // Calculate stats
    const totalOrders = orders.length;
    const completedOrders = orders.filter(
      (o) => o.status === OrderStatus.COMPLETED
    ).length;
    const preparingOrders = orders.filter(
      (o) => o.status === OrderStatus.PREPARING
    ).length;
    const readyOrders = orders.filter(
      (o) => o.status === OrderStatus.READY
    ).length;
    const confirmedOrders = orders.filter(
      (o) => o.status === OrderStatus.CONFIRMED
    ).length;

    // Calculate average preparation time
    const completedOrdersWithTime = orders
      .filter((o) => o.status === OrderStatus.COMPLETED)
      .map((o) => {
        const createdAt = new Date(o.createdAt);
        const updatedAt = new Date(o.updatedAt);
        return Math.floor((updatedAt.getTime() - createdAt.getTime()) / (1000 * 60));
      });

    const avgPreparationTime =
      completedOrdersWithTime.length > 0
        ? Math.round(
            completedOrdersWithTime.reduce((a, b) => a + b, 0) /
              completedOrdersWithTime.length
          )
        : 0;

    // Calculate orders per hour
    const ordersPerHour = hours > 0 ? Math.round((totalOrders / hours) * 10) / 10 : 0;

    // Calculate completion rate
    const completionRate =
      totalOrders > 0
        ? Math.round((completedOrders / totalOrders) * 100)
        : 0;

    // Get current active orders
    const activeOrders = await prisma.order.count({
      where: {
        ...where,
        status: {
          in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
        },
      },
    });

    return NextResponse.json({
      stats: {
        totalOrders,
        completedOrders,
        preparingOrders,
        readyOrders,
        confirmedOrders,
        activeOrders,
        avgPreparationTime,
        ordersPerHour,
        completionRate,
        timeRange: `${hours} hours`,
      },
    });
  } catch (error) {
    console.error("Error fetching kitchen stats:", error);
    return NextResponse.json(
      { error: "Failed to fetch kitchen stats" },
      { status: 500 }
    );
  }
}

