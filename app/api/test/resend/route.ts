import { NextRequest, NextResponse } from "next/server";
import { Resend } from "resend";

// Lazy initialization to avoid build-time errors when API key is missing
function getResend() {
  const apiKey = process.env.RESEND_API_KEY;
  if (!apiKey) {
    throw new Error("RESEND_API_KEY is not configured");
  }
  return new Resend(apiKey);
}

/**
 * POST /api/test/resend
 * Test Resend email service
 */
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { to, subject, html } = body;

    if (!to) {
      return NextResponse.json(
        { error: "Email address (to) is required" },
        { status: 400 }
      );
    }

    const resend = getResend();
    const result = await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: to,
      subject: subject || "Test Email from SmartDiningOS",
      html: html || "<p>This is a test email from SmartDiningOS!</p>",
    });

    return NextResponse.json({
      success: true,
      message: "Email sent successfully",
      id: (result as any).id || (result as any).data?.id || "unknown",
      data: result.data,
    });
  } catch (error: any) {
    console.error("Resend test error:", error);
    return NextResponse.json(
      {
        error: "Failed to send email",
        details: error.message || "Unknown error",
      },
      { status: 500 }
    );
  }
}

/**
 * GET /api/test/resend
 * Simple test endpoint
 */
export async function GET() {
  return NextResponse.json({
    message: "Resend test endpoint",
    instructions: "POST to this endpoint with { to, subject?, html? }",
    example: {
      to: "your-email@example.com",
      subject: "Test Email",
      html: "<p>Test email content</p>",
    },
  });
}

