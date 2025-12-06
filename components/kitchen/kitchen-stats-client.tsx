"use client";

import { useQuery } from "@tanstack/react-query";
import { getKitchenStats } from "@/lib/api/kitchen";
import { KitchenStatsDisplay } from "./kitchen-stats";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2 } from "lucide-react";

export function KitchenStatsClient({ restaurantId }: { restaurantId: string }) {
  const { data, isLoading, error } = useQuery({
    queryKey: ["kitchen-stats", restaurantId],
    queryFn: () => getKitchenStats({ restaurantId, hours: 24 }),
    refetchInterval: 30000,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error || !data?.stats) {
    return (
      <Card>
        <CardContent className="p-6">
          <p className="text-destructive">Error loading kitchen statistics</p>
        </CardContent>
      </Card>
    );
  }

  return <KitchenStatsDisplay stats={data.stats} />;
}

