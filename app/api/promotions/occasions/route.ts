import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { detectCustomerOccasions, getTodayOccasion } from "@/core/services/occasion-detection.service";

export async function GET(req: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    if (!session?.user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const userId = (session.user as any).id;
    const occasions = await detectCustomerOccasions(userId);
    const todayOccasion = await getTodayOccasion(userId);

    return NextResponse.json({
      occasions,
      todayOccasion,
    });
  } catch (error) {
    console.error("Error fetching occasions:", error);
    return NextResponse.json(
      { error: "Failed to fetch occasions" },
      { status: 500 }
    );
  }
}

