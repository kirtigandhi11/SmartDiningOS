import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/utils/api-response";

export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }


    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;

    // Get user's restaurant if staff/admin
    let restaurantId: string | undefined;
    if (userRole === "STAFF" || userRole === "KITCHEN") {
      const staff = await prisma.staff.findUnique({
        where: { userId },
        select: { restaurantId: true },
      });
      restaurantId = staff?.restaurantId;
    }

    const now = new Date();
    const todayStart = new Date(now.setHours(0, 0, 0, 0));
    const todayEnd = new Date(now.setHours(23, 59, 59, 999));
    const weekStart = new Date(now.setDate(now.getDate() - 7));
    const monthStart = new Date(now.setMonth(now.getMonth() - 1));

    if (userRole === "CUSTOMER") {
      // Customer dashboard stats
      const [totalOrders, todayOrders, totalSpent, recentOrders] = await Promise.all([
        prisma.order.count({
          where: {
            userId,
            status: { in: ["COMPLETED", "SERVED"] },
          },
        }),
        prisma.order.count({
          where: {
            userId,
            createdAt: { gte: todayStart },
          },
        }),
        prisma.order.aggregate({
          where: {
            userId,
            status: { in: ["COMPLETED", "SERVED"] },
          },
          _sum: { totalAmount: true },
        }),
        prisma.order.findMany({
          where: { userId },
          take: 5,
          orderBy: { createdAt: "desc" },
          include: {
            restaurant: { select: { name: true, logo: true } },
            items: { take: 2 },
          },
        }),
      ]);

      return jsonResponse({
        totalOrders,
        todayOrders,
        totalSpent: totalSpent._sum.totalAmount || 0,
        recentOrders,
      });
    }

    // Admin/Staff dashboard stats
    const whereClause: any = {};
    if (restaurantId) {
      whereClause.restaurantId = restaurantId;
    }

    const [
      totalOrders,
      todayOrders,
      pendingOrders,
      todayRevenue,
      weekRevenue,
      monthRevenue,
      activeTables,
      totalMenuItems,
      recentOrders,
      topItems,
    ] = await Promise.all([
      // Total orders
      prisma.order.count({ where: whereClause }),
      
      // Today's orders
      prisma.order.count({
        where: {
          ...whereClause,
          createdAt: { gte: todayStart },
        },
      }),
      
      // Pending orders
      prisma.order.count({
        where: {
          ...whereClause,
          status: { in: ["PENDING", "CONFIRMED", "PREPARING"] },
        },
      }),
      
      // Today's revenue
      prisma.order.aggregate({
        where: {
          ...whereClause,
          createdAt: { gte: todayStart },
          status: { in: ["COMPLETED", "SERVED"] },
        },
        _sum: { totalAmount: true },
      }),
      
      // Week revenue
      prisma.order.aggregate({
        where: {
          ...whereClause,
          createdAt: { gte: weekStart },
          status: { in: ["COMPLETED", "SERVED"] },
        },
        _sum: { totalAmount: true },
      }),
      
      // Month revenue
      prisma.order.aggregate({
        where: {
          ...whereClause,
          createdAt: { gte: monthStart },
          status: { in: ["COMPLETED", "SERVED"] },
        },
        _sum: { totalAmount: true },
      }),
      
      // Active tables
      prisma.table.count({
        where: {
          ...whereClause,
          status: "occupied",
        },
      }),
      
      // Total menu items
      prisma.menuItem.count({
        where: {
          ...whereClause,
          available: true,
        },
      }),
      
      // Recent orders
      prisma.order.findMany({
        where: whereClause,
        take: 5,
        orderBy: { createdAt: "desc" },
        include: {
          table: { select: { number: true } },
          items: { take: 2, include: { menuItem: { select: { name: true } } } },
        },
      }),
      
      // Top selling items (this week)
      prisma.orderItem.groupBy({
        by: ["menuItemId"],
        where: {
          order: {
            ...whereClause,
            createdAt: { gte: weekStart },
            status: { in: ["COMPLETED", "SERVED"] },
          },
        },
        _sum: { quantity: true },
        orderBy: { _sum: { quantity: "desc" } },
        take: 5,
      }),
    ]);

    // Get menu item names for top items
    const topItemIds = topItems.map((item) => item.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: { id: { in: topItemIds } },
      select: { id: true, name: true, image: true },
    });

    const topItemsWithNames = topItems.map((item) => {
      const menuItem = menuItems.find((mi) => mi.id === item.menuItemId);
      return {
        ...item,
        menuItem: menuItem || { name: "Unknown", image: null },
        quantity: item._sum.quantity || 0,
      };
    });

    const response = jsonResponse({
      totalOrders,
      todayOrders,
      pendingOrders,
      todayRevenue: todayRevenue._sum.totalAmount || 0,
      weekRevenue: weekRevenue._sum.totalAmount || 0,
      monthRevenue: monthRevenue._sum.totalAmount || 0,
      activeTables,
      totalMenuItems,
      recentOrders,
      topItems: topItemsWithNames,
    });

    // Add cache headers for better performance (10s cache, 30s stale-while-revalidate)
    response.headers.set("Cache-Control", "public, s-maxage=10, stale-while-revalidate=30");
    return response;
  } catch (error) {
    console.error("Error fetching dashboard stats:", error);
    return errorResponse("Failed to fetch dashboard stats", 500);
  }
}

