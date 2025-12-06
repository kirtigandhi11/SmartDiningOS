import { prisma } from "@/lib/prisma";
import { MenuItem } from "@prisma/client";

interface RecommendationOptions {
  userId?: string;
  restaurantId?: string;
  limit?: number;
}

/**
 * Get personalized menu item recommendations based on order history
 */
export async function getPersonalizedRecommendations(
  options: RecommendationOptions = {}
): Promise<MenuItem[]> {
  const { userId, restaurantId, limit = 6 } = options;

  if (!userId) {
    return [];
  }

  try {
    // Get user's order history
    const orders = await prisma.order.findMany({
      where: {
        userId,
        restaurantId: restaurantId || undefined,
        status: {
          in: ["COMPLETED", "SERVED"],
        },
      },
      include: {
        items: {
          include: {
            menuItem: true,
          },
        },
      },
      orderBy: {
        createdAt: "desc",
      },
      take: 20, // Analyze last 20 orders
    });

    if (orders.length === 0) {
      // No order history, return popular items
      return getPopularItems(restaurantId, limit);
    }

    // Analyze order patterns
    const itemFrequency = new Map<string, { count: number; totalQuantity: number; lastOrdered: Date }>();
    const categoryFrequency = new Map<string, number>();
    const timeOfDayPattern = new Map<string, number>(); // hour -> count

    orders.forEach((order) => {
      const orderHour = order.createdAt.getHours();
      const timeSlot = getTimeSlot(orderHour);
      timeOfDayPattern.set(timeSlot, (timeOfDayPattern.get(timeSlot) || 0) + 1);

      order.items.forEach((orderItem) => {
        const menuItemId = orderItem.menuItemId;
        const existing = itemFrequency.get(menuItemId) || {
          count: 0,
          totalQuantity: 0,
          lastOrdered: order.createdAt,
        };

        itemFrequency.set(menuItemId, {
          count: existing.count + 1,
          totalQuantity: existing.totalQuantity + orderItem.quantity,
          lastOrdered: order.createdAt > existing.lastOrdered ? order.createdAt : existing.lastOrdered,
        });

        const category = orderItem.menuItem.category;
        categoryFrequency.set(category, (categoryFrequency.get(category) || 0) + 1);
      });
    });

    // Get current time slot
    const currentHour = new Date().getHours();
    const currentTimeSlot = getTimeSlot(currentHour);
    const isCurrentTimeSlot = timeOfDayPattern.get(currentTimeSlot) || 0 > 0;

    // Score items based on frequency, recency, and time patterns
    const scoredItems: Array<{ itemId: string; score: number }> = [];

    itemFrequency.forEach((stats, itemId) => {
      let score = 0;

      // Frequency score (how often ordered)
      score += stats.count * 10;

      // Recency score (more recent = higher score)
      const daysSinceLastOrder = (Date.now() - stats.lastOrdered.getTime()) / (1000 * 60 * 60 * 24);
      score += Math.max(0, 30 - daysSinceLastOrder);

      // Quantity score (higher quantity = preference)
      score += stats.totalQuantity * 2;

      // Time pattern bonus (if ordering at similar time)
      if (isCurrentTimeSlot) {
        score += 15;
      }

      scoredItems.push({ itemId, score });
    });

    // Sort by score
    scoredItems.sort((a, b) => b.score - a.score);

    // Get top recommended items
    const topItemIds = scoredItems.slice(0, limit).map((s) => s.itemId);

    // Fetch menu items
    const recommendedItems = await prisma.menuItem.findMany({
      where: {
        id: { in: topItemIds },
        restaurantId: restaurantId || undefined,
        available: true,
      },
      orderBy: {
        createdAt: "desc",
      },
    });

    // If we don't have enough recommendations, fill with popular items
    if (recommendedItems.length < limit) {
      const popularItems = await getPopularItems(restaurantId, limit - recommendedItems.length);
      const existingIds = new Set(recommendedItems.map((i) => i.id));
      const additionalItems = popularItems.filter((i) => !existingIds.has(i.id));
      recommendedItems.push(...additionalItems);
    }

    return recommendedItems.slice(0, limit);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    // Fallback to popular items
    return getPopularItems(restaurantId, limit);
  }
}

/**
 * Get popular items based on order frequency across all users
 */
async function getPopularItems(
  restaurantId?: string,
  limit: number = 6
): Promise<MenuItem[]> {
  try {
    // Get items ordered most frequently
    const orderItems = await prisma.orderItem.groupBy({
      by: ["menuItemId"],
      where: {
        order: {
          restaurantId: restaurantId || undefined,
          status: {
            in: ["COMPLETED", "SERVED"],
          },
        },
      },
      _count: {
        menuItemId: true,
      },
      orderBy: {
        _count: {
          menuItemId: "desc",
        },
      },
      take: limit,
    });

    const menuItemIds = orderItems.map((oi) => oi.menuItemId);

    if (menuItemIds.length === 0) {
      // No order history, return recent items
      return prisma.menuItem.findMany({
        where: {
          restaurantId: restaurantId || undefined,
          available: true,
        },
        orderBy: {
          createdAt: "desc",
        },
        take: limit,
      });
    }

    return prisma.menuItem.findMany({
      where: {
        id: { in: menuItemIds },
        restaurantId: restaurantId || undefined,
        available: true,
      },
    });
  } catch (error) {
    console.error("Error fetching popular items:", error);
    return [];
  }
}

/**
 * Get time slot from hour (morning, afternoon, evening, night)
 */
function getTimeSlot(hour: number): string {
  if (hour >= 6 && hour < 12) return "morning";
  if (hour >= 12 && hour < 17) return "afternoon";
  if (hour >= 17 && hour < 22) return "evening";
  return "night";
}

/**
 * Get recommendation message based on patterns
 */
export function getRecommendationMessage(
  userId: string | undefined,
  hasOrderHistory: boolean
): string | null {
  if (!userId || !hasOrderHistory) {
    return null;
  }

  const hour = new Date().getHours();
  const timeSlot = getTimeSlot(hour);

  const messages: Record<string, string> = {
    morning: "You usually order this in the morning",
    afternoon: "Perfect for your afternoon cravings",
    evening: "Your evening favorite",
    night: "Your late-night go-to",
  };

  return messages[timeSlot] || "You usually order this at this time";
}

