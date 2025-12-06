import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// POST /api/orders/[id]/confirm - Confirm order
export async function POST(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    
    // Only ADMIN, STAFF, and KITCHEN can confirm orders
    if (userRole !== "ADMIN" && userRole !== "STAFF" && userRole !== "KITCHEN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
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

    // Only PENDING orders can be confirmed
    if (order.status !== OrderStatus.PENDING) {
      return NextResponse.json(
        { error: `Only PENDING orders can be confirmed. Current status: ${order.status}` },
        { status: 400 }
      );
    }

    // Check inventory availability before confirming
    try {
      const { inventoryService } = await import("@/lib/services/inventory/inventory.service");
      
      // Check if order can be fulfilled
      const fulfillmentCheck = await inventoryService.canFulfillOrder(params.id);
      
      if (!fulfillmentCheck.canFulfill) {
        return NextResponse.json(
          {
            error: "Insufficient inventory",
            missingItems: fulfillmentCheck.missingItems,
          },
          { status: 400 }
        );
      }
    } catch (error: any) {
      console.error("Error checking inventory:", error);
      // Continue with order confirmation even if inventory check fails
      // (in production, you might want to handle this differently)
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status: OrderStatus.CONFIRMED },
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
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

    // Deduct inventory for confirmed order
    try {
      const { inventoryService } = await import("@/lib/services/inventory/inventory.service");
      await inventoryService.deductInventoryForOrder(params.id);
    } catch (error: any) {
      console.error("Error deducting inventory:", error);
      // Log error but don't fail order confirmation
      // In production, you might want to rollback the order status
    }

    // Emit Socket.io event for real-time updates
    try {
      const { emitOrderUpdate } = await import("@/lib/socket/server");
      emitOrderUpdate(updatedOrder.id, OrderStatus.CONFIRMED, order.restaurantId);
    } catch (error) {
      console.log("Socket.io not available, skipping real-time update");
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error confirming order:", error);
    return NextResponse.json(
      { error: "Failed to confirm order" },
      { status: 500 }
    );
  }
}

