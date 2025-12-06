import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/staff/tables - Get all tables with status
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;
    
    // Only STAFF, KITCHEN, and ADMIN can access staff tables
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get restaurant ID
    let restaurantId: string | null = null;
    
    if (userRole === "STAFF") {
      const staff = await prisma.staff.findUnique({
        where: { userId },
        select: { restaurantId: true },
      });
      restaurantId = staff?.restaurantId || null;
    } else {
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

    const tables = await prisma.table.findMany({
      where: { restaurantId },
      include: {
        orders: {
          where: {
            status: {
              notIn: ["COMPLETED", "CANCELLED"],
            },
          },
          take: 1,
          orderBy: {
            createdAt: "desc",
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        number: "asc",
      },
    });

    return NextResponse.json({
      tables: tables.map((table) => ({
        ...table,
        hasActiveOrder: table.orders.length > 0,
        activeOrder: table.orders[0] || null,
      })),
    });
  } catch (error) {
    console.error("Error fetching staff tables:", error);
    return NextResponse.json(
      { error: "Failed to fetch tables" },
      { status: 500 }
    );
  }
}

