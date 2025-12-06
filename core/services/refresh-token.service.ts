/**
 * JWT Refresh Token Service
 * Implements token rotation for enhanced security
 */

import { prisma } from "@/lib/prisma";
import { generateSecureToken } from "./encryption.service";
import jwt from "jsonwebtoken";

const REFRESH_TOKEN_EXPIRY_DAYS = 30;
const REFRESH_TOKEN_EXPIRY_MS = REFRESH_TOKEN_EXPIRY_DAYS * 24 * 60 * 60 * 1000;
const ACCESS_TOKEN_EXPIRY_MINUTES = 15;
const ACCESS_TOKEN_EXPIRY_MS = ACCESS_TOKEN_EXPIRY_MINUTES * 60 * 1000;

/**
 * Generates access token (short-lived JWT)
 */
export function generateAccessToken(userId: string, role: string): string {
  const secret = process.env.JWT_SECRET || process.env.NEXTAUTH_SECRET;
  if (!secret) {
    throw new Error("JWT_SECRET or NEXTAUTH_SECRET must be set");
  }

  return jwt.sign(
    {
      sub: userId,
      role,
      type: "access",
    },
    secret,
    {
      expiresIn: `${ACCESS_TOKEN_EXPIRY_MINUTES}m`,
    }
  );
}

/**
 * Creates a refresh token and stores it in database
 * @param userId User ID
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @returns Refresh token string
 */
export async function createRefreshToken(
  userId: string,
  ipAddress?: string,
  userAgent?: string
): Promise<string> {
  const token = generateSecureToken(64); // 512-bit token
  const expiresAt = new Date(Date.now() + REFRESH_TOKEN_EXPIRY_MS);

  await prisma.refreshToken.create({
    data: {
      token,
      userId,
      expiresAt,
      ipAddress: ipAddress || null,
      userAgent: userAgent || null,
    },
  });

  return token;
}

/**
 * Verifies and rotates refresh token
 * Implements token rotation: old token is revoked, new token is issued
 * @param refreshToken Refresh token string
 * @param ipAddress IP address (for validation)
 * @param userAgent User agent string (for validation)
 * @returns New access token and refresh token
 */
export async function rotateRefreshToken(
  refreshToken: string,
  ipAddress?: string,
  userAgent?: string
): Promise<{ accessToken: string; refreshToken: string; userId: string; role: string } | null> {
  try {
    // Find token in database
    const tokenRecord = await prisma.refreshToken.findUnique({
      where: { token: refreshToken },
      include: { user: true },
    });

    // Validate token
    if (!tokenRecord) {
      return null;
    }

    if (tokenRecord.revoked) {
      return null;
    }

    if (tokenRecord.expiresAt < new Date()) {
      return null;
    }

    // Optional: Validate IP and user agent (can be relaxed for mobile apps)
    // if (ipAddress && tokenRecord.ipAddress && tokenRecord.ipAddress !== ipAddress) {
    //   console.warn("IP address mismatch for refresh token");
    // }

    const user = tokenRecord.user;
    if (!user) {
      return null;
    }

    // Revoke old token
    await prisma.refreshToken.update({
      where: { id: tokenRecord.id },
      data: {
        revoked: true,
        revokedAt: new Date(),
      },
    });

    // Generate new tokens
    const newRefreshToken = await createRefreshToken(
      user.id,
      ipAddress || tokenRecord.ipAddress || undefined,
      userAgent || tokenRecord.userAgent || undefined
    );
    const accessToken = generateAccessToken(user.id, user.role);

    return {
      accessToken,
      refreshToken: newRefreshToken,
      userId: user.id,
      role: user.role,
    };
  } catch (error) {
    console.error("Failed to rotate refresh token:", error);
    return null;
  }
}

/**
 * Revokes a refresh token
 * @param refreshToken Refresh token string
 */
export async function revokeRefreshToken(refreshToken: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      token: refreshToken,
      revoked: false,
    },
    data: {
      revoked: true,
      revokedAt: new Date(),
    },
  });
}

/**
 * Revokes all refresh tokens for a user (logout all devices)
 * @param userId User ID
 */
export async function revokeAllRefreshTokens(userId: string): Promise<void> {
  await prisma.refreshToken.updateMany({
    where: {
      userId,
      revoked: false,
    },
    data: {
      revoked: true,
      revokedAt: new Date(),
    },
  });
}

/**
 * Cleans up expired refresh tokens
 */
export async function cleanupExpiredRefreshTokens(): Promise<void> {
  try {
    const expired = new Date();
    await prisma.refreshToken.deleteMany({
      where: {
        expiresAt: {
          lt: expired,
        },
      },
    });
  } catch (error) {
    console.error("Failed to cleanup expired refresh tokens:", error);
  }
}

/**
 * Gets all active refresh tokens for a user
 */
export async function getUserRefreshTokens(userId: string) {
  return prisma.refreshToken.findMany({
    where: {
      userId,
      revoked: false,
      expiresAt: {
        gt: new Date(),
      },
    },
    orderBy: {
      createdAt: "desc",
    },
  });
}

