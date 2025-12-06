/**
 * Magic link authentication service
 * Uses Resend email service for passwordless login
 */

import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "./encryption.service";
import { Resend } from "resend";

const TOKEN_EXPIRY_MINUTES = 15;
const TOKEN_EXPIRY_MS = TOKEN_EXPIRY_MINUTES * 60 * 1000;

// Initialize Resend client (if API key is provided)
const resend = process.env.RESEND_API_KEY ? new Resend(process.env.RESEND_API_KEY) : null;

/**
 * Generates and sends magic link email
 * @param email Email address
 * @param ipAddress IP address (for security tracking)
 * @param userAgent User agent string
 * @returns Token ID (for verification)
 */
export async function sendMagicLink(
  email: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ tokenId: string; expiresAt: Date }> {
  try {
    // Check if user exists
    const user = await prisma.user.findUnique({
      where: { email },
    });

    // Generate secure token
    const token = generateSecureToken(32);
    const expiresAt = new Date(Date.now() + TOKEN_EXPIRY_MS);

    // Create magic link token
    const magicLink = await prisma.magicLinkToken.create({
      data: {
        token,
        email,
        userId: user?.id || null,
        expiresAt,
        ipAddress: ipAddress || null,
        userAgent: userAgent || null,
      },
    });

    // Generate magic link URL
    const baseUrl = process.env.NEXTAUTH_URL || process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const magicLinkUrl = `${baseUrl}/auth/magic-link/verify?token=${token}&email=${encodeURIComponent(email)}`;

    // Send email via Resend
    if (!resend) {
      throw new Error("Resend API key not configured. Please set RESEND_API_KEY in environment variables.");
    }

    await resend.emails.send({
      from: process.env.RESEND_FROM_EMAIL || "onboarding@resend.dev",
      to: email,
      subject: "Sign in to SmartDiningOS",
      html: generateMagicLinkEmail(magicLinkUrl, TOKEN_EXPIRY_MINUTES),
    });

    return {
      tokenId: magicLink.id,
      expiresAt,
    };
  } catch (error) {
    console.error("Failed to send magic link:", error);
    throw new Error("Failed to send magic link email");
  }
}

/**
 * Verifies magic link token
 * @param token Magic link token
 * @param email Email address
 * @returns User ID if valid, null otherwise
 */
export async function verifyMagicLink(
  token: string,
  email: string
): Promise<{ userId: string; email: string } | null> {
  try {
    const magicLink = await prisma.magicLinkToken.findUnique({
      where: { token },
      include: { user: true },
    });

    // Check if token exists
    if (!magicLink) {
      return null;
    }

    // Check if email matches
    if (magicLink.email !== email) {
      return null;
    }

    // Check if already used
    if (magicLink.used) {
      return null;
    }

    // Check if expired
    if (magicLink.expiresAt < new Date()) {
      return null;
    }

    // Mark as used
    await prisma.magicLinkToken.update({
      where: { id: magicLink.id },
      data: {
        used: true,
        usedAt: new Date(),
      },
    });

    // If user exists, return user ID
    if (magicLink.userId && magicLink.user) {
      return {
        userId: magicLink.userId,
        email: magicLink.email,
      };
    }

    // If user doesn't exist, create one
    // This enables passwordless signup
    const newUser = await prisma.user.create({
      data: {
        email: magicLink.email,
        emailVerified: new Date(),
        role: "CUSTOMER",
      },
    });

    // Update magic link with user ID
    await prisma.magicLinkToken.update({
      where: { id: magicLink.id },
      data: {
        userId: newUser.id,
      },
    });

    return {
      userId: newUser.id,
      email: newUser.email!,
    };
  } catch (error) {
    console.error("Failed to verify magic link:", error);
    return null;
  }
}

/**
 * Generates magic link email HTML template
 */
function generateMagicLinkEmail(link: string, expiryMinutes: number): string {
  return `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <meta name="viewport" content="width=device-width, initial-scale=1">
        <title>Sign in to SmartDiningOS</title>
      </head>
      <body style="font-family: Arial, sans-serif; line-height: 1.6; color: #333; max-width: 600px; margin: 0 auto; padding: 20px;">
        <div style="background: linear-gradient(135deg, #667eea 0%, #764ba2 100%); padding: 30px; text-align: center; border-radius: 10px 10px 0 0;">
          <h1 style="color: white; margin: 0;">SmartDiningOS</h1>
        </div>
        <div style="background: #f9f9f9; padding: 30px; border-radius: 0 0 10px 10px;">
          <h2 style="color: #333; margin-top: 0;">Sign in to your account</h2>
          <p>Click the button below to sign in to your SmartDiningOS account. This link will expire in ${expiryMinutes} minutes.</p>
          <div style="text-align: center; margin: 30px 0;">
            <a href="${link}" style="background: #667eea; color: white; padding: 12px 30px; text-decoration: none; border-radius: 5px; display: inline-block; font-weight: bold;">Sign In</a>
          </div>
          <p style="font-size: 12px; color: #666; margin-top: 30px;">
            If the button doesn't work, copy and paste this link into your browser:<br>
            <a href="${link}" style="color: #667eea; word-break: break-all;">${link}</a>
          </p>
          <p style="font-size: 12px; color: #999; margin-top: 20px;">
            If you didn't request this link, you can safely ignore this email.
          </p>
        </div>
      </body>
    </html>
  `;
}

/**
 * Cleans up expired magic link tokens
 */
export async function cleanupExpiredMagicLinks(): Promise<void> {
  try {
    const expired = new Date();
    await prisma.magicLinkToken.deleteMany({
      where: {
        expiresAt: {
          lt: expired,
        },
        used: false,
      },
    });
  } catch (error) {
    console.error("Failed to cleanup expired magic links:", error);
  }
}

