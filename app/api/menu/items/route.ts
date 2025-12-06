import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

// Validation schema
const createMenuItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.number().positive("Price must be positive"),
  category: z.string().min(1, "Category is required"),
  dietaryType: z.enum(["VEG", "NON_VEG", "VEGAN", "OTHER"]).default("OTHER"),
  image: z.string().url().optional().or(z.literal("")),
  available: z.boolean().default(true),
  preparationTime: z.number().int().positive().optional(), // Preparation time in minutes
  restaurantId: z.string().cuid(),
});

// GET /api/menu/items - List all menu items
export async function GET(req: NextRequest) {
  try {
    const searchParams = req.nextUrl.searchParams;
    const restaurantId = searchParams.get("restaurantId");
    const category = searchParams.get("category");
    const dietaryType = searchParams.get("dietaryType");
    const available = searchParams.get("available");
    const page = parseInt(searchParams.get("page") || "1");
    const limit = parseInt(searchParams.get("limit") || "20");

    const where: any = {};
    
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }
    
    if (category && category !== "all") {
      where.category = category;
    }
    
    if (dietaryType && dietaryType !== "all") {
      where.dietaryType = dietaryType;
    }
    
    if (available !== null) {
      where.available = available === "true";
    }

    const [items, total] = await Promise.all([
      prisma.menuItem.findMany({
        where,
        skip: (page - 1) * limit,
        take: limit,
        orderBy: { createdAt: "desc" },
      }),
      prisma.menuItem.count({ where }),
    ]);

    return NextResponse.json({
      items,
      total,
      page,
      limit,
      totalPages: Math.ceil(total / limit),
    });
  } catch (error) {
    console.error("Error fetching menu items:", error);
    return NextResponse.json(
      { error: "Failed to fetch menu items" },
      { status: 500 }
    );
  }
}

// POST /api/menu/items - Create menu item (Admin only)
export async function POST(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);

    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json(
        { error: "Unauthorized" },
        { status: 401 }
      );
    }

    const body = await req.json();
    const validatedData = createMenuItemSchema.parse(body);

    // Prepare create data
    const createData: any = {
      name: validatedData.name,
      price: validatedData.price,
      category: validatedData.category,
      dietaryType: validatedData.dietaryType || "OTHER",
      available: validatedData.available ?? true,
      restaurantId: validatedData.restaurantId,
    };

    // Only include optional fields if they have values
    if (validatedData.description) {
      createData.description = validatedData.description;
    }
    if (validatedData.image) {
      createData.image = validatedData.image;
    }
    if (validatedData.preparationTime) {
      createData.preparationTime = validatedData.preparationTime;
    }

    const menuItem = await prisma.menuItem.create({
      data: createData,
    });

    // Emit real-time update via Socket.io
    try {
      const { emitMenuItemUpdate } = await import("@/lib/services/menu-socket");
      emitMenuItemUpdate(validatedData.restaurantId, menuItem);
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

    return NextResponse.json(menuItem, { status: 201 });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return NextResponse.json(
        { error: "Validation error", details: error.issues },
        { status: 400 }
      );
    }

    console.error("Error creating menu item:", error);
    
    // Return more detailed error message
    const errorMessage = (error as any).message || "Failed to create menu item";
    return NextResponse.json(
      { 
        error: errorMessage,
        details: process.env.NODE_ENV === "development" ? String(error) : undefined
      },
      { status: 500 }
    );
  }
}

