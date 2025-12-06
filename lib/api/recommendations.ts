/**
 * API functions for Chef Recommendations
 */

export interface Recommendation {
  menuItemId: string;
  score: number;
  reason: string;
}

export async function getChefRecommendations(
  userId: string,
  restaurantId?: string,
  limit: number = 5
): Promise<Recommendation[]> {
  const params = new URLSearchParams({
    userId,
    limit: limit.toString(),
  });

  if (restaurantId) {
    params.set("restaurantId", restaurantId);
  }

  const response = await fetch(`/api/recommendations?${params.toString()}`);

  if (!response.ok) {
    throw new Error("Failed to fetch recommendations");
  }

  return response.json();
}
