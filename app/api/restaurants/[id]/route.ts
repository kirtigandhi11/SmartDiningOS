import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const updateRestaurantSchema = z.object({
  name: z.string().min(1, "Restaurant name is required").optional(),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  logo: z.string().url("Invalid logo URL").optional().or(z.literal("")),
  settings: z
    .object({
      currency: z.string().optional(),
      timezone: z.string().optional(),
      taxRate: z.number().optional(),
      serviceCharge: z.number().optional(),
    })
    .optional(),
});

// GET /api/restaurants/[id] - Get single restaurant
export async function GET(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const restaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    return NextResponse.json({ restaurant });
  } catch (error: any) {
    console.error("Error fetching restaurant:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch restaurant",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// PUT /api/restaurants/[id] - Update restaurant (Admin only)
export async function PUT(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    const validatedData = updateRestaurantSchema.parse(body);

    // Check if restaurant exists
    const existingRestaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!existingRestaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // Clean up empty strings to null
    const updateData: any = {};
    if (validatedData.name !== undefined) updateData.name = validatedData.name;
    if (validatedData.address !== undefined) updateData.address = validatedData.address || null;
    if (validatedData.phone !== undefined) updateData.phone = validatedData.phone || null;
    if (validatedData.email !== undefined) {
      updateData.email = validatedData.email && validatedData.email !== "" ? validatedData.email : null;
    }
    if (validatedData.logo !== undefined) {
      updateData.logo = validatedData.logo && validatedData.logo !== "" ? validatedData.logo : null;
    }
    if (validatedData.settings !== undefined) {
      updateData.settings = validatedData.settings || null;
    }

    const restaurant = await prisma.restaurant.update({
      where: { id: params.id },
      data: updateData,
    });

    return NextResponse.json({ restaurant });
  } catch (error: any) {
    console.error("Error updating restaurant:", error);

    // Handle validation errors
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        {
          error: "Validation failed",
          details: error.issues.map((e: any) => `${e.path.join(".")}: ${e.message}`),
        },
        { status: 400 }
      );
    }

    // Handle Prisma errors
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A restaurant with this information already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to update restaurant",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// DELETE /api/restaurants/[id] - Delete restaurant (Admin only)
export async function DELETE(
  request: NextRequest,
  { params }: { params: { id: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    // Check if restaurant exists
    const restaurant = await prisma.restaurant.findUnique({
      where: { id: params.id },
    });

    if (!restaurant) {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // Delete restaurant (cascade will handle related data)
    await prisma.restaurant.delete({
      where: { id: params.id },
    });

    return NextResponse.json({ message: "Restaurant deleted successfully" });
  } catch (error: any) {
    console.error("Error deleting restaurant:", error);

    // Handle Prisma errors
    if (error.code === "P2025") {
      return NextResponse.json({ error: "Restaurant not found" }, { status: 404 });
    }

    // Handle foreign key constraint errors
    if (error.code === "P2003") {
      return NextResponse.json(
        {
          error: "Cannot delete restaurant. Please remove all associated data first (menu items, tables, orders).",
        },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to delete restaurant",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

