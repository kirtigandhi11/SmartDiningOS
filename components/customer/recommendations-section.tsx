"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { MenuItemCard } from "@/components/menu/menu-item-card";
import { Loader2, Sparkles } from "lucide-react";
import { motion } from "framer-motion";
import { MenuItem } from "@prisma/client";
// Helper function to get recommendation message
function getRecommendationMessage(
  userId: string | undefined,
  hasOrderHistory: boolean
): string | null {
  if (!userId || !hasOrderHistory) {
    return null;
  }

  const hour = new Date().getHours();
  let timeSlot = "evening";
  if (hour >= 6 && hour < 12) timeSlot = "morning";
  else if (hour >= 12 && hour < 17) timeSlot = "afternoon";
  else if (hour >= 17 && hour < 22) timeSlot = "evening";
  else timeSlot = "night";

  const messages: Record<string, string> = {
    morning: "You usually order this in the morning",
    afternoon: "Perfect for your afternoon cravings",
    evening: "Your evening favorite",
    night: "Your late-night go-to",
  };

  return messages[timeSlot] || "You usually order this at this time";
}

interface RecommendationsSectionProps {
  restaurantId?: string;
  userId?: string;
  onItemClick?: (item: MenuItem) => void;
  limit?: number;
}

async function fetchRecommendations(
  restaurantId?: string,
  limit = 6
): Promise<MenuItem[]> {
  const params = new URLSearchParams();
  if (restaurantId) params.set("restaurantId", restaurantId);
  params.set("limit", limit.toString());

  const response = await fetch(`/api/recommendations?${params.toString()}`);
  if (!response.ok) {
    throw new Error("Failed to fetch recommendations");
  }
  const data = await response.json();
  return data.recommendations || [];
}

export function RecommendationsSection({
  restaurantId,
  userId,
  onItemClick,
  limit = 6,
}: RecommendationsSectionProps) {
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["recommendations", restaurantId, userId],
    queryFn: () => fetchRecommendations(restaurantId, limit),
    enabled: !!userId, // Only fetch if user is logged in
  });

  if (!userId) {
    return null; // Don't show recommendations for anonymous users
  }

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-8">
        <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (!recommendations || recommendations.length === 0) {
    return null;
  }

  const hasOrderHistory = recommendations.length > 0;
  const recommendationMessage = getRecommendationMessage(userId, hasOrderHistory);

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3 }}
      className="space-y-4"
    >
      <Card className="border-terracotta/20 bg-gradient-to-r from-terracotta/5 to-transparent">
        <CardHeader className="pb-3">
          <div className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-terracotta" />
            <CardTitle className="text-xl font-bold text-charcoal">
              Recommended for You
            </CardTitle>
          </div>
          {recommendationMessage && (
            <p className="text-sm text-muted-foreground mt-1">
              {recommendationMessage}
            </p>
          )}
        </CardHeader>
        <CardContent>
          <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3">
            {recommendations.map((item, index) => (
              <motion.div
                key={item.id}
                initial={{ opacity: 0, scale: 0.9 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: index * 0.1 }}
              >
                <MenuItemCard
                  item={item}
                  onAddToCart={onItemClick}
                  showActions={true}
                  priority={index < 3}
                />
              </motion.div>
            ))}
          </div>
        </CardContent>
      </Card>
    </motion.div>
  );
}

