/**
 * Chef's Recommendation AI Engine
 * Uses collaborative filtering to recommend menu items based on user preferences
 */

import { prisma } from "@/lib/prisma";

interface UserOrderHistory {
  userId: string;
  orderedItems: Array<{
    menuItemId: string;
    quantity: number;
    rating?: number;
  }>;
}

interface MenuItemSimilarity {
  menuItemId: string;
  similarity: number;
}

/**
 * Calculate cosine similarity between two vectors
 */
function cosineSimilarity(vecA: number[], vecB: number[]): number {
  if (vecA.length !== vecB.length) return 0;

  let dotProduct = 0;
  let normA = 0;
  let normB = 0;

  for (let i = 0; i < vecA.length; i++) {
    dotProduct += vecA[i] * vecB[i];
    normA += vecA[i] * vecA[i];
    normB += vecB[i] * vecB[i];
  }

  if (normA === 0 || normB === 0) return 0;
  return dotProduct / (Math.sqrt(normA) * Math.sqrt(normB));
}

/**
 * Get user order history for collaborative filtering
 */
async function getUserOrderHistory(
  userId: string,
  restaurantId?: string
): Promise<UserOrderHistory> {
  const orders = await prisma.order.findMany({
    where: {
      userId,
      restaurantId: restaurantId || undefined,
      status: "COMPLETED",
    },
    include: {
      items: {
        include: {
          menuItem: true,
        },
      },
    },
    take: 100, // Limit to recent orders
    orderBy: {
      createdAt: "desc",
    },
  });

  const orderedItems: Array<{
    menuItemId: string;
    quantity: number;
    rating?: number;
  }> = orders.flatMap((order) =>
    order.items.map((item) => ({
      menuItemId: item.menuItemId,
      quantity: item.quantity,
    }))
  );

  return {
    userId,
    orderedItems,
  };
}

/**
 * Get all users' order history for collaborative filtering
 */
async function getAllUsersOrderHistory(
  restaurantId?: string
): Promise<UserOrderHistory[]> {
  const orders = await prisma.order.findMany({
    where: {
      restaurantId: restaurantId || undefined,
      status: "COMPLETED",
    },
    include: {
      items: {
        include: {
          menuItem: true,
        },
      },
      user: true,
    },
    take: 1000, // Limit for performance
    orderBy: {
      createdAt: "desc",
    },
  });

  // Group by user
  const userOrders = new Map<string, UserOrderHistory>();

  for (const order of orders) {
    if (!order.userId) continue;

    const existing = userOrders.get(order.userId) || {
      userId: order.userId,
      orderedItems: [],
    };

    order.items.forEach((item) => {
      existing.orderedItems.push({
        menuItemId: item.menuItemId,
        quantity: item.quantity,
      });
    });

    userOrders.set(order.userId, existing);
  }

  return Array.from(userOrders.values());
}

/**
 * Generate recommendations using collaborative filtering
 */
export async function getChefRecommendations(
  userId: string,
  restaurantId?: string,
  limit: number = 5
): Promise<Array<{ menuItemId: string; score: number; reason: string }>> {
  try {
    // Get current user's order history
    const userHistory = await getUserOrderHistory(userId, restaurantId);

    if (userHistory.orderedItems.length === 0) {
      // No order history - return popular items
      return getPopularItems(restaurantId, limit);
    }

    // Get all users' order history
    const allUsersHistory = await getAllUsersOrderHistory(restaurantId);

    // Get all menu items
    const menuItems = await prisma.menuItem.findMany({
      where: {
        restaurantId: restaurantId || undefined,
        available: true,
      },
      select: {
        id: true,
        name: true,
        category: true,
      },
    });

    // Create item-user matrix
    const itemUserMatrix = new Map<string, Map<string, number>>();

    for (const userHistory of allUsersHistory) {
      for (const item of userHistory.orderedItems) {
        if (!itemUserMatrix.has(item.menuItemId)) {
          itemUserMatrix.set(item.menuItemId, new Map());
        }
        const itemMap = itemUserMatrix.get(item.menuItemId)!;
        itemMap.set(
          userHistory.userId,
          (itemMap.get(userHistory.userId) || 0) + item.quantity
        );
      }
    }

    // Calculate similarities
    const userItemVector = new Map<string, number>();
    userHistory.orderedItems.forEach((item) => {
      userItemVector.set(item.menuItemId, item.quantity);
    });

    const recommendations: Array<{
      menuItemId: string;
      score: number;
      reason: string;
    }> = [];

    for (const menuItem of menuItems) {
      // Skip items user already ordered
      if (userItemVector.has(menuItem.id)) {
        continue;
      }

      const itemVector = itemUserMatrix.get(menuItem.id);
      if (!itemVector || itemVector.size === 0) {
        continue;
      }

      // Create vectors for similarity calculation
      const allUserIds = new Set([
        ...userItemVector.keys(),
        ...itemVector.keys(),
      ]);

      const userVec: number[] = [];
      const itemVec: number[] = [];

      for (const uid of allUserIds) {
        userVec.push(userItemVector.get(uid) || 0);
        itemVec.push(itemVector.get(uid) || 0);
      }

      const similarity = cosineSimilarity(userVec, itemVec);

      if (similarity > 0) {
        recommendations.push({
          menuItemId: menuItem.id,
          score: similarity,
          reason: `Similar to items you've ordered`,
        });
      }
    }

    // Sort by score and return top recommendations
    recommendations.sort((a, b) => b.score - a.score);

    return recommendations.slice(0, limit);
  } catch (error) {
    console.error("Error generating recommendations:", error);
    // Fallback to popular items
    return getPopularItems(restaurantId, limit);
  }
}

/**
 * Get popular items as fallback recommendations
 */
async function getPopularItems(
  restaurantId?: string,
  limit: number = 5
): Promise<Array<{ menuItemId: string; score: number; reason: string }>> {
  const popularItems = await prisma.orderItem.groupBy({
    by: ["menuItemId"],
    where: {
      order: {
        restaurantId: restaurantId || undefined,
        status: "COMPLETED",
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

  return popularItems.map((item) => ({
    menuItemId: item.menuItemId,
    score: item._count.menuItemId,
    reason: "Popular choice",
  }));
}

/**
 * Get recommendations based on category preferences
 */
export async function getCategoryBasedRecommendations(
  userId: string,
  restaurantId?: string,
  limit: number = 5
): Promise<Array<{ menuItemId: string; score: number; reason: string }>> {
  const userHistory = await getUserOrderHistory(userId, restaurantId);

  // Count category preferences
  const categoryCounts = new Map<string, number>();

  for (const item of userHistory.orderedItems) {
    const menuItem = await prisma.menuItem.findUnique({
      where: { id: item.menuItemId },
      select: { category: true },
    });

    if (menuItem) {
      categoryCounts.set(
        menuItem.category,
        (categoryCounts.get(menuItem.category) || 0) + item.quantity
      );
    }
  }

  // Get top category
  const topCategory = Array.from(categoryCounts.entries()).sort(
    (a, b) => b[1] - a[1]
  )[0]?.[0];

  if (!topCategory) {
    return getPopularItems(restaurantId, limit);
  }

  // Get items from favorite category
  const recommendedItems = await prisma.menuItem.findMany({
    where: {
      restaurantId: restaurantId || undefined,
      category: topCategory,
      available: true,
      id: {
        notIn: userHistory.orderedItems.map((item) => item.menuItemId),
      },
    },
    take: limit,
  });

  return recommendedItems.map((item) => ({
    menuItemId: item.id,
    score: categoryCounts.get(topCategory) || 0,
    reason: `From your favorite category: ${topCategory}`,
  }));
}

