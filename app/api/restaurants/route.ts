import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { z } from "zod";

const restaurantSchema = z.object({
  name: z.string().min(1, "Restaurant name is required"),
  address: z.string().optional(),
  phone: z.string().optional(),
  email: z.string().email("Invalid email address").optional().or(z.literal("")),
  logo: z.string().url("Invalid logo URL").optional().or(z.literal("")),
  settings: z
    .object({
      currency: z.string().optional(),
      timezone: z.string().optional(),
    })
    .optional(),
});

// GET /api/restaurants - Get all restaurants (Admin only)
export async function GET(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const restaurants = await prisma.restaurant.findMany({
      orderBy: {
        createdAt: "desc",
      },
    });

    return NextResponse.json({ restaurants });
  } catch (error: any) {
    console.error("Error fetching restaurants:", error);
    return NextResponse.json(
      {
        error: "Failed to fetch restaurants",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

// POST /api/restaurants - Create a new restaurant (Admin only)
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session || (session.user as any)?.role !== "ADMIN") {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = await request.json();
    
    // Validate input
    const validatedData = restaurantSchema.parse(body);

    // Clean up empty strings to null
    const restaurantData: any = {
      name: validatedData.name,
      address: validatedData.address || null,
      phone: validatedData.phone || null,
      email: validatedData.email && validatedData.email !== "" ? validatedData.email : null,
      logo: validatedData.logo && validatedData.logo !== "" ? validatedData.logo : null,
      settings: validatedData.settings || null,
    };

    const restaurant = await prisma.restaurant.create({
      data: restaurantData,
    });

    return NextResponse.json(
      { restaurant },
      { status: 201 }
    );
  } catch (error: any) {
    console.error("Error creating restaurant:", error);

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
    if (error.code === "P2002") {
      return NextResponse.json(
        { error: "A restaurant with this information already exists" },
        { status: 400 }
      );
    }

    return NextResponse.json(
      {
        error: "Failed to create restaurant",
        details: process.env.NODE_ENV === "development" ? error.message : undefined,
      },
      { status: 500 }
    );
  }
}

