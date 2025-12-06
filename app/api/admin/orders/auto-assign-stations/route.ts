import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/utils/api-response";
import { StationCategory } from "@prisma/client";

/**
 * POST /api/admin/orders/auto-assign-stations
 * Auto-assign order items to stations based on menu item categories and station rules
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const userRole = (session.user as any)?.role;
    if (userRole !== "ADMIN" && userRole !== "KITCHEN") {
      return errorResponse("Forbidden", 403);
    }

    const body = await request.json();
    const { orderId } = body;

    if (!orderId) {
      return errorResponse("orderId is required", 400);
    }

    // Get order with items
    const order = await prisma.order.findUnique({
      where: { id: orderId },
      include: {
        items: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                category: true,
                preparationTime: true,
              },
            },
          },
        },
        restaurant: {
          select: {
            id: true,
          },
        },
      },
    });

    if (!order) {
      return errorResponse("Order not found", 404);
    }

    // Get all active stations for this restaurant
    const stations = await prisma.kitchenStation.findMany({
      where: {
        restaurantId: order.restaurantId,
        isActive: true,
      },
      include: {
        menuItems: {
          select: {
            menuItemId: true,
          },
        },
      },
    });

    // Category to station mapping
    const categoryToStationMap: Record<string, StationCategory> = {
      // Roti/Bread categories
      "Roti": StationCategory.ROTI,
      "Bread": StationCategory.ROTI,
      "Naan": StationCategory.ROTI,
      "Paratha": StationCategory.ROTI,
      "Chapati": StationCategory.ROTI,
      
      // Sabji/Curry categories
      "Sabji": StationCategory.SABJI,
      "Curry": StationCategory.SABJI,
      "Vegetable": StationCategory.SABJI,
      "Dal": StationCategory.SABJI,
      "Gravy": StationCategory.SABJI,
      
      // Rice categories
      "Rice": StationCategory.RICE,
      "Biryani": StationCategory.RICE,
      "Pulao": StationCategory.RICE,
      
      // Drinks categories
      "Drinks": StationCategory.DRINKS,
      "Beverages": StationCategory.DRINKS,
      "Juice": StationCategory.DRINKS,
      "Soft Drinks": StationCategory.DRINKS,
      "Tea": StationCategory.DRINKS,
      "Coffee": StationCategory.DRINKS,
      
      // Dessert categories
      "Dessert": StationCategory.DESSERT,
      "Sweet": StationCategory.DESSERT,
      "Ice Cream": StationCategory.DESSERT,
      
      // Appetizer categories
      "Appetizer": StationCategory.APPETIZER,
      "Starter": StationCategory.APPETIZER,
      
      // Salad categories
      "Salad": StationCategory.SALAD,
      
      // Grill categories
      "Grill": StationCategory.GRILL,
      "Tandoor": StationCategory.GRILL,
      
      // Fry categories
      "Fry": StationCategory.FRY,
      "Fried": StationCategory.FRY,
    };

    const assignments: Array<{ orderItemId: string; stationId: string }> = [];
    const unassigned: Array<{ orderItemId: string; reason: string }> = [];

    // Process each order item
    for (const item of order.items) {
      // Skip if already assigned
      if (item.stationId) {
        continue;
      }

      const menuCategory = item.menuItem.category;
      let assigned = false;

      // First, check if station has explicit menu item assignment
      for (const station of stations) {
        const hasMenuItem = station.menuItems.some(
          (mi) => mi.menuItemId === item.menuItemId
        );
        if (hasMenuItem) {
          assignments.push({
            orderItemId: item.id,
            stationId: station.id,
          });
          assigned = true;
          break;
        }
      }

      if (assigned) continue;

      // Second, check station auto-assign categories
      for (const station of stations) {
        if (station.autoAssignCategories.includes(menuCategory)) {
          assignments.push({
            orderItemId: item.id,
            stationId: station.id,
          });
          assigned = true;
          break;
        }
      }

      if (assigned) continue;

      // Third, check category-based mapping
      const stationCategory = categoryToStationMap[menuCategory];
      if (stationCategory) {
        const matchingStation = stations.find(
          (s) => s.category === stationCategory
        );
        if (matchingStation) {
          assignments.push({
            orderItemId: item.id,
            stationId: matchingStation.id,
          });
          assigned = true;
        }
      }

      if (!assigned) {
        unassigned.push({
          orderItemId: item.id,
          reason: `No station found for category: ${menuCategory}`,
        });
      }
    }

    // Apply assignments
    const results = await Promise.allSettled(
      assignments.map((assignment) =>
        prisma.orderItem.update({
          where: { id: assignment.orderItemId },
          data: {
            stationId: assignment.stationId,
            preparationStatus: "pending",
          },
        })
      )
    );

    const successful = results.filter((r) => r.status === "fulfilled").length;
    const failed = results.filter((r) => r.status === "rejected").length;

    return jsonResponse({
      success: true,
      message: `Assigned ${successful} items to stations`,
      assigned: successful,
      failed,
      unassigned: unassigned.length,
      unassignedItems: unassigned,
    });
  } catch (error) {
    console.error("Error auto-assigning stations:", error);
    return errorResponse("Failed to auto-assign stations", 500);
  }
}

