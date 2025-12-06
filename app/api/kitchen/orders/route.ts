import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/kitchen/orders - Get active orders for kitchen
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    
    // Only KITCHEN, STAFF, and ADMIN can access kitchen orders
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const status = searchParams.get("status");
    const station = searchParams.get("station");

    // Build where clause
    const where: any = {
      // Show orders that are pending, confirmed, preparing, or ready
      // PENDING orders need to be confirmed by staff
      // CONFIRMED, PREPARING, and READY orders are active kitchen orders
      status: {
        in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
      },
    };

    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    if (status) {
      where.status = status as OrderStatus;
    }

    // Get orders with full details
    const orders = await prisma.order.findMany({
      where,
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
                description: true,
              },
            },
          },
        },
        table: {
          select: {
            id: true,
            number: true,
            capacity: true,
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
          },
        },
      },
      orderBy: [
        { createdAt: "asc" }, // Oldest first (priority)
      ],
      take: 100, // Limit to 100 active orders
    });

    // Calculate preparation time for each order
    const ordersWithTiming = orders.map((order) => {
      const createdAt = new Date(order.createdAt);
      const now = new Date();
      const elapsedMinutes = Math.floor(
        (now.getTime() - createdAt.getTime()) / (1000 * 60)
      );

      return {
        ...order,
        elapsedMinutes,
        estimatedTime: 15, // Fixed target completion time (15 minutes from order creation)
      };
    });

    return NextResponse.json({ orders: ordersWithTiming });
  } catch (error) {
    console.error("Error fetching kitchen orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch kitchen orders" },
      { status: 500 }
    );
  }
}

