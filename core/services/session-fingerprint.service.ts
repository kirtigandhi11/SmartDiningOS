/**
 * Session fingerprinting service
 * Tracks device + IP binding for enhanced security
 */

import { prisma } from "@/lib/prisma";
import { createFingerprint } from "./encryption.service";
import { Prisma } from "@prisma/client";

export interface DeviceInfo {
  platform?: string;
  browser?: string;
  device?: string;
  os?: string;
  screenResolution?: string;
  timezone?: string;
}

/**
 * Creates or updates session fingerprint
 * @param userId User ID
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @param deviceInfo Additional device information
 * @returns Fingerprint ID
 */
export async function createOrUpdateFingerprint(
  userId: string,
  ipAddress: string,
  userAgent: string,
  deviceInfo?: DeviceInfo
): Promise<string> {
  try {
    const fingerprint = createFingerprint(ipAddress, userAgent, deviceInfo);

    const existing = await prisma.sessionFingerprint.findUnique({
      where: {
        userId_fingerprint: {
          userId,
          fingerprint,
        },
      },
    });

    if (existing) {
      // Update last used time
      await prisma.sessionFingerprint.update({
        where: { id: existing.id },
        data: {
          lastUsedAt: new Date(),
          isActive: true,
          ipAddress,
          userAgent,
          deviceInfo: (deviceInfo as Prisma.InputJsonValue) || undefined,
        },
      });
      return existing.id;
    } else {
      // Create new fingerprint
      const newFingerprint = await prisma.sessionFingerprint.create({
        data: {
          userId,
          fingerprint,
          ipAddress,
          userAgent,
          deviceInfo: (deviceInfo as Prisma.InputJsonValue) || undefined,
          isActive: true,
        },
      });
      return newFingerprint.id;
    }
  } catch (error) {
    console.error("Failed to create/update fingerprint:", error);
    throw error;
  }
}

/**
 * Validates session fingerprint
 * @param userId User ID
 * @param ipAddress IP address
 * @param userAgent User agent string
 * @param deviceInfo Additional device information
 * @returns true if fingerprint matches, false otherwise
 */
export async function validateFingerprint(
  userId: string,
  ipAddress: string,
  userAgent: string,
  deviceInfo?: DeviceInfo
): Promise<boolean> {
  try {
    const fingerprint = createFingerprint(ipAddress, userAgent, deviceInfo);

    const existing = await prisma.sessionFingerprint.findUnique({
      where: {
        userId_fingerprint: {
          userId,
          fingerprint,
        },
      },
    });

    if (existing && existing.isActive) {
      // Update last used time
      await prisma.sessionFingerprint.update({
        where: { id: existing.id },
        data: {
          lastUsedAt: new Date(),
          ipAddress,
          userAgent,
        },
      });
      return true;
    }

    return false;
  } catch (error) {
    console.error("Failed to validate fingerprint:", error);
    return false; // Fail closed for security
  }
}

/**
 * Gets all active fingerprints for a user
 * @param userId User ID
 * @returns Array of active fingerprints
 */
export async function getUserFingerprints(userId: string) {
  return prisma.sessionFingerprint.findMany({
    where: {
      userId,
      isActive: true,
    },
    orderBy: {
      lastUsedAt: "desc",
    },
  });
}

/**
 * Revokes a fingerprint (logs out device)
 * @param userId User ID
 * @param fingerprintId Fingerprint ID to revoke
 */
export async function revokeFingerprint(
  userId: string,
  fingerprintId: string
): Promise<void> {
  await prisma.sessionFingerprint.updateMany({
    where: {
      id: fingerprintId,
      userId, // Ensure user owns this fingerprint
    },
    data: {
      isActive: false,
    },
  });
}

/**
 * Revokes all fingerprints for a user (logout all devices)
 * @param userId User ID
 */
export async function revokeAllFingerprints(userId: string): Promise<void> {
  await prisma.sessionFingerprint.updateMany({
    where: {
      userId,
    },
    data: {
      isActive: false,
    },
  });
}

/**
 * Extracts device info from user agent
 * @param userAgent User agent string
 * @returns Device info object
 */
export function extractDeviceInfo(userAgent: string): DeviceInfo {
  // Simple device info extraction
  // In production, consider using a library like 'ua-parser-js'
  const info: DeviceInfo = {};

  // Platform
  if (userAgent.includes("Windows")) info.platform = "Windows";
  else if (userAgent.includes("Mac")) info.platform = "Mac";
  else if (userAgent.includes("Linux")) info.platform = "Linux";
  else if (userAgent.includes("Android")) info.platform = "Android";
  else if (userAgent.includes("iOS")) info.platform = "iOS";

  // Browser
  if (userAgent.includes("Chrome")) info.browser = "Chrome";
  else if (userAgent.includes("Firefox")) info.browser = "Firefox";
  else if (userAgent.includes("Safari")) info.browser = "Safari";
  else if (userAgent.includes("Edge")) info.browser = "Edge";

  // Device
  if (userAgent.includes("Mobile")) info.device = "Mobile";
  else if (userAgent.includes("Tablet")) info.device = "Tablet";
  else info.device = "Desktop";

  return info;
}

