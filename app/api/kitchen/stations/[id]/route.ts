import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";

// GET /api/kitchen/stations/[id] - Get station details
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

    // Only KITCHEN, STAFF, and ADMIN can access kitchen stations
    if (userRole !== "KITCHEN" && userRole !== "STAFF" && userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    const station = await prisma.kitchenStation.findUnique({
      where: { id: params.id },
      include: {
        menuItems: {
          include: {
            menuItem: {
              select: {
                id: true,
                name: true,
                category: true,
                price: true,
                image: true,
              },
            },
          },
          orderBy: {
            priority: "asc",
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

    if (!station) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 });
    }

    return NextResponse.json({ station });
  } catch (error) {
    console.error("Error fetching kitchen station:", error);
    return NextResponse.json(
      { error: "Failed to fetch kitchen station" },
      { status: 500 }
    );
  }
}

// PUT /api/kitchen/stations/[id] - Update station
export async function PUT(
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

    // Only ADMIN and STAFF can update stations
    if (userRole !== "ADMIN" && userRole !== "STAFF") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if station exists
    const existingStation = await prisma.kitchenStation.findUnique({
      where: { id: params.id },
    });

    if (!existingStation) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 });
    }

    const body = await request.json();
    const { name, description, capacity, color, icon, isActive } = body;

    // If name is being updated, check for duplicates
    if (name && name.trim() !== existingStation.name) {
      const duplicateStation = await prisma.kitchenStation.findFirst({
        where: {
          name: name.trim(),
          restaurantId: existingStation.restaurantId,
          id: { not: params.id },
        },
      });

      if (duplicateStation) {
        return NextResponse.json(
          { error: "Station name already exists for this restaurant" },
          { status: 400 }
        );
      }
    }

    // Update station
    const updatedStation = await prisma.kitchenStation.update({
      where: { id: params.id },
      data: {
        ...(name && { name: name.trim() }),
        ...(description !== undefined && { description: description?.trim() || null }),
        ...(capacity !== undefined && { capacity: capacity || null }),
        ...(color !== undefined && { color: color || null }),
        ...(icon !== undefined && { icon: icon || null }),
        ...(isActive !== undefined && { isActive }),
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

    return NextResponse.json({ station: updatedStation });
  } catch (error: any) {
    console.error("Error updating kitchen station:", error);

    // Handle Prisma unique constraint error
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "Station name already exists for this restaurant" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      { error: "Failed to update kitchen station" },
      { status: 500 }
    );
  }
}

// DELETE /api/kitchen/stations/[id] - Delete station
export async function DELETE(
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

    // Only ADMIN can delete stations
    if (userRole !== "ADMIN") {
      return NextResponse.json({ error: "Forbidden" }, { status: 403 });
    }

    // Check if station exists
    const existingStation = await prisma.kitchenStation.findUnique({
      where: { id: params.id },
    });

    if (!existingStation) {
      return NextResponse.json({ error: "Station not found" }, { status: 404 });
    }

    // Delete station (cascade will delete MenuItemStation mappings)
    await prisma.kitchenStation.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Station deleted successfully" });
  } catch (error) {
    console.error("Error deleting kitchen station:", error);
    return NextResponse.json(
      { error: "Failed to delete kitchen station" },
      { status: 500 }
    );
  }
}

