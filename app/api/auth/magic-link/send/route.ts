import { NextRequest, NextResponse } from "next/server";
import { sendMagicLink } from "@/core/services/magic-link.service";
import { checkRateLimit, recordFailedAttempt } from "@/core/services/rate-limit.service";

/**
 * POST /api/auth/magic-link/send
 * Sends a magic link email
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email || typeof email !== "string") {
      return NextResponse.json(
        { error: "Email is required" },
        { status: 400 }
      );
    }

    // Extract IP and user agent
    const ipAddress =
      request.headers.get("x-forwarded-for")?.split(",")[0] ||
      request.headers.get("x-real-ip") ||
      "unknown";
    const userAgent = request.headers.get("user-agent") || "unknown";

    // Check rate limit
    const rateLimit = await checkRateLimit(email, ipAddress, userAgent);
    if (!rateLimit.allowed) {
      return NextResponse.json(
        { error: rateLimit.message || "Too many requests. Please try again later." },
        { status: 429 }
      );
    }

    // Send magic link
    const result = await sendMagicLink(email, ipAddress, userAgent);

    return NextResponse.json({
      success: true,
      message: "Magic link sent to your email",
      expiresAt: result.expiresAt,
    });
  } catch (error) {
    console.error("Failed to send magic link:", error);
    return NextResponse.json(
      { error: "Failed to send magic link" },
      { status: 500 }
    );
  }
}

