import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// PUT /api/orders/[id]/ready - Mark order as ready
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;
    
    // Only ADMIN, STAFF, and KITCHEN can mark orders as ready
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

    // Only PREPARING orders can be marked as ready
    if (order.status !== OrderStatus.PREPARING) {
      return NextResponse.json(
        { error: `Only PREPARING orders can be marked as ready. Current status: ${order.status}` },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status: OrderStatus.READY },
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

    // Emit Socket.io event for order ready notification
    try {
      const { getIO } = await import("@/lib/socket/server");
      const io = getIO();
      if (io) {
        // Emit to staff room (high priority)
        io.to(`staff-${order.restaurantId}`).emit("order-ready", {
          orderId: updatedOrder.id,
          orderNumber: updatedOrder.orderNumber,
          tableNumber: updatedOrder.table?.number,
          timestamp: new Date(),
        });
        // Also emit general order update
        io.to(`kitchen-${order.restaurantId}`).emit("order-updated", {
          orderId: updatedOrder.id,
          status: OrderStatus.READY,
        });
        io.to(`staff-${order.restaurantId}`).emit("order-updated", {
          orderId: updatedOrder.id,
          status: OrderStatus.READY,
        });
        io.to(`order-${updatedOrder.id}`).emit("status-updated", {
          status: OrderStatus.READY,
        });
      }
    } catch (error) {
      console.log("Socket.io not available, skipping order ready notification");
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error marking order as ready:", error);
    return NextResponse.json(
      { error: "Failed to mark order as ready" },
      { status: 500 }
    );
  }
}

