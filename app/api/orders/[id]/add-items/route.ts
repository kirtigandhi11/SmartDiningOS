import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// POST /api/orders/[id]/add-items - Add items to an existing order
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
    const { items } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Items array is required and must not be empty" },
        { status: 400 }
      );
    }

    // Fetch the order with existing items
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
        table: true,
        restaurant: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check permissions: Admin/Staff/Kitchen can add items to any order, customers can only add to their own orders
    // Indian Restaurant Flow: Customers can add items until kitchen starts PREPARING
    // This allows multiple rounds of ordering (appetizers, main course, desserts, etc.)
    const allowedStatusesForCustomers: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
    ];
    const allowedStatusesForStaff: OrderStatus[] = [
      OrderStatus.PENDING,
      OrderStatus.CONFIRMED,
      OrderStatus.PREPARING, // Staff can add items even during preparation if needed
    ];

    if (userRole !== "ADMIN" && userRole !== "STAFF" && userRole !== "KITCHEN") {
      if (order.userId !== userId) {
        return NextResponse.json({ error: "Unauthorized" }, { status: 403 });
      }
      // Customers can add items until PREPARING starts (allows multiple rounds of ordering)
      if (!allowedStatusesForCustomers.includes(order.status)) {
        return NextResponse.json(
          { 
            error: `Aap abhi items add nahi kar sakte. Order kitchen mein prepare ho raha hai. (You cannot add items now. Order is being prepared in the kitchen.)`,
            errorEn: `Cannot add items. Order status is ${order.status}. Items can only be added before preparation starts.`,
            currentStatus: order.status,
          },
          { status: 400 }
        );
      }
    } else {
      // Staff/Admin/Kitchen can add items to PENDING, CONFIRMED, or PREPARING orders
      if (!allowedStatusesForStaff.includes(order.status)) {
        return NextResponse.json(
          { 
            error: `Cannot add items to order with status: ${order.status}. Items can only be added before order is READY.`,
            currentStatus: order.status,
          },
          { status: 400 }
        );
      }
    }

    // Validate all menu items exist and are available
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

    // Calculate additional amount from new items
    let additionalAmount = 0;
    const itemsToAdd: Array<{
      menuItemId: string;
      quantity: number;
      price: number;
      specialInstructions?: string;
    }> = [];

    // Process each new item
    for (const item of items) {
      const menuItem = menuItems.find((mi) => mi.id === item.menuItemId);
      if (!menuItem) {
        throw new Error(`Menu item ${item.menuItemId} not found`);
      }

      // Check if this item already exists in the order
      const existingOrderItem = order.items.find(
        (oi) => oi.menuItemId === item.menuItemId && 
        oi.specialInstructions === (item.specialInstructions || null)
      );

      if (existingOrderItem) {
        // Update existing item quantity
        const newQuantity = existingOrderItem.quantity + (item.quantity || 1);
        additionalAmount += menuItem.price * (item.quantity || 1);
        
        await prisma.orderItem.update({
          where: { id: existingOrderItem.id },
          data: { quantity: newQuantity },
        });
      } else {
        // Add new item
        const itemTotal = menuItem.price * (item.quantity || 1);
        additionalAmount += itemTotal;
        itemsToAdd.push({
          menuItemId: item.menuItemId,
          quantity: item.quantity || 1,
          price: menuItem.price,
          specialInstructions: item.specialInstructions,
        });
      }
    }

    // Create new order items if any
    if (itemsToAdd.length > 0) {
      await prisma.orderItem.createMany({
        data: itemsToAdd.map((item) => ({
          orderId: order.id,
          menuItemId: item.menuItemId,
          quantity: item.quantity,
          price: item.price,
          specialInstructions: item.specialInstructions,
        })),
      });
    }

    // Calculate new total amount
    const newTotalAmount = order.totalAmount + additionalAmount;
    const newFinalAmount = order.finalAmount 
      ? order.finalAmount + additionalAmount 
      : newTotalAmount - (order.discountAmount || 0);

    // Update order with new totals
    const updatedOrder = await prisma.order.update({
      where: { id: params.id },
      data: {
        totalAmount: newTotalAmount,
        finalAmount: newFinalAmount,
      },
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                price: true,
                image: true,
                description: true,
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

    // Emit Socket.io event for order update
    try {
      const { emitOrderUpdate } = await import("@/lib/socket/server");
      emitOrderUpdate(updatedOrder.id, updatedOrder.status, order.restaurantId);
    } catch (error) {
      console.log("Socket.io not available, skipping real-time update");
    }

    // Determine if order status should change back to PENDING if it was CONFIRMED
    // This allows kitchen to see updated order before starting preparation
    let statusMessage = "";
    if (updatedOrder.status === OrderStatus.CONFIRMED) {
      statusMessage = " Order has been updated. Kitchen will be notified of new items.";
    }

    return NextResponse.json({ 
      order: updatedOrder,
      message: `${items.length} item(s) successfully added to order.${statusMessage}`,
      messageHindi: `${items.length} items order mein add kar diye gaye hain.${statusMessage}`,
      additionalAmount,
      newTotal: updatedOrder.totalAmount,
    });
  } catch (error) {
    console.error("Error adding items to order:", error);
    return NextResponse.json(
      { error: "Failed to add items to order" },
      { status: 500 }
    );
  }
}

