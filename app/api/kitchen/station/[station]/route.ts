import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/kitchen/station/:station - Get orders by kitchen station
export async function GET(
  request: NextRequest,
  { params }: { params: { station: string } }
) {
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

    // Build where clause for active orders
    const where: any = {
      status: {
        in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
      },
    };

    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    // Get orders and filter by station (using menu item categories as stations)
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
        { createdAt: "asc" },
      ],
    });

    // Filter orders that have items matching the station (category)
    const stationOrders = orders.filter((order) =>
      order.items.some((item) => 
        item.menuItem.category.toLowerCase() === params.station.toLowerCase()
      )
    );

    // Calculate timing for each order
    const ordersWithTiming = stationOrders.map((order) => {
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

    return NextResponse.json({ 
      orders: ordersWithTiming,
      station: params.station,
    });
  } catch (error) {
    console.error("Error fetching station orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch station orders" },
      { status: 500 }
    );
  }
}

