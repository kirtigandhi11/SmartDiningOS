/**
 * Client-side Cart Sync Helper
 * Provides client-side functions for cart synchronization
 * Uses API routes instead of direct Socket.io server imports
 */

/**
 * Sync cart via API (client-side only)
 * This calls an API route which then uses the server-side cart-sync service
 */
export async function syncCartViaAPI(userId: string, cartData: any): Promise<void> {
  try {
    await fetch("/api/cart/sync", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        userId,
        cartData,
      }),
    });
  } catch (error) {
    // Silently fail - cart sync is optional
    console.debug("Cart sync failed:", error);
  }
}

