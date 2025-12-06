import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/staff/orders - Get orders assigned to staff
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    const userId = (session.user as any)?.id;
    
    // Only STAFF, KITCHEN, and ADMIN can access staff orders
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const status = searchParams.get("status");
    const restaurantId = searchParams.get("restaurantId");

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

    // Build where clause
    const where: any = {
      restaurantId: finalRestaurantId,
    };

    if (status) {
      where.status = status as OrderStatus;
    } else {
      // Default: show active orders
      where.status = {
        in: [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY],
      };
    }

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
      orderBy: {
        createdAt: "asc",
      },
      take: 50,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching staff orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

