import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// PUT /api/orders/[id]/complete - Complete order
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
    
    // Only ADMIN, STAFF, and KITCHEN can complete orders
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

    // Only SERVED orders can be completed
    if (order.status !== OrderStatus.SERVED) {
      return NextResponse.json(
        { error: `Only SERVED orders can be completed. Current status: ${order.status}` },
        { status: 400 }
      );
    }

    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: { status: OrderStatus.COMPLETED },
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

    // Update table status if no other active orders
    if (order.tableId) {
      const activeOrders = await prisma.order.count({
        where: {
          tableId: order.tableId,
          status: {
            notIn: [OrderStatus.COMPLETED, OrderStatus.CANCELLED],
          },
        },
      });

      if (activeOrders === 0) {
        await prisma.table.update({
          where: { id: order.tableId },
          data: { status: "AVAILABLE" },
        });

        // Emit table status update via Socket.io
        try {
          const { getIO } = await import("@/lib/socket/server");
          const io = getIO();
          if (io) {
            io.to(`staff-${order.restaurantId}`).emit("table-status-updated", {
              tableId: order.tableId,
              tableNumber: order.table?.number || 0,
              status: "AVAILABLE", // Match database enum value
              timestamp: new Date(),
            });
          }
        } catch (error) {
          console.log("Socket.io not available, skipping table status update");
        }
      }
    }

    // Emit Socket.io event for real-time updates
    try {
      const { emitOrderUpdate } = await import("@/lib/socket/server");
      emitOrderUpdate(updatedOrder.id, OrderStatus.COMPLETED, order.restaurantId);
    } catch (error) {
      console.log("Socket.io not available, skipping real-time update");
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error completing order:", error);
    return NextResponse.json(
      { error: "Failed to complete order" },
      { status: 500 }
    );
  }
}

