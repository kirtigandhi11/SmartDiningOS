"use client";

import { useState, useEffect } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  getKitchenStations,
  getMenuItemStations,
  mapMenuItemToStations,
  KitchenStation,
} from "@/lib/api/kitchen";
import { Check, X } from "lucide-react";
import { toast } from "sonner";
import { cn } from "@/lib/utils";

interface MenuItemStationMappingProps {
  menuItemId: string;
  restaurantId: string;
}

export function MenuItemStationMapping({
  menuItemId,
  restaurantId,
}: MenuItemStationMappingProps) {
  const queryClient = useQueryClient();
  const [selectedStations, setSelectedStations] = useState<string[]>([]);
  const [isSaving, setIsSaving] = useState(false);

  // Get all available stations
  const { data: stationsData } = useQuery({
    queryKey: ["kitchen-stations", restaurantId],
    queryFn: () => getKitchenStations(restaurantId),
  });

  // Get current station mappings for this menu item
  const { data: currentMappings, isLoading } = useQuery({
    queryKey: ["menu-item-stations", menuItemId],
    queryFn: () => getMenuItemStations(menuItemId),
  });

  // Initialize selected stations when data loads
  useEffect(() => {
    if (currentMappings?.stations) {
      setSelectedStations(currentMappings.stations.map((s: any) => s.station.id));
    }
  }, [currentMappings]);

  const stations = stationsData?.stations || [];
  const currentStationIds =
    currentMappings?.stations.map((s) => s.station.id) || [];

  const handleToggleStation = (stationId: string) => {
    setSelectedStations((prev) =>
      prev.includes(stationId)
        ? prev.filter((id) => id !== stationId)
        : [...prev, stationId]
    );
  };

  const handleSave = async () => {
    if (selectedStations.length === 0) {
      toast.error("Please select at least one station");
      return;
    }

    setIsSaving(true);
    try {
      await mapMenuItemToStations(menuItemId, selectedStations);
      toast.success("Menu item mapped to stations successfully");
      queryClient.invalidateQueries({ queryKey: ["menu-item-stations", menuItemId] });
      queryClient.invalidateQueries({ queryKey: ["kitchen-stations", restaurantId] });
    } catch (error: any) {
      toast.error(error.message || "Failed to map menu item to stations");
    } finally {
      setIsSaving(false);
    }
  };

  if (isLoading) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-center text-muted-foreground">Loading...</p>
        </CardContent>
      </Card>
    );
  }

  if (stations.length === 0) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-center text-muted-foreground">
            No stations available. Please create stations first.
          </p>
        </CardContent>
      </Card>
    );
  }

  const hasChanges =
    selectedStations.length !== currentStationIds.length ||
    selectedStations.some((id) => !currentStationIds.includes(id)) ||
    currentStationIds.some((id) => !selectedStations.includes(id));

  return (
    <Card>
      <CardHeader>
        <CardTitle>Assign to Kitchen Stations</CardTitle>
        <p className="text-sm text-muted-foreground mt-1">
          Select which kitchen stations should prepare this menu item
        </p>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-3 md:grid-cols-2">
          {stations
            .filter((s) => s.isActive)
            .map((station) => {
              const isSelected = selectedStations.includes(station.id);
              const wasMapped = currentStationIds.includes(station.id);

              return (
                <button
                  key={station.id}
                  type="button"
                  onClick={() => handleToggleStation(station.id)}
                  className={`relative p-4 border-2 rounded-lg text-left transition-all hover:bg-accent ${
                    isSelected
                      ? "border-primary bg-primary/5"
                      : "border-input"
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-3">
                      {/* eslint-disable-next-line react/forbid-dom-props */}
                      <div
                        className={cn(
                          "p-2 rounded-lg",
                          !station.color && "bg-muted"
                        )}
                        {...(station.color ? {
                          style: {
                            backgroundColor: `${station.color}20`,
                          } as React.CSSProperties,
                        } : {})}
                      >
                        <div className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="font-medium">{station.name}</p>
                        {station.description && (
                          <p className="text-xs text-muted-foreground">
                            {station.description}
                          </p>
                        )}
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      {wasMapped && !isSelected && (
                        <Badge variant="outline" className="text-xs">
                          Was mapped
                        </Badge>
                      )}
                      {isSelected ? (
                        <div className="h-5 w-5 rounded-full bg-primary flex items-center justify-center">
                          <Check className="h-3 w-3 text-primary-foreground" />
                        </div>
                      ) : (
                        <div className="h-5 w-5 rounded-full border-2 border-input" />
                      )}
                    </div>
                  </div>
                </button>
              );
            })}
        </div>

        {selectedStations.length === 0 && (
          <p className="text-sm text-muted-foreground text-center py-2">
            No stations selected. This item won&apos;t appear in any station view.
          </p>
        )}

        <div className="flex justify-end gap-2 pt-4 border-t">
          <Button
            variant="outline"
            onClick={() => setSelectedStations(currentStationIds)}
            disabled={!hasChanges || isSaving}
          >
            <X className="h-4 w-4 mr-2" />
            Reset
          </Button>
          <Button onClick={handleSave} disabled={!hasChanges || isSaving}>
            {isSaving ? "Saving..." : "Save Mapping"}
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

