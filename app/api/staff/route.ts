import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/utils/api-response";

/**
 * GET /api/staff
 * Get all staff members (Admin only)
 */
export async function GET(request: NextRequest) {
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
    const restaurantId = searchParams.get("restaurantId");

    const where: any = {};
    if (restaurantId) {
      where.restaurantId = restaurantId;
    }

    const staff = await prisma.staff.findMany({
      where,
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
        restaurant: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    return jsonResponse(staff);
  } catch (error) {
    console.error("Error fetching staff:", error);
    return errorResponse("Failed to fetch staff", 500);
  }
}

