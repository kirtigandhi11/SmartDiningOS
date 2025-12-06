import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateMenuItemSchema = z.object({
  name: z.string().min(1).max(100).optional(),
  description: z.string().max(500).optional(),
  price: z.number().positive().optional(),
  category: z.string().min(1).optional(),
  dietaryType: z.enum(["VEG", "NON_VEG", "VEGAN", "OTHER"]).optional(),
  image: z.string().url().optional().or(z.literal("")),
  available: z.boolean().optional(),
  preparationTime: z.number().int().positive().optional().nullable(), // Preparation time in minutes
});

// GET /api/menu/items/:id - Get single menu item
export async function GET(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: params.id },
      include: {
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    if (!menuItem) {
      return NextResponse.json(
        { error: "Menu item not found" },
        { status: 404 }
      );
    }

    return NextResponse.json(menuItem);
  } catch (error) {
    console.error("Error fetching menu item:", error);
    return NextResponse.json(
      { error: "Failed to fetch menu item" },
      { status: 500 }
    );
  }
}

// PUT /api/menu/items/:id - Update menu item (Admin only)
export async function PUT(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = updateMenuItemSchema.parse(body);

    // Prepare update data, excluding undefined values
    const updateData: any = {};
    if (validatedData.name !== undefined) updateData.name = validatedData.name;
    if (validatedData.description !== undefined) updateData.description = validatedData.description;
    if (validatedData.price !== undefined) updateData.price = validatedData.price;
    if (validatedData.category !== undefined) updateData.category = validatedData.category;
    if (validatedData.dietaryType !== undefined) updateData.dietaryType = validatedData.dietaryType;
    if (validatedData.available !== undefined) updateData.available = validatedData.available;
    if (validatedData.preparationTime !== undefined) updateData.preparationTime = validatedData.preparationTime;
    
    // Handle image field - empty string means null, undefined means don't update
    if (validatedData.image !== undefined) {
      updateData.image = validatedData.image === "" ? null : validatedData.image;
    }

    const menuItem = await prisma.menuItem.update({
      where: { id: params.id },
      data: updateData,
    });

    // Emit real-time update via Socket.io
    try {
      const { emitMenuItemUpdate, emitPriceUpdate, emitAvailabilityUpdate } = await import("@/lib/services/menu-socket");
      emitMenuItemUpdate(menuItem.restaurantId, menuItem);
      
      // Emit specific updates if price or availability changed
      if (validatedData.price !== undefined) {
        emitPriceUpdate(menuItem.restaurantId, menuItem.id, menuItem.price);
      }
      if (validatedData.available !== undefined) {
        emitAvailabilityUpdate(menuItem.restaurantId, menuItem.id, menuItem.available);
      }
    } catch (error) {
      // Socket.io not initialized, continue silently
      console.debug("Socket.io not available for menu update");
    }

    // Purge Cloudflare cache
    try {
      const { purgeMenuCache } = await import("@/lib/utils/cloudflare-cache");
      await purgeMenuCache();
    } catch (error) {
      console.error("Failed to purge cache:", error);
      // Don't fail the request if cache purge fails
    }

    return NextResponse.json(menuItem);
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    if ((error as any).code === "P2025") {
      return NextResponse.json(
        { error: "Menu item not found" },
        { status: 404 }
      );
    }

    console.error("Error updating menu item:", error);
    
    // Return more detailed error message
    const errorMessage = (error as any).message || "Failed to update menu item";
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}

// DELETE /api/menu/items/:id - Delete menu item (Admin only)
export async function DELETE(
  req: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    // Get menu item before deletion to emit event
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: params.id },
      select: { restaurantId: true },
    });

    await prisma.menuItem.delete({
      where: { id: params.id },
    });

    // Emit real-time deletion via Socket.io
    if (menuItem) {
      try {
        const { emitMenuItemDeleted } = await import("@/lib/services/menu-socket");
        emitMenuItemDeleted(menuItem.restaurantId, params.id);
      } catch (error) {
        // Socket.io not initialized, continue silently
        console.debug("Socket.io not available for menu deletion");
      }
    }

    // Purge Cloudflare cache
    try {
      const { purgeMenuCache } = await import("@/lib/utils/cloudflare-cache");
      await purgeMenuCache();
    } catch (error) {
      console.error("Failed to purge cache:", error);
      // Don't fail the request if cache purge fails
    }

    return NextResponse.json({ message: "Menu item deleted successfully" });
  } catch (error) {
    if ((error as any).code === "P2025") {
      return NextResponse.json(
        { error: "Menu item not found" },
        { status: 404 }
      );
    }

    console.error("Error deleting menu item:", error);
    return NextResponse.json(
      { error: "Failed to delete menu item" },
      { status: 500 }
    );
  }
}

