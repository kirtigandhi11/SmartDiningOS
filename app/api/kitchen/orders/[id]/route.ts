import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/kitchen/orders/[id] - Get order details with items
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

    const order = await prisma.order.findUnique({
      where: { id: params.id },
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
                dietaryType: true,
              },
            },
          },
        },
        table: {
          select: {
            id: true,
            number: true,
            capacity: true,
            status: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
            address: true,
            phone: true,
          },
        },
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        payment: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Calculate timing information
    const createdAt = new Date(order.createdAt);
    const now = new Date();
    const elapsedMinutes = Math.floor(
      (now.getTime() - createdAt.getTime()) / (1000 * 60)
    );

    return NextResponse.json({
      order: {
        ...order,
        elapsedMinutes,
        estimatedTime: 15, // Fixed target completion time (15 minutes from order creation)
      },
    });
  } catch (error) {
    console.error("Error fetching kitchen order:", error);
    return NextResponse.json(
      { error: "Failed to fetch kitchen order" },
      { status: 500 }
    );
  }
}

