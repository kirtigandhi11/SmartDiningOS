/**
 * Firebase Cloud Messaging (FCM) Service (SERVER-ONLY)
 * Handles push notifications for order status updates
 * 
 * ⚠️ This file should ONLY be imported in server-side code (API routes, server components)
 * Do NOT import this in client components
 */

// Note: Firebase Admin SDK should be initialized separately
// This is a wrapper service for FCM functionality

export interface FCMNotification {
  title: string;
  body: string;
  data?: Record<string, any>;
  imageUrl?: string;
}

export interface FCMMessage {
  token: string; // FCM device token
  notification: FCMNotification;
  data?: Record<string, string>;
  android?: {
    priority: "high" | "normal";
    notification: {
      sound: string;
      channelId: string;
      priority: "high" | "max";
    };
  };
  apns?: {
    payload: {
      aps: {
        sound: string;
        badge?: number;
        "content-available": 1;
      };
    };
  };
}

/**
 * Send push notification via FCM
 * Requires Firebase Admin SDK to be initialized
 */
export async function sendPushNotification(
  token: string,
  notification: FCMNotification,
  data?: Record<string, any>
): Promise<{ success: boolean; messageId?: string; error?: string }> {
  try {
    // Check if FCM is configured
    if (!process.env.FIREBASE_PROJECT_ID || !process.env.FIREBASE_PRIVATE_KEY) {
      console.warn("FCM not configured, skipping push notification");
      return { success: false, error: "FCM not configured" };
    }

    // Dynamic import to avoid errors if Firebase Admin not installed
    const admin = (await import("firebase-admin").catch(() => null)) as typeof import("firebase-admin") | null;
    if (!admin || !admin.apps.length) {
      console.warn("Firebase Admin not initialized");
      return { success: false, error: "Firebase Admin not initialized" };
    }

    const message: FCMMessage = {
      token,
      notification: {
        title: notification.title,
        body: notification.body,
        imageUrl: notification.imageUrl,
      },
      data: {
        ...notification.data,
        ...Object.fromEntries(
          Object.entries(data || {}).map(([k, v]) => [k, String(v)])
        ),
      },
      android: {
        priority: "high",
        notification: {
          sound: "default",
          channelId: "order_updates",
          priority: "high",
        },
      },
      apns: {
        payload: {
          aps: {
            sound: "default",
            badge: 1,
            "content-available": 1,
          },
        },
      },
    };

    const response = await admin.messaging().send(message);
    console.log("FCM notification sent:", response);
    return { success: true, messageId: response };
  } catch (error: any) {
    console.error("FCM notification error:", error);
    return {
      success: false,
      error: error.message || "Failed to send notification",
    };
  }
}

/**
 * Send notification to multiple devices
 */
export async function sendBulkNotifications(
  tokens: string[],
  notification: FCMNotification,
  data?: Record<string, any>
): Promise<{ successCount: number; failureCount: number; errors: string[] }> {
  const results = await Promise.allSettled(
    tokens.map((token) => sendPushNotification(token, notification, data))
  );

  let successCount = 0;
  let failureCount = 0;
  const errors: string[] = [];

  results.forEach((result) => {
    if (result.status === "fulfilled" && result.value.success) {
      successCount++;
    } else {
      failureCount++;
      if (result.status === "rejected") {
        errors.push(result.reason?.message || "Unknown error");
      } else if (result.value.error) {
        errors.push(result.value.error);
      }
    }
  });

  return { successCount, failureCount, errors };
}

/**
 * Send order status update notification
 */
export async function sendOrderStatusNotification(
  token: string,
  orderNumber: string,
  status: string,
  orderId: string
): Promise<{ success: boolean }> {
  const statusMessages: Record<string, { title: string; body: string }> = {
    CONFIRMED: {
      title: "Order Confirmed!",
      body: `Order #${orderNumber} has been confirmed and is being prepared.`,
    },
    PREPARING: {
      title: "Order Being Prepared",
      body: `Your order #${orderNumber} is now being prepared in the kitchen.`,
    },
    READY: {
      title: "Order Ready! 🎉",
      body: `Your order #${orderNumber} is ready for pickup!`,
    },
    SERVED: {
      title: "Order Served",
      body: `Order #${orderNumber} has been served. Enjoy your meal!`,
    },
    COMPLETED: {
      title: "Order Completed",
      body: `Thank you! Order #${orderNumber} has been completed.`,
    },
    CANCELLED: {
      title: "Order Cancelled",
      body: `Order #${orderNumber} has been cancelled.`,
    },
  };

  const message = statusMessages[status] || {
    title: "Order Update",
    body: `Order #${orderNumber} status updated to ${status}.`,
  };

  const result = await sendPushNotification(token, message, {
    type: "order_status",
    orderId,
    orderNumber,
    status,
  });

  return { success: result.success };
}

