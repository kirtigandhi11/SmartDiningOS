/**
 * Haptic Feedback Utilities
 * Provides vibration feedback for critical order status changes
 */

export type HapticType = "light" | "medium" | "heavy" | "success" | "warning" | "error";

/**
 * Check if device supports haptic feedback
 */
export function supportsHaptics(): boolean {
  if (typeof window === "undefined") return false;
  return "vibrate" in navigator;
}

/**
 * Trigger haptic feedback
 * @param type Type of haptic feedback
 */
export function triggerHaptic(type: HapticType = "medium"): void {
  if (!supportsHaptics()) {
    return;
  }

  const patterns: Record<HapticType, number | number[]> = {
    light: 10,
    medium: 20,
    heavy: 50,
    success: [10, 50, 10], // Short-long-short pattern
    warning: [20, 30, 20], // Medium pattern
    error: [50, 100, 50], // Strong pattern
  };

  const pattern = patterns[type];
  navigator.vibrate(pattern);
}

/**
 * Trigger haptic for order status change
 */
export function triggerOrderStatusHaptic(status: string): void {
  const statusHaptics: Record<string, HapticType> = {
    CONFIRMED: "light",
    PREPARING: "medium",
    READY: "success", // Strong positive feedback
    SERVED: "success",
    COMPLETED: "light",
    CANCELLED: "error",
  };

  const hapticType = statusHaptics[status] || "medium";
  triggerHaptic(hapticType);
}

/**
 * Trigger haptic for critical updates
 */
export function triggerCriticalUpdateHaptic(): void {
  triggerHaptic("heavy");
}

/**
 * Trigger haptic for new message
 */
export function triggerMessageHaptic(): void {
  triggerHaptic("light");
}

