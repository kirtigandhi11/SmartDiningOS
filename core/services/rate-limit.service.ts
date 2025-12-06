/**
 * Rate limiting service for authentication attempts
 * Implements: 5 failed attempts → 15-minute lockout
 */

import { prisma } from "@/lib/prisma";
import { createFingerprint } from "./encryption.service";

const MAX_ATTEMPTS = 5;
const LOCKOUT_DURATION_MINUTES = 15;
const LOCKOUT_DURATION_MS = LOCKOUT_DURATION_MINUTES * 60 * 1000;

export interface RateLimitResult {
  allowed: boolean;
  remainingAttempts: number;
  lockedUntil: Date | null;
  message?: string;
}

/**
 * Checks if authentication attempt is allowed
 * @param identifier Email or phone number
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @returns Rate limit result
 */
export async function checkRateLimit(
  identifier: string,
  ipAddress: string,
  userAgent?: string
): Promise<RateLimitResult> {
  try {
    // Find or create auth attempt record
    const fingerprint = createFingerprint(ipAddress, userAgent || "");
    const existingAttempt = await prisma.authAttempt.findFirst({
      where: {
        identifier,
        ipAddress,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // Check if currently locked
    if (existingAttempt?.lockedUntil) {
      const now = new Date();
      if (existingAttempt.lockedUntil > now) {
        const minutesRemaining = Math.ceil(
          (existingAttempt.lockedUntil.getTime() - now.getTime()) / 60000
        );
        return {
          allowed: false,
          remainingAttempts: 0,
          lockedUntil: existingAttempt.lockedUntil,
          message: `Account locked. Try again in ${minutesRemaining} minute(s).`,
        };
      }
      // Lockout expired, reset
      await prisma.authAttempt.update({
        where: { id: existingAttempt.id },
        data: {
          attemptCount: 0,
          lockedUntil: null,
        },
      });
    }

    // Check attempt count
    const attemptCount = existingAttempt?.attemptCount || 0;
    const remainingAttempts = Math.max(0, MAX_ATTEMPTS - attemptCount);

    if (attemptCount >= MAX_ATTEMPTS && existingAttempt) {
      // Lock the account
      const lockedUntil = new Date(Date.now() + LOCKOUT_DURATION_MS);
      await prisma.authAttempt.update({
        where: { id: existingAttempt.id },
        data: {
          lockedUntil,
        },
      });

      return {
        allowed: false,
        remainingAttempts: 0,
        lockedUntil,
        message: `Too many failed attempts. Account locked for ${LOCKOUT_DURATION_MINUTES} minutes.`,
      };
    }

    return {
      allowed: true,
      remainingAttempts,
      lockedUntil: null,
    };
  } catch (error) {
    console.error("Rate limit check error:", error);
    // Fail open for availability, but log the error
    return {
      allowed: true,
      remainingAttempts: MAX_ATTEMPTS,
      lockedUntil: null,
    };
  }
}

/**
 * Records a failed authentication attempt
 * @param identifier Email or phone number
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @param userId Optional user ID if known
 */
export async function recordFailedAttempt(
  identifier: string,
  ipAddress: string,
  userAgent?: string,
  userId?: string
): Promise<void> {
  try {
    const existingAttempt = await prisma.authAttempt.findFirst({
      where: {
        identifier,
        ipAddress,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    const attemptCount = (existingAttempt?.attemptCount || 0) + 1;
    const lockedUntil =
      attemptCount >= MAX_ATTEMPTS
        ? new Date(Date.now() + LOCKOUT_DURATION_MS)
        : null;

    if (existingAttempt) {
      await prisma.authAttempt.update({
        where: { id: existingAttempt.id },
        data: {
          attemptCount,
          lockedUntil,
          success: false,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.authAttempt.create({
        data: {
          identifier,
          ipAddress,
          userAgent: userAgent || null,
          attemptCount,
          lockedUntil,
          success: false,
          userId: userId || null,
        },
      });
    }
  } catch (error) {
    console.error("Failed to record auth attempt:", error);
  }
}

/**
 * Records a successful authentication attempt
 * Resets the attempt counter
 * @param identifier Email or phone number
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @param userId User ID
 */
export async function recordSuccessAttempt(
  identifier: string,
  ipAddress: string,
  userAgent?: string,
  userId?: string
): Promise<void> {
  try {
    const existingAttempt = await prisma.authAttempt.findFirst({
      where: {
        identifier,
        ipAddress,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    if (existingAttempt) {
      await prisma.authAttempt.update({
        where: { id: existingAttempt.id },
        data: {
          success: true,
          attemptCount: 0,
          lockedUntil: null,
          userId: userId || existingAttempt.userId,
          updatedAt: new Date(),
        },
      });
    } else {
      await prisma.authAttempt.create({
        data: {
          identifier,
          ipAddress,
          userAgent: userAgent || null,
          success: true,
          attemptCount: 0,
          userId: userId || null,
        },
      });
    }
  } catch (error) {
    console.error("Failed to record success attempt:", error);
  }
}

/**
 * Cleans up old auth attempt records (older than 24 hours)
 */
export async function cleanupOldAttempts(): Promise<void> {
  try {
    const oneDayAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
    await prisma.authAttempt.deleteMany({
      where: {
        createdAt: {
          lt: oneDayAgo,
        },
        lockedUntil: null, // Only delete non-locked attempts
      },
    });
  } catch (error) {
    console.error("Failed to cleanup old attempts:", error);
  }
}

