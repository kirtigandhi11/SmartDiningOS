import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus, TableStatus } from "@prisma/client";

// GET /api/staff/dashboard - Staff dashboard overview
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;
    
    // Only STAFF, KITCHEN, and ADMIN can access staff dashboard
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get staff record to find restaurant
    let restaurantId: string | null = null;
    
    if (userRole === "STAFF") {
      const staff = await prisma.staff.findUnique({
        where: { userId },
        select: { restaurantId: true },
      });
      restaurantId = staff?.restaurantId || null;
    } else {
      // For ADMIN/KITCHEN, get restaurant from query or first restaurant
      const searchParams = request.nextUrl.searchParams;
      restaurantId = searchParams.get("restaurantId");
      
      if (!restaurantId) {
        const firstRestaurant = await prisma.restaurant.findFirst();
        restaurantId = firstRestaurant?.id || null;
      }
    }

    if (!restaurantId) {
      return NextResponse.json(
        { error: "Restaurant not found" },
        { status: 404 }
      );
    }

    // Get tables with status counts
    const tables = await prisma.table.findMany({
      where: { restaurantId },
      include: {
        orders: {
          where: {
            status: {
              notIn: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
            },
          },
          take: 1,
        },
      },
    });

    // Get active orders
    const activeOrders = await prisma.order.findMany({
      where: {
        restaurantId,
        status: {
          in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
        },
      },
      include: {
        table: {
          select: {
            id: true,
            number: true,
          },
        },
        items: {
          take: 3,
          include: {
            menuItem: {
              select: {
                name: true,
              },
            },
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
      take: 10,
    });

    // Get ready orders (priority)
    const readyOrders = await prisma.order.findMany({
      where: {
        restaurantId,
        status: OrderStatus.READY,
      },
      include: {
        table: {
          select: {
            id: true,
            number: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Calculate statistics
    const tableStats = {
      total: tables.length,
      available: tables.filter((t) => t.status === TableStatus.AVAILABLE).length,
      occupied: tables.filter((t) => t.status === TableStatus.OCCUPIED).length,
      reserved: tables.filter((t) => t.status === TableStatus.RESERVED).length,
      cleaning: tables.filter((t) => t.status === TableStatus.CLEANING).length,
    };

    const orderStats = {
      active: activeOrders.length,
      ready: readyOrders.length,
      confirmed: activeOrders.filter((o) => o.status === OrderStatus.CONFIRMED).length,
      preparing: activeOrders.filter((o) => o.status === OrderStatus.PREPARING).length,
    };

    return NextResponse.json({
      dashboard: {
        restaurantId,
        tables: tables.map((table) => ({
          id: table.id,
          number: table.number,
          capacity: table.capacity,
          status: table.status,
          diningArea: table.diningArea,
          hasActiveOrder: table.orders.length > 0,
        })),
        activeOrders: activeOrders.map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          status: order.status,
          totalAmount: order.totalAmount,
          table: order.table,
          itemCount: order.items.length,
          createdAt: order.createdAt,
        })),
        readyOrders: readyOrders.map((order) => ({
          id: order.id,
          orderNumber: order.orderNumber,
          table: order.table,
          totalAmount: order.totalAmount,
          createdAt: order.createdAt,
        })),
        stats: {
          tables: tableStats,
          orders: orderStats,
        },
      },
    });
  } catch (error) {
    console.error("Error fetching staff dashboard:", error);
    return NextResponse.json(
      { error: "Failed to fetch staff dashboard" },
      { status: 500 }
    );
  }
}

