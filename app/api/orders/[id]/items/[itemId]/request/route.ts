import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

/**
 * PUT /api/orders/[id]/items/[itemId]/request
 * Update special request for an order item
 */
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string; itemId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    const { specialInstructions } = body;

    const userId = (session.user as any).id;
    const userRole = (session.user as any).role;

    // Verify order exists and user has access
    const order = await prisma.order.findUnique({
      where: { id: params.id },
      include: {
        items: true,
      },
    });

    if (!order) {
      return NextResponse.json({ error: "Order not found" }, { status: 404 });
    }

    // Check permissions
    if (userRole === "CUSTOMER" && order.userId !== userId) {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Only allow modification if order is pending or confirmed
    if (order.status !== "PENDING" && order.status !== "CONFIRMED") {
      return NextResponse.json(
        { error: "Cannot modify request at this stage" },
        { status: 400 }
      );
    }

    // Verify item belongs to order
    const item = order.items.find((i) => i.id === params.itemId);
    if (!item) {
      return NextResponse.json({ error: "Item not found" }, { status: 404 });
    }

    // Update item
    const updatedItem = await prisma.orderItem.update({
      where: { id: params.itemId },
      data: {
        specialInstructions: specialInstructions || null,
      },
      include: {
        menuItem: {
          select: {
            id: true,
            name: true,
            price: true,
          },
        },
      },
    });

    return NextResponse.json({ item: updatedItem });
  } catch (error) {
    console.error("Error updating special request:", error);
    return NextResponse.json(
      { error: "Failed to update special request" },
      { status: 500 }
    );
  }
}

