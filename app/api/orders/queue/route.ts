import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/orders/queue - Get order queue (for kitchen/staff views)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const status = searchParams.get("status");
    const stationId = searchParams.get("stationId");

    // Build where clause
    const where: any = {};

    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    // Filter by status - default to active orders if not specified
    if (status) {
      where.status = status as OrderStatus;
    } else {
      // Default: show pending, confirmed, and preparing orders
      where.status = {
        in: ["PENDING", "CONFIRMED", "PREPARING"] as OrderStatus[],
      };
    }

    // If stationId is provided, filter orders assigned to that station
    if (stationId) {
      where.stationId = stationId;
    }

    // If user is not admin, only show orders for their restaurant
    if ((session.user as any)?.role !== "ADMIN" && !restaurantId) {
      // For non-admin users, they need to provide restaurantId
      return NextResponse.json(
        { error: "Restaurant ID is required" },
        { status: 400 }
      );
    }

    // Get all orders for the queue (not filtered by status)
    const allOrdersWhere = { ...where };
    delete allOrdersWhere.status;

    const orders = await prisma.order.findMany({
      where: allOrdersWhere,
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
                category: true,
              },
            },
          },
        },
        table: {
          select: {
            id: true,
            number: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc", // Oldest first for queue
      },
      take: 100, // Limit to prevent performance issues
    });

    // Group orders by status
    const queue = {
      pending: orders.filter((o) => o.status === "PENDING"),
      confirmed: orders.filter((o) => o.status === "CONFIRMED"),
      preparing: orders.filter((o) => o.status === "PREPARING"),
      ready: orders.filter((o) => o.status === "READY"),
      served: orders.filter((o) => o.status === "SERVED"),
    };

    const counts = {
      pending: queue.pending.length,
      confirmed: queue.confirmed.length,
      preparing: queue.preparing.length,
      ready: queue.ready.length,
      served: queue.served.length,
    };

    return NextResponse.json({
      queue,
      total: orders.length,
      counts,
    });
  } catch (error) {
    console.error("Error fetching order queue:", error);
    return NextResponse.json(
      { error: "Failed to fetch order queue" },
      { status: 500 }
    );
  }
}

