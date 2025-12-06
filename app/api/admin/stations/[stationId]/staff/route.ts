import { NextRequest } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { prisma } from "@/lib/prisma";
import { jsonResponse, errorResponse } from "@/lib/utils/api-response";
import { z } from "zod";

const assignStaffSchema = z.object({
  staffId: z.string().cuid(),
  role: z.string().optional(),
});

/**
 * POST /api/admin/stations/[stationId]/staff
 * Admin assigns staff to a kitchen station
 */
export async function POST(
  request: NextRequest,
  { params }: { params: { stationId: string } }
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
    const { staffId, role } = assignStaffSchema.parse(body);

    // Verify station exists
    const station = await prisma.kitchenStation.findUnique({
      where: { id: params.stationId },
    });

    if (!station) {
      return errorResponse("Kitchen station not found", 404);
    }

    // Verify staff exists and belongs to same restaurant
    const staff = await prisma.staff.findUnique({
      where: { userId: staffId },
      include: {
        user: {
          select: {
            id: true,
            name: true,
            email: true,
          },
        },
      },
    });

    if (!staff) {
      return errorResponse("Staff member not found", 404);
    }

    if (staff.restaurantId !== station.restaurantId) {
      return errorResponse("Staff does not belong to station's restaurant", 400);
    }

    // Check if already assigned
    const existingAssignment = await prisma.stationStaff.findUnique({
      where: {
        stationId_staffId: {
          stationId: params.stationId,
          staffId: staffId,
        },
      },
    });

    if (existingAssignment) {
      // Update existing assignment
      const updated = await prisma.stationStaff.update({
        where: { id: existingAssignment.id },
        data: {
          role: role || existingAssignment.role,
          isActive: true,
          assignedBy: (session.user as any)?.id,
        },
        include: {
          station: {
            select: {
              id: true,
              name: true,
            },
          },
        },
      });

      return jsonResponse({
        success: true,
        message: "Staff assignment updated",
        assignment: updated,
      });
    }

    // Create new assignment
    const assignment = await prisma.stationStaff.create({
      data: {
        stationId: params.stationId,
        staffId: staffId,
        role: role || "staff",
        assignedBy: (session.user as any)?.id,
      },
      include: {
        station: {
          select: {
            id: true,
            name: true,
          },
        },
      },
    });

    return jsonResponse({
      success: true,
      message: "Staff assigned to station",
      assignment,
    });
  } catch (error) {
    if (error instanceof z.ZodError) {
      return errorResponse("Invalid request data", 400);
    }
    console.error("Error assigning staff to station:", error);
    return errorResponse("Failed to assign staff to station", 500);
  }
}

/**
 * GET /api/admin/stations/[stationId]/staff
 * Get all staff assigned to a station
 */
export async function GET(
  request: NextRequest,
  { params }: { params: { stationId: string } }
) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return errorResponse("Unauthorized", 401);
    }

    const userRole = (session.user as any)?.role;
    if (userRole !== "ADMIN" && userRole !== "KITCHEN") {
      return errorResponse("Forbidden", 403);
    }

    const assignments = await prisma.stationStaff.findMany({
      where: {
        stationId: params.stationId,
        isActive: true,
      },
      include: {
        station: {
          select: {
            id: true,
            name: true,
          },
        },
      },
      orderBy: {
        assignedAt: "desc",
      },
    });

    // Get staff details
    const staffDetails = await Promise.all(
      assignments.map(async (assignment) => {
        const staff = await prisma.staff.findUnique({
          where: { userId: assignment.staffId },
          include: {
            user: {
              select: {
                id: true,
                name: true,
                email: true,
              },
            },
          },
        });
        return {
          ...assignment,
          staff: staff ? {
            id: staff.id,
            userId: staff.userId,
            name: staff.user.name,
            email: staff.user.email,
            position: staff.position,
          } : null,
        };
      })
    );

    return jsonResponse({
      staff: staffDetails,
    });
  } catch (error) {
    console.error("Error fetching station staff:", error);
    return errorResponse("Failed to fetch station staff", 500);
  }
}

/**
 * DELETE /api/admin/stations/[stationId]/staff
 * Remove staff assignment from a station
 */
export async function DELETE(
  request: NextRequest,
  { params }: { params: { stationId: string } }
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
    const staffId = searchParams.get("staffId");

    if (!staffId) {
      return errorResponse("staffId is required", 400);
    }

    const assignment = await prisma.stationStaff.findUnique({
      where: {
        stationId_staffId: {
          stationId: params.stationId,
          staffId: staffId,
        },
      },
    });

    if (!assignment) {
      return errorResponse("Assignment not found", 404);
    }

    // Soft delete by setting isActive to false
    await prisma.stationStaff.update({
      where: { id: assignment.id },
      data: {
        isActive: false,
      },
    });

    return jsonResponse({
      success: true,
      message: "Staff assignment removed",
    });
  } catch (error) {
    console.error("Error removing staff assignment:", error);
    return errorResponse("Failed to remove staff assignment", 500);
  }
}

