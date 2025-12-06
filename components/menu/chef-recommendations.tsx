"use client";

import { useQuery } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Loader2, Sparkles } from "lucide-react";
import { MenuItemCard } from "./menu-item-card";
import { fetchMenuItems } from "@/lib/api/menu";
import { getChefRecommendations } from "@/lib/api/recommendations";

interface ChefRecommendationsProps {
  userId: string;
  restaurantId?: string;
  limit?: number;
  onItemClick?: (item: any) => void;
}

export function ChefRecommendations({
  userId,
  restaurantId,
  limit = 5,
  onItemClick,
}: ChefRecommendationsProps) {
  const { data: recommendations, isLoading } = useQuery({
    queryKey: ["chef-recommendations", userId, restaurantId],
    queryFn: () => getChefRecommendations(userId, restaurantId, limit),
    enabled: !!userId,
    staleTime: 5 * 60 * 1000, // Cache for 5 minutes
  });

  const { data: menuItemsData, isLoading: itemsLoading } = useQuery({
    queryKey: ["recommended-menu-items", recommendations?.map((r) => r.menuItemId)],
    queryFn: async () => {
      if (!recommendations || recommendations.length === 0) return { items: [] };

      // Fetch recommended menu items
      const items = await Promise.all(
        recommendations.map((rec) =>
          fetchMenuItems({ restaurantId }).then((data) =>
            data.items.find((item) => item.id === rec.menuItemId)
          )
        )
      );

      return {
        items: items.filter(Boolean) as any[],
      };
    },
    enabled: !!recommendations && recommendations.length > 0,
  });

  if (isLoading || itemsLoading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Chef&apos;s Recommendations
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="flex items-center justify-center py-8">
            <Loader2 className="h-6 w-6 animate-spin text-muted-foreground" />
          </div>
        </CardContent>
      </Card>
    );
  }

  if (!recommendations || recommendations.length === 0 || !menuItemsData?.items.length) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Sparkles className="h-5 w-5 text-primary" />
          Chef&apos;s Recommendations
        </CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid gap-4 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
          {menuItemsData.items.map((item, index) => {
            const recommendation = recommendations.find(
              (r) => r.menuItemId === item.id
            );
            return (
              <div key={item.id} className="relative">
                <MenuItemCard
                  item={item}
                  onAddToCart={onItemClick}
                  priority={index < 2}
                />
                {recommendation && (
                  <Badge
                    variant="default"
                    className="absolute top-2 right-2 z-10 text-xs"
                  >
                    {recommendation.reason}
                  </Badge>
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}

