import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/kitchen/stations - Get all kitchen stations
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;

    // Only KITCHEN, STAFF, and ADMIN can access kitchen stations
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const searchParams = request.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");

    if (!restaurantId) {
      return NextResponse.json(
        { error: "restaurantId is required" },
        { status: 400 }
      );
    }

    // Get all stations for the restaurant
    const stations = await prisma.kitchenStation.findMany({
      where: {
        restaurantId,
      },
      include: {
        menuItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
          },
        },
      },
      orderBy: {
        name: "asc",
      },
    });

    // Transform to include menu item count
    const stationsWithStats = stations.map((station) => ({
      ...station,
      menuItemCount: station.menuItems.length,
      menuItems: station.menuItems.map((mi) => ({
        id: mi.id,
        menuItem: mi.menuItem,
        priority: mi.priority,
      })),
    }));

    return NextResponse.json({ stations: stationsWithStats });
  } catch (error) {
    console.error("Error fetching kitchen stations:", error);
    return NextResponse.json(
      { error: "Failed to fetch kitchen stations" },
      { status: 500 }
    );
  }
}

// POST /api/kitchen/stations - Create kitchen station
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    // Check authentication
    if (!session) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userRole = (session.user as any)?.role;

    // Only ADMIN and STAFF can create stations
    if (userRole !== "ADMIN" && userRole !== "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const body = await request.json();
    const { name, description, restaurantId, capacity, color, icon, isActive, category, autoAssignCategories } = body;

    // Validation
    if (!name || !restaurantId) {
      return NextResponse.json(
        { error: "name and restaurantId are required" },
        { status: 400 }
      );
    }

    // Check for duplicate station name within restaurant
    const existingStation = await prisma.kitchenStation.findFirst({
      where: {
        name: name.trim(),
        restaurantId,
      },
    });

    if (existingStation) {
      return NextResponse.json(
        { error: "Station name already exists for this restaurant" },
        { status: 400 }
      );
    }

    // Create station
    const station = await prisma.kitchenStation.create({
      data: {
        name: name.trim(),
        description: description?.trim() || null,
        restaurantId,
        capacity: capacity || null,
        color: color || null,
        icon: icon || null,
        isActive: isActive !== undefined ? isActive : true,
        category: category || "GENERAL",
        autoAssignCategories: autoAssignCategories || [],
      },
      include: {
        menuItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
          },
        },
      },
    });

    return NextResponse.json({ station }, { status: 201 });
  } catch (error: any) {
    console.error("Error creating kitchen station:", error);

    // Handle Prisma unique constraint error
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Station name already exists for this restaurant" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to create kitchen station" },
      { status: 500 }
    );
  }
}

