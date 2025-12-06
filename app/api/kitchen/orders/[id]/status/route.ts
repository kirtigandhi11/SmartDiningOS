import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// PUT /api/kitchen/orders/[id]/status - Update order status (PREPARING → READY)
export async function PUT(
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
    
    // Only KITCHEN, STAFF, and ADMIN can update kitchen order status
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { status } = body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required" },
        { status: 400 }
      );
    }

    // Kitchen can update to CONFIRMED, PREPARING, or READY
    const allowedStatuses = [OrderStatus.CONFIRMED, OrderStatus.PREPARING, OrderStatus.READY];
    if (!allowedStatuses.includes(status)) {
      return NextResponse.json(
        { error: "Kitchen can only set status to CONFIRMED, PREPARING, or READY" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        table: true,
        restaurant: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Validate status transitions
    const currentStatus = order.status;
    
    // Can confirm PENDING orders
    if (status === OrderStatus.CONFIRMED && currentStatus !== OrderStatus.PENDING) {
      return NextResponse.json(
        { error: "Only PENDING orders can be confirmed" },
        { status: 400 }
      );
    }
    
    // Can start preparing CONFIRMED orders
    if (status === OrderStatus.PREPARING && currentStatus !== OrderStatus.CONFIRMED) {
      return NextResponse.json(
        { error: "Order must be CONFIRMED before starting preparation" },
        { status: 400 }
      );
    }
    
    // Can mark ready PREPARING orders
    if (status === OrderStatus.READY && currentStatus !== OrderStatus.PREPARING) {
      return NextResponse.json(
        { error: "Order must be PREPARING before marking as READY" },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status: status as OrderStatus },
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
      },
    });

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error updating kitchen order status:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}

