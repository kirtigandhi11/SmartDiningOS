import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/staff/notifications - Get staff notifications
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;
    
    // Only STAFF, KITCHEN, and ADMIN can access notifications
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const unreadOnly = searchParams.get("unreadOnly") === "true";

    // Get restaurant ID
    let finalRestaurantId: string | null = restaurantId || null;
    
    if (!finalRestaurantId && userRole === "STAFF") {
      const staff = await prisma.staff.findUnique({
        where: { userId },
        select: { restaurantId: true },
      });
      finalRestaurantId = staff?.restaurantId || null;
    } else if (!finalRestaurantId) {
      const firstRestaurant = await prisma.restaurant.findFirst();
      finalRestaurantId = firstRestaurant?.id || null;
    }

    if (!finalRestaurantId) {
      return NextResponse.json(
        { error: "Restaurant not found" },
        { status: 404 }
      );
    }

    // Get recent orders that might need attention
    const recentOrders = await prisma.order.findMany({
      where: {
        restaurantId: finalRestaurantId,
        status: {
          in: ["PENDING", "CONFIRMED", "READY"],
        },
        createdAt: {
          gte: new Date(Date.now() - 60 * 60 * 1000), // Last hour
        },
      },
      include: {
        table: {
          select: {
            number: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20,
    });

    // Get ready orders (high priority notifications)
    const readyOrders = await prisma.order.findMany({
      where: {
        restaurantId: finalRestaurantId,
        status: "READY",
      },
      include: {
        table: {
          select: {
            number: true,
          },
        },
      },
      orderBy: {
        createdAt: "asc",
      },
    });

    // Format notifications
    const notifications = [
      ...readyOrders.map((order) => ({
        id: `ready-${order.id}`,
        type: "order_ready",
        title: "Order Ready",
        message: `Order #${order.orderNumber} is ready for table ${order.table?.number || "N/A"}`,
        orderId: order.id,
        orderNumber: order.orderNumber,
        tableNumber: order.table?.number,
        priority: "high",
        createdAt: order.updatedAt,
        read: false,
      })),
      ...recentOrders
        .filter((o) => o.status === "PENDING")
        .map((order) => ({
          id: `pending-${order.id}`,
          type: "new_order",
          title: "New Order",
          message: `New order #${order.orderNumber} from table ${order.table?.number || "N/A"}`,
          orderId: order.id,
          orderNumber: order.orderNumber,
          tableNumber: order.table?.number,
          priority: "medium",
          createdAt: order.createdAt,
          read: false,
        })),
    ].sort((a, b) => {
      // Sort by priority and time
      const priorityOrder = { high: 0, medium: 1, low: 2 };
      if (priorityOrder[a.priority as keyof typeof priorityOrder] !== priorityOrder[b.priority as keyof typeof priorityOrder]) {
        return priorityOrder[a.priority as keyof typeof priorityOrder] - priorityOrder[b.priority as keyof typeof priorityOrder];
      }
      return new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime();
    });

    const unreadCount = notifications.filter((n) => !n.read).length;

    return NextResponse.json({
      notifications: unreadOnly ? notifications.filter((n) => !n.read) : notifications,
      unreadCount,
      totalCount: notifications.length,
    });
  } catch (error) {
    console.error("Error fetching staff notifications:", error);
    return NextResponse.json(
      { error: "Failed to fetch notifications" },
      { status: 500 }
    );
  }
}

