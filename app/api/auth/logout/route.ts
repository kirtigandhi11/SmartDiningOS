import { NextRequest, NextResponse } from "next/server";
import { getServerSession } from "next-auth";
import { authOptions } from "@/core/auth/config";
import { revokeRefreshToken, revokeAllRefreshTokens } from "@/core/services/refresh-token.service";
import { revokeAllFingerprints } from "@/core/services/session-fingerprint.service";

/**
 * POST /api/auth/logout
 * Logs out user and revokes tokens
 */
export async function POST(request: NextRequest) {
  try {
    const session = await getServerSession(authOptions);
    const body = await request.json();
    const { refreshToken, allDevices } = body;

    if (!session?.user?.id) {
      return NextResponse.json(
        { error: "Not authenticated" },
        { status: 401 }
      );
    }

    const userId = session.user.id;

    // Revoke refresh tokens
    if (allDevices) {
      // Logout from all devices
      await revokeAllRefreshTokens(userId);
      await revokeAllFingerprints(userId);
    } else if (refreshToken) {
      // Logout from specific device
      await revokeRefreshToken(refreshToken);
    } else {
      // Logout from current device (if refresh token provided in header)
      const token = request.headers.get("x-refresh-token");
      if (token) {
        await revokeRefreshToken(token);
      }
    }

    return NextResponse.json({
      success: true,
      message: allDevices ? "Logged out from all devices" : "Logged out successfully",
    });
  } catch (error) {
    console.error("Failed to logout:", error);
    return NextResponse.json(
      { error: "Failed to logout" },
      { status: 500 }
    );
  }
}

