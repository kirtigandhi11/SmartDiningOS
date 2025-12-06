import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// POST /api/orders/[id]/modify - Modify order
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
    const userId = (session.user as any)?.id;
    
    const body = await request.json();
    const { items, specialInstructions } = body;

    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        table: true,
        restaurant: true,
        items: {
          include: {
            menuItem: true,
          },
        },
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Indian Restaurant Flow: Allow modifications until PREPARING starts
    // This matches the add-items flow for consistency
    const allowedStatusesForCustomers: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
    ];
    const allowedStatusesForStaff: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING, // Staff can modify even during preparation if needed
    ];

    if (userRole !== "ADMIN" && userRole !== "STAFF" && userRole !== "KITCHEN") {
      if (order.userId !== userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      // Customers can modify until PREPARING starts
      if (!allowedStatusesForCustomers.includes(order.status)) {
        return NextResponse.json(
          { 
            error: `Aap abhi order modify nahi kar sakte. Order kitchen mein prepare ho raha hai. (You cannot modify order now. Order is being prepared in the kitchen.)`,
            errorEn: `Cannot modify order. Order status is ${order.status}. Orders can only be modified before preparation starts.`,
            currentStatus: order.status,
          },
          { status: 400 }
        );
      }
    } else {
      // Staff/Admin/Kitchen can modify PENDING, CONFIRMED, or PREPARING orders
      if (!allowedStatusesForStaff.includes(order.status)) {
        return NextResponse.json(
          { 
            error: `Cannot modify order with status: ${order.status}. Orders can only be modified before they are READY.`,
            currentStatus: order.status,
          },
          { status: 400 }
        );
      }
    }

    // If items are provided, validate and update them
    if (items && Array.isArray(items)) {
      // Validate menu items exist and are available
      const menuItemIds = items.map((item: any) => item.menuItemId);
      const menuItems = await prisma.menuItem.findMany({
        where: {
          id: { in: menuItemIds },
          restaurantId: order.restaurantId,
          available: true,
        },
      });

      if (menuItems.length !== menuItemIds.length) {
        return NextResponse.json(
          { error: "One or more menu items are invalid or unavailable" },
          { status: 400 }
        );
      }

      // Calculate new total
      let totalAmount = 0;
      const orderItems = items.map((item: any) => {
        const menuItem = menuItems.find((mi) => mi.id === item.menuItemId);
        if (!menuItem) {
          throw new Error(`Menu item ${item.menuItemId} not found`);
        }
        const itemTotal = menuItem.price * item.quantity;
        totalAmount += itemTotal;
        return {
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: menuItem.price,
          specialInstructions: item.specialInstructions || specialInstructions,
        };
      });

      // Delete existing items and create new ones
      await prisma.orderItem.deleteMany({
        where: { orderId: order.id },
      });

      // Update order with new items and total
      const updatedOrder = await prisma.order.update({
        where: { id: params.id },
        data: {
          totalAmount,
          items: {
            create: orderItems,
          },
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
          restaurant: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      // Emit Socket.io event for order modification
      try {
        const { emitOrderUpdate } = await import("@/lib/socket/server");
        emitOrderUpdate(updatedOrder.id, updatedOrder.status, order.restaurantId);
      } catch (error) {
        console.log("Socket.io not available, skipping real-time update");
      }

      return NextResponse.json({ order: updatedOrder });
    } else if (specialInstructions) {
      // Only update special instructions (update order-level instructions)
      // Note: This would require adding a specialInstructions field to Order model
      // For now, we'll just return the order as-is
      return NextResponse.json({ order });
    } else {
      return NextResponse.json(
        { error: "No modifications provided. Provide 'items' array or 'specialInstructions'" },
        { status: 400 }
      );
    }
  } catch (error) {
    console.error("Error modifying order:", error);
    return NextResponse.json(
      { error: "Failed to modify order" },
      { status: 500 }
    );
  }
}

