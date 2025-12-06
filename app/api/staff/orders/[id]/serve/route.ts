import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// PUT /api/staff/orders/:id/serve - Mark order as served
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
    
    // Only STAFF, KITCHEN, and ADMIN can mark orders as served
    if (userRole !== "STAFF" && userRole !== "KITCHEN" && userRole !== "ADMIN") {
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

    // Only READY orders can be marked as served
    if (order.status !== OrderStatus.READY) {
      return NextResponse.json(
        { error: "Only READY orders can be marked as served" },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status: OrderStatus.SERVED },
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

    // Check if table has other active orders
    if (order.tableId) {
      const activeOrders = await prisma.order.count({
        where: {
          tableId: order.tableId,
          status: {
            notIn: [OrderStatus.COMPLETED, OrderStatus.CANCELLED, OrderStatus.SERVED],
          },
        },
      });

      // If no active orders, mark table as available
      if (activeOrders === 0) {
        await prisma.table.update({
          where: { id: order.tableId },
          data: { status: "AVAILABLE" },
        });
      }
    }

    // Emit Socket.io event for order status update (if Socket.io is available)
    try {
      const { getIO } = await import("@/lib/socket/server");
      const io = getIO();
      if (io) {
        io.to(`kitchen-${order.restaurantId}`).emit("order-updated", {
          orderId: updatedOrder.id,
          status: OrderStatus.SERVED,
        });
        io.to(`staff-${order.restaurantId}`).emit("order-updated", {
          orderId: updatedOrder.id,
          status: OrderStatus.SERVED,
        });
        io.to(`order-${updatedOrder.id}`).emit("status-updated", {
          status: OrderStatus.SERVED,
        });
      }
    } catch (error) {
      // Socket.io may not be initialized, that's okay
      console.log("Socket.io not available, skipping order status update");
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error marking order as served:", error);
    return NextResponse.json(
      { error: "Failed to mark order as served" },
      { status: 500 }
    );
  }
}

