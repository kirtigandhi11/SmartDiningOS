import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { OrderStatus } from "@prisma/client";

// GET /api/orders - List orders (filtered by user, table, restaurant, or status)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const searchParams = request.nextUrl.searchParams;
    const tableId = searchParams.get("tableId");
    const restaurantId = searchParams.get("restaurantId");
    const status = searchParams.get("status");
    const userId = searchParams.get("userId");

    const where: any = {};

    if (tableId) {
      where.tableId = tableId;
    }

    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    if (status) {
      where.status = status as OrderStatus;
    }

    // If user is logged in and not admin, only show their orders
    if (session && (session.user as any)?.role !== "ADMIN") {
      where.userId = (session.user as any)?.id;
    } else if (userId) {
      where.userId = userId;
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
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
        payment: true,
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 50,
    });

    return NextResponse.json({ orders });
  } catch (error) {
    console.error("Error fetching orders:", error);
    return NextResponse.json(
      { error: "Failed to fetch orders" },
      { status: 500 }
    );
  }
}

// POST /api/orders - Create a new order
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const {
      items,
      tableId,
      restaurantId,
      userId,
      specialInstructions,
      discountAmount,
      finalAmount,
      promotionId,
      deviceFingerprint,
      paymentMethod,
      deliveryAddress,
      paymentDetails,
    } = body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return NextResponse.json(
        { error: "Order must contain at least one item" },
        { status: 400 }
      );
    }

    if (!restaurantId) {
      return NextResponse.json(
        { error: "Restaurant ID is required" },
        { status: 400 }
      );
    }

    // Validate all menu items exist and are available
    const menuItemIds = items.map((item: any) => item.menuItemId);
    const menuItems = await prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        restaurantId,
        available: true,
      },
    });

    if (menuItems.length !== menuItemIds.length) {
      return NextResponse.json(
        { error: "One or more menu items are invalid or unavailable" },
        { status: 400 }
      );
    }

    // Calculate total amount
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

    // Generate unique order number
    const orderNumber = `ORD-${Date.now()}-${Math.random().toString(36).substr(2, 9).toUpperCase()}`;

    // Calculate final amount (with discount if applicable)
    const calculatedDiscountAmount = discountAmount || 0;
    const calculatedFinalAmount = finalAmount || (totalAmount - calculatedDiscountAmount);

    // Fraud prevention: Validate device fingerprint
    if (deviceFingerprint) {
      // Check for suspicious patterns
      // This is a basic implementation - enhance based on your fraud detection needs
      const requestHeaders = request.headers;
      const ipAddress = requestHeaders.get("x-forwarded-for") || requestHeaders.get("x-real-ip") || "unknown";
      const userAgent = requestHeaders.get("user-agent") || "unknown";
      
      // Store fraud check metadata (could be stored in a separate table)
      // For now, we'll just log it
      console.log("Order fraud check:", {
        deviceFingerprint,
        ipAddress,
        userAgent,
        userId,
        orderAmount: calculatedFinalAmount,
      });
    }

    // Create order with items
    const order = await prisma.order.create({
      data: {
        orderNumber,
        restaurantId,
        tableId: tableId || null,
        userId: userId || null,
        totalAmount,
        discountAmount: calculatedDiscountAmount,
        finalAmount: calculatedFinalAmount,
        status: OrderStatus.PENDING,
        items: {
          create: orderItems,
        },
        // Note: Settings field removed from Order schema
        // Metadata can be stored in order notes or separate table if needed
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

    // Update table status if tableId is provided
    if (tableId) {
      await prisma.table.update({
        where: { id: tableId },
        data: { status: "OCCUPIED" },
      });
    }

    // Track promotion redemption if promotion was applied
    if (promotionId && calculatedDiscountAmount > 0) {
      try {
        const { trackRedemption } = await import("@/core/services/promo-engine.service");
        const requestHeaders = request.headers;
        await trackRedemption(
          promotionId,
          order.id,
          userId || undefined,
          calculatedDiscountAmount,
          totalAmount,
          requestHeaders.get("x-forwarded-for") || requestHeaders.get("x-real-ip") || undefined,
          requestHeaders.get("user-agent") || undefined
        );
      } catch (error) {
        console.error("Error tracking promotion redemption:", error);
        // Don't fail order creation if redemption tracking fails
      }
    }

    // Emit Socket.io event for new order notification (if Socket.io is available)
    try {
      const { emitNewOrder } = await import("@/lib/socket/server");
      emitNewOrder(order.id, restaurantId);
    } catch (error) {
      // Socket.io may not be initialized, that's okay
      console.log("Socket.io not available, skipping new order notification");
    }

    return NextResponse.json({ order }, { status: 201 });
  } catch (error) {
    console.error("Error creating order:", error);
    return NextResponse.json(
      { error: "Failed to create order" },
      { status: 500 }
    );
  }
}

