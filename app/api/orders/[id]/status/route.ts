import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// PUT /api/orders/[id]/status - Update order status
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { status, estimatedReadyAt, estimatedPrepTime, notes } = body;

    if (!status || !Object.values(OrderStatus).includes(status)) {
      return NextResponse.json(
        { error: "Valid status is required" },
        { status: 400 }
      );
    }

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        table: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check permissions
    const userRole = (session?.user as any)?.role;
    const userId = (session?.user as any)?.id;

    // Only admin, staff, kitchen can update status
    // Customers can only cancel their own orders
    if (userRole !== "ADMIN" && userRole !== "STAFF" && userRole !== "KITCHEN") {
      if (status !== OrderStatus.CANCELLED || order.userId !== userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
    }

    // Update order
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        status: status as OrderStatus,
        estimatedReadyAt: estimatedReadyAt ? new Date(estimatedReadyAt) : undefined,
        estimatedPrepTime: estimatedPrepTime ? parseInt(estimatedPrepTime) : undefined,
      },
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
      },
    });

    // Create status history entry
    await prisma.orderStatusHistory.create({
      data: {
        orderId: params.id,
        status: status as OrderStatus,
        changedBy: userId,
        notes: notes || null,
      },
    });

    // If order is completed or cancelled, update table status
    if (
      (status === OrderStatus.COMPLETED || status === OrderStatus.CANCELLED) &&
      order.tableId
    ) {
      // Check if there are other active orders for this table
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
      }
    }

    // Emit Socket.io event for real-time updates with enhanced data
    try {
      const { emitOrderUpdate } = await import("@/lib/socket/server");
      emitOrderUpdate(updatedOrder.id, status, order.restaurantId, {
        order: updatedOrder,
        estimatedReadyAt: updatedOrder.estimatedReadyAt || undefined,
        estimatedPrepTime: updatedOrder.estimatedPrepTime || undefined,
        changedBy: userId,
        notes: notes || undefined,
      });
    } catch (error) {
      // Socket.io may not be initialized, that's okay
      console.log("Socket.io not available, skipping real-time update");
    }

    // Send push notification if user has FCM token
    try {
      if (order.userId) {
        const user = await prisma.user.findUnique({
          where: { id: order.userId },
          select: { fcmToken: true },
        });
        
        if (user?.fcmToken) {
          const { sendOrderStatusNotification } = await import("@/core/services/fcm.service");
          await sendOrderStatusNotification(
            user.fcmToken,
            order.orderNumber,
            status,
            order.id
          );
        }
      }
    } catch (error) {
      console.error("Failed to send push notification:", error);
      // Don't fail the request if notification fails
    }

    // Purge Cloudflare cache for order-related pages
    try {
      const { purgeOrderCache } = await import("@/lib/utils/cloudflare-cache");
      await purgeOrderCache();
    } catch (error) {
      console.error("Failed to purge cache:", error);
      // Don't fail the request if cache purge fails
    }

    return NextResponse.json({ order: updatedOrder });
  } catch (error) {
    console.error("Error updating order status:", error);
    return NextResponse.json(
      { error: "Failed to update order status" },
      { status: 500 }
    );
  }
}

