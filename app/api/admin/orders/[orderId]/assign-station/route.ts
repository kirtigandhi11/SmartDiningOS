import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const assignStationSchema = z.object({
  orderItemId: z.string().cuid(),
  stationId: z.string().cuid(),
});

/**
 * POST /api/admin/orders/[orderId]/assign-station
 * Admin assigns an order item to a specific kitchen station
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const userRole = (session.user as any)?.role;
    if (userRole !== "ADMIN") {
      return errorResponse("Forbidden - Admin access required", 403);
    }

    const body = await request.json();
    const { orderItemId, stationId } = assignStationSchema.parse(body);

    // Verify order exists and belongs to restaurant
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      include: {
        restaurant: true,
        items: {
          where: { id: orderItemId },
        },
      },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    // Verify station exists and belongs to restaurant
    const station = await prisma.kitchenStation.findUnique({
      where: { id: stationId },
    });

    if (!station) {
      return errorResponse("Kitchen station not found", 404);
    }

    if (station.restaurantId !== order.restaurantId) {
      return errorResponse("Station does not belong to order's restaurant", 400);
    }

    if (!station.isActive) {
      return errorResponse("Station is not active", 400);
    }

    // Verify order item exists
    const orderItem = order.items[0];
    if (!orderItem) {
      return errorResponse("Order item not found", 404);
    }

    // Update order item with station assignment
    const updatedItem = await prisma.orderItem.update({
      where: { id: orderItemId },
      data: {
        stationId,
        preparationStatus: "in-progress",
      },
      include: {
        menuItem: {
          select: {
            id: true,
            name: true,
            preparationTime: true,
          },
        },
        station: {
          select: {
            id: true,
            name: true,
            color: true,
          },
        },
      },
    });

    return jsonResponse({
      success: true,
      message: "Order item assigned to station",
      orderItem: updatedItem,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse("Invalid request data", 400);
    }
    console.error("Error assigning order item to station:", error);
    return errorResponse("Failed to assign order item to station", 500);
  }
}

/**
 * DELETE /api/admin/orders/[orderId]/assign-station
 * Admin removes station assignment from an order item
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { orderId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const userRole = (session.user as any)?.role;
    if (userRole !== "ADMIN") {
      return errorResponse("Forbidden - Admin access required", 403);
    }

    const { searchParams } = new URL(request.url);
    const orderItemId = searchParams.get("orderItemId");

    if (!orderItemId) {
      return errorResponse("orderItemId is required", 400);
    }

    // Verify order exists
    const order = await prisma.order.findUnique({
      where: { id: params.orderId },
      include: {
        items: {
          where: { id: orderItemId },
        },
      },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    // Remove station assignment
    const updatedItem = await prisma.orderItem.update({
      where: { id: orderItemId },
      data: {
        stationId: null,
        preparationStatus: "pending",
      },
    });

    return jsonResponse({
      success: true,
      message: "Station assignment removed",
      orderItem: updatedItem,
    });
  } catch (error) {
    console.error("Error removing station assignment:", error);
    return errorResponse("Failed to remove station assignment", 500);
  }
}

