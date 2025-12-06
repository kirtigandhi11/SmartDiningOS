import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/kitchen/stations/[id]/orders - Get orders for station
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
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

    // Get station
    const station = await prisma.kitchenStation.findUnique({
      where: { id: params.id },
      include: {
        menuItems: {
          select: {
            menuItemId: true,
          },
        },
      },
    });

    if (!station) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 });
    }

    // Get menu item IDs for this station
    const menuItemIds = station.menuItems.map((mi) => mi.menuItemId);

    if (menuItemIds.length === 0) {
      return NextResponse.json({ orders: [], station });
    }

    // Get active orders that have items from this station
    const orders = await prisma.order.findMany({
      where: {
        status: {
          in: [OrderStatus.PENDING, OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
        },
        restaurantId: station.restaurantId,
        items: {
          some: {
            menuItemId: {
              in: menuItemIds,
            },
          },
        },
      },
      include: {
        items: {
          where: {
            menuItemId: {
              in: menuItemIds,
            },
          },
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
        { createdAt: "asc" }, // Oldest first
      ],
      take: 100,
    });

    // Calculate timing for each order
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

    return NextResponse.json({
      orders: ordersWithTiming,
      station: {
        id: station.id,
        name: station.name,
        description: station.description,
        capacity: station.capacity,
        isActive: station.isActive,
      },
    });
  } catch (error) {
    console.error("Error fetching station orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch station orders" },
      { status: 500 }
    );
  }
}

