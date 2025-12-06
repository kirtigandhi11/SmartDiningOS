"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { StationList } from "./station-list";
import { StationForm } from "./station-form";
import { KitchenStation } from "@/lib/api/kitchen";
import { Plus } from "lucide-react";

interface StationManagementProps {
  restaurantId: string;
}

export function StationManagement({ restaurantId }: StationManagementProps) {
  const [isFormOpen, setIsFormOpen] = useState(false);
  const [editingStation, setEditingStation] = useState<KitchenStation | null>(null);

  const handleCreate = () => {
    setEditingStation(null);
    setIsFormOpen(true);
  };

  const handleEdit = (station: KitchenStation) => {
    setEditingStation(station);
    setIsFormOpen(true);
  };

  const handleFormClose = () => {
    setIsFormOpen(false);
    setEditingStation(null);
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Kitchen Stations</h2>
          <p className="text-muted-foreground mt-1">
            Organize your kitchen by creating stations for different preparation areas
          </p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="h-4 w-4 mr-2" />
          Create Station
        </Button>
      </div>

      <StationList
        restaurantId={restaurantId}
        onEdit={handleEdit}
        onCreate={handleCreate}
      />

      <StationForm
        restaurantId={restaurantId}
        station={editingStation}
        open={isFormOpen}
        onOpenChange={handleFormClose}
        onSuccess={handleFormClose}
      />
    </div>
  );
}

