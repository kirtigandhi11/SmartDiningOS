import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// POST /api/menu/items/[id]/stations - Map menu item to station(s)
export async function POST(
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

    // Only ADMIN and STAFF can map menu items to stations
    if (userRole !== "ADMIN" && userRole !== "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if menu item exists
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: params.id },
    });

    if (!menuItem) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }

    const body = await request.json();
    const { stationIds, priority } = body;

    // Validation
    if (!Array.isArray(stationIds) || stationIds.length === 0) {
      return NextResponse.json(
        { error: "stationIds array is required" },
        { status: 400 }
      );
    }

    // Verify all stations exist and belong to the same restaurant
    const stations = await prisma.kitchenStation.findMany({
      where: {
        id: { in: stationIds },
        restaurantId: menuItem.restaurantId,
      },
    });

    if (stations.length !== stationIds.length) {
      return NextResponse.json(
        { error: "One or more stations not found or belong to different restaurant" },
        { status: 400 }
      );
    }

    // Delete existing mappings for this menu item
    await prisma.menuItemStation.deleteMany({
      where: {
        menuItemId: params.id,
      },
    });

    // Create new mappings
    const mappings = await Promise.all(
      stationIds.map((stationId: string, index: number) =>
        prisma.menuItemStation.create({
          data: {
            menuItemId: params.id,
            stationId,
            priority: priority !== undefined ? priority : index,
          },
          include: {
            station: {
              select: {
                id: true,
                name: true,
                description: true,
              },
            },
            menuItem: {
              select: {
                id: true,
                name: true,
                category: true,
              },
            },
          },
        })
      )
    );

    return NextResponse.json(
      {
        message: "Menu item mapped to stations successfully",
        mappings,
      },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error mapping menu item to stations:", error);

    // Handle Prisma unique constraint error
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Mapping already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to map menu item to stations" },
      { status: 500 }
    );
  }
}

// GET /api/menu/items/[id]/stations - Get stations for menu item
export async function GET(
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

    // Only KITCHEN, STAFF, and ADMIN can access menu item stations
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Get menu item with station mappings
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: params.id },
      include: {
        stations: {
          include: {
            station: {
              select: {
                id: true,
                name: true,
                description: true,
                capacity: true,
                isActive: true,
                color: true,
                icon: true,
              },
            },
          },
          orderBy: {
            priority: "asc",
          },
        },
      },
    });

    if (!menuItem) {
      return NextResponse.json({ error: "Menu item not found" }, { status: 404 });
    }

    return NextResponse.json({
      menuItem: {
        id: menuItem.id,
        name: menuItem.name,
        category: menuItem.category,
      },
      stations: menuItem.stations.map((mapping) => ({
        id: mapping.id,
        station: mapping.station,
        priority: mapping.priority,
      })),
    });
  } catch (error) {
    console.error("Error fetching menu item stations:", error);
    return NextResponse.json(
      { error: "Failed to fetch menu item stations" },
      { status: 500 }
    );
  }
}

