import { NextRequest, NextResponse } from "next/server";
import { verifyMagicLink } from "@/core/services/magic-link.service";
import { createRefreshToken, generateAccessToken } from "@/core/services/refresh-token.service";
import { createOrUpdateFingerprint, extractDeviceInfo } from "@/core/services/session-fingerprint.service";
import { recordSuccessAttempt } from "@/core/services/rate-limit.service";

/**
 * POST /api/auth/magic-link/verify
 * Verifies magic link token and creates session
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token, email } = body;

    if (!token || !email) {
      return NextResponse.json(
        { error: "Token and email are required" },
        { status: 400 }
      );
    }

    // Verify magic link
    const result = await verifyMagicLink(token, email);
    if (!result) {
      return NextResponse.json(
        { error: "Invalid or expired magic link" },
        { status: 401 }
      );
    }

    // Extract IP and user agent
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Record successful attempt
    await recordSuccessAttempt(email, ipAddress, userAgent, result.userId);

    // Create session fingerprint
    try {
      const deviceInfo = extractDeviceInfo(userAgent);
      await createOrUpdateFingerprint(result.userId, ipAddress, userAgent, deviceInfo);
    } catch (error) {
      console.error("Failed to create fingerprint:", error);
    }

    // Generate tokens
    const accessToken = generateAccessToken(result.userId, "CUSTOMER"); // Default role, adjust as needed
    const refreshToken = await createRefreshToken(result.userId, ipAddress, userAgent);

    return NextResponse.json({
      success: true,
      accessToken,
      refreshToken,
      user: {
        id: result.userId,
        email: result.email,
      },
    });
  } catch (error) {
    console.error("Failed to verify magic link:", error);
    return NextResponse.json(
      { error: "Failed to verify magic link" },
      { status: 500 }
    );
  }
}

