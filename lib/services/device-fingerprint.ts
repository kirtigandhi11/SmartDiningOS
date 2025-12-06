/**
 * Device Fingerprinting Service
 * Generates unique device fingerprints for fraud prevention
 */

export interface DeviceFingerprint {
  fingerprint: string;
  userAgent: string;
  screenResolution: string;
  timezone: string;
  language: string;
  platform: string;
  cookieEnabled: boolean;
  doNotTrack: string | null;
  hardwareConcurrency: number;
  deviceMemory: number | null;
  timestamp: number;
}

/**
 * Generate device fingerprint
 */
export function generateDeviceFingerprint(): DeviceFingerprint {
  const fingerprint: DeviceFingerprint = {
    fingerprint: "",
    userAgent: typeof navigator !== "undefined" ? navigator.userAgent : "",
    screenResolution: typeof screen !== "undefined" 
      ? `${screen.width}x${screen.height}` 
      : "unknown",
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    language: typeof navigator !== "undefined" ? navigator.language : "en",
    platform: typeof navigator !== "undefined" ? navigator.platform : "unknown",
    cookieEnabled: typeof navigator !== "undefined" ? navigator.cookieEnabled : false,
    doNotTrack: typeof navigator !== "undefined" ? navigator.doNotTrack : null,
    hardwareConcurrency: typeof navigator !== "undefined" 
      ? (navigator as any).hardwareConcurrency || 0 
      : 0,
    deviceMemory: typeof navigator !== "undefined" 
      ? (navigator as any).deviceMemory || null 
      : null,
    timestamp: Date.now(),
  };

  // Generate fingerprint hash
  const fingerprintString = [
    fingerprint.userAgent,
    fingerprint.screenResolution,
    fingerprint.timezone,
    fingerprint.language,
    fingerprint.platform,
    fingerprint.cookieEnabled,
    fingerprint.doNotTrack,
    fingerprint.hardwareConcurrency,
    fingerprint.deviceMemory,
  ].join("|");

  fingerprint.fingerprint = hashString(fingerprintString);

  return fingerprint;
}

/**
 * Simple hash function for fingerprint
 */
function hashString(str: string): string {
  let hash = 0;
  for (let i = 0; i < str.length; i++) {
    const char = str.charCodeAt(i);
    hash = ((hash << 5) - hash) + char;
    hash = hash & hash; // Convert to 32-bit integer
  }
  return Math.abs(hash).toString(36);
}

/**
 * Store fingerprint in localStorage
 */
export function storeDeviceFingerprint(): string {
  if (typeof window === "undefined") {
    return "";
  }

  const fingerprint = generateDeviceFingerprint();
  localStorage.setItem("device-fingerprint", fingerprint.fingerprint);
  localStorage.setItem("device-fingerprint-data", JSON.stringify(fingerprint));
  
  return fingerprint.fingerprint;
}

/**
 * Get stored fingerprint
 */
export function getStoredFingerprint(): string | null {
  if (typeof window === "undefined") {
    return null;
  }

  return localStorage.getItem("device-fingerprint");
}

/**
 * Validate fingerprint consistency
 */
export function validateFingerprint(storedFingerprint: string): boolean {
  const currentFingerprint = generateDeviceFingerprint();
  return currentFingerprint.fingerprint === storedFingerprint;
}

