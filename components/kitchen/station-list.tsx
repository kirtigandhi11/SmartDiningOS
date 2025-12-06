"use client";

import { useState } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { getKitchenStations, deleteKitchenStation, KitchenStation } from "@/lib/api/kitchen";
import { Edit, Trash2, ChefHat, Package, Utensils, Coffee, IceCream, Salad, Users } from "lucide-react";
import { toast } from "sonner";
import { StaffStationAssignment } from "@/components/admin/staff-station-assignment";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface StationListProps {
  restaurantId: string;
  onEdit?: (station: KitchenStation) => void;
  onCreate?: () => void;
}

const stationIcons: Record<string, React.ReactNode> = {
  grill: <ChefHat className="h-5 w-5" />,
  salad: <Salad className="h-5 w-5" />,
  dessert: <IceCream className="h-5 w-5" />,
  drinks: <Coffee className="h-5 w-5" />,
  default: <Utensils className="h-5 w-5" />,
};

export function StationList({ restaurantId, onEdit, onCreate }: StationListProps) {
  const queryClient = useQueryClient();
  const [deleteStationId, setDeleteStationId] = useState<string | null>(null);
  const [selectedStationId, setSelectedStationId] = useState<string | null>(null);

  const { data, isLoading, error } = useQuery({
    queryKey: ["kitchen-stations", restaurantId],
    queryFn: () => getKitchenStations(restaurantId),
  });

  const handleDelete = async (id: string) => {
    try {
      await deleteKitchenStation(id);
      toast.success("Station deleted successfully");
      queryClient.invalidateQueries({ queryKey: ["kitchen-stations", restaurantId] });
      setDeleteStationId(null);
    } catch (error: any) {
      toast.error(error.message || "Failed to delete station");
    }
  };

  if (isLoading) {
    return (
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {[1, 2, 3].map((i) => (
          <Card key={i} className="animate-pulse">
            <CardHeader>
              <div className="h-6 bg-muted rounded w-3/4" />
            </CardHeader>
            <CardContent>
              <div className="h-4 bg-muted rounded w-full mb-2" />
              <div className="h-4 bg-muted rounded w-2/3" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return (
      <Card>
        <CardContent className="py-6">
          <p className="text-center text-muted-foreground">
            Failed to load stations. Please try again.
          </p>
        </CardContent>
      </Card>
    );
  }

  const stations = data?.stations || [];

  if (stations.length === 0) {
    return (
      <Card>
        <CardContent className="py-12 text-center">
          <Utensils className="h-12 w-12 mx-auto text-muted-foreground mb-4" />
          <h3 className="text-lg font-semibold mb-2">No Stations Found</h3>
          <p className="text-muted-foreground mb-4">
            Create your first kitchen station to organize orders by preparation area.
          </p>
          {onCreate && (
            <Button onClick={onCreate}>
              <Utensils className="h-4 w-4 mr-2" />
              Create Station
            </Button>
          )}
        </CardContent>
      </Card>
    );
  }

  return (
    <>
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
        {stations.map((station) => {
          const iconKey = station.icon?.toLowerCase() || station.name.toLowerCase();
          const icon = stationIcons[iconKey] || stationIcons.default;

          return (
            <Card
              key={station.id}
              className={`relative ${!station.isActive ? "opacity-60" : ""}`}
            >
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className="p-2 rounded-lg"
                      style={{
                        backgroundColor: station.color
                          ? `${station.color}20`
                          : "var(--muted)",
                      }}
                    >
                      {icon}
                    </div>
                    <div>
                      <CardTitle className="text-lg">{station.name}</CardTitle>
                      {station.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {station.description}
                        </p>
                      )}
                    </div>
                  </div>
                  <Badge variant={station.isActive ? "default" : "secondary"}>
                    {station.isActive ? "Active" : "Inactive"}
                  </Badge>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 mb-4">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-muted-foreground">Menu Items:</span>
                    <span className="font-medium">{station.menuItemCount || 0}</span>
                  </div>
                  {station.capacity && (
                    <div className="flex items-center justify-between text-sm">
                      <span className="text-muted-foreground">Capacity:</span>
                      <span className="font-medium">{station.capacity} orders</span>
                    </div>
                  )}
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1"
                    onClick={() => setSelectedStationId(station.id)}
                  >
                    <Users className="h-4 w-4 mr-2" />
                    Staff
                  </Button>
                  {onEdit && (
                    <Button
                      variant="outline"
                      size="sm"
                      className="flex-1"
                      onClick={() => onEdit(station)}
                    >
                      <Edit className="h-4 w-4 mr-2" />
                      Edit
                    </Button>
                  )}
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 text-destructive hover:text-destructive"
                    onClick={() => setDeleteStationId(station.id)}
                  >
                    <Trash2 className="h-4 w-4 mr-2" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <AlertDialog
        open={deleteStationId !== null}
        onOpenChange={(open) => !open && setDeleteStationId(null)}
      >
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Station</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this station? This action cannot be undone.
              Menu items mapped to this station will be unlinked.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction
              onClick={() => deleteStationId && handleDelete(deleteStationId)}
              className="bg-destructive text-destructive-foreground hover:bg-destructive/90"
            >
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>

      {/* Staff Assignment Dialog */}
      <Dialog open={selectedStationId !== null} onOpenChange={(open) => !open && setSelectedStationId(null)}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>Manage Station Staff</DialogTitle>
            <DialogDescription>
              Assign staff members to this kitchen station
            </DialogDescription>
          </DialogHeader>
          {selectedStationId && (
            <StaffStationAssignment stationId={selectedStationId} />
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}

