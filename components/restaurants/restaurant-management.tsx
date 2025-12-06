"use client";

import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchRestaurants, createRestaurant, updateRestaurant, deleteRestaurant, RestaurantWithStats } from "@/lib/api/restaurants";
import { RestaurantForm } from "./restaurant-form";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Plus, Trash2, Edit2, Building2 } from "lucide-react";
import { toast } from "sonner";
import { Restaurant } from "@prisma/client";
import Image from "next/image";

export function RestaurantManagement() {
  const queryClient = useQueryClient();
  const [showForm, setShowForm] = useState(false);
  const [editingRestaurant, setEditingRestaurant] = useState<Restaurant | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [restaurantToDelete, setRestaurantToDelete] = useState<string | null>(null);

  const { data, isLoading } = useQuery({
    queryKey: ["restaurants"],
    queryFn: fetchRestaurants,
  });

  const createMutation = useMutation({
    mutationFn: createRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
      setShowForm(false);
      toast.success("Restaurant created successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create restaurant");
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }: { id: string; data: any }) => updateRestaurant(id, data),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
      setShowForm(false);
      setEditingRestaurant(null);
      toast.success("Restaurant updated successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update restaurant");
    },
  });

  const deleteMutation = useMutation({
    mutationFn: deleteRestaurant,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["restaurants"] });
      setDeleteDialogOpen(false);
      setRestaurantToDelete(null);
      toast.success("Restaurant deleted successfully");
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to delete restaurant");
    },
  });

  const handleCreate = () => {
    setEditingRestaurant(null);
    setShowForm(true);
  };

  const handleEdit = (restaurant: Restaurant) => {
    setEditingRestaurant(restaurant);
    setShowForm(true);
  };

  const handleDelete = (restaurantId: string) => {
    setRestaurantToDelete(restaurantId);
    setDeleteDialogOpen(true);
  };

  const handleConfirmDelete = async () => {
    if (restaurantToDelete) {
      await deleteMutation.mutateAsync(restaurantToDelete);
    }
  };

  const handleSubmit = async (data: any) => {
    if (editingRestaurant) {
      await updateMutation.mutateAsync({ id: editingRestaurant.id, data });
    } else {
      await createMutation.mutateAsync(data);
    }
  };

  const restaurants = data?.restaurants || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <p className="text-muted-foreground">Loading restaurants...</p>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">Restaurants</h2>
          <p className="text-muted-foreground">Manage your restaurants</p>
        </div>
        <Button onClick={handleCreate}>
          <Plus className="mr-2 h-4 w-4" />
          Add Restaurant
        </Button>
      </div>

      {restaurants.length === 0 ? (
        <Card>
          <CardContent className="py-12 text-center">
            <Building2 className="mx-auto h-12 w-12 text-muted-foreground mb-4" />
            <h3 className="text-lg font-semibold mb-2">No restaurants yet</h3>
            <p className="text-muted-foreground mb-4">
              Get started by creating your first restaurant
            </p>
            <Button onClick={handleCreate}>
              <Plus className="mr-2 h-4 w-4" />
              Create Restaurant
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
          {restaurants.map((restaurant) => (
            <Card key={restaurant.id} className="relative">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    {restaurant.logo && (
                      <div className="relative h-12 w-12 flex-shrink-0 rounded-full overflow-hidden border">
                        <Image
                          src={restaurant.logo}
                          alt={restaurant.name}
                          fill
                          className="object-cover"
                          sizes="48px"
                        />
                      </div>
                    )}
                    <div className="min-w-0 flex-1">
                      <CardTitle className="text-lg truncate">{restaurant.name}</CardTitle>
                      {restaurant.address && (
                        <CardDescription className="text-xs truncate">
                          {restaurant.address}
                        </CardDescription>
                      )}
                    </div>
                  </div>
                </div>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 text-sm">
                  {restaurant.phone && (
                    <div>
                      <span className="text-muted-foreground">Phone: </span>
                      <span>{restaurant.phone}</span>
                    </div>
                  )}
                  {restaurant.email && (
                    <div>
                      <span className="text-muted-foreground">Email: </span>
                      <span className="truncate">{restaurant.email}</span>
                    </div>
                  )}
                  <div className="flex items-center gap-4 flex-wrap">
                    {(restaurant.settings as any)?.currency && (
                      <div>
                        <span className="text-muted-foreground">Currency: </span>
                        <span className="font-medium">{(restaurant.settings as any).currency}</span>
                      </div>
                    )}
                    {(restaurant.settings as any)?.timezone && (
                      <div>
                        <span className="text-muted-foreground">Timezone: </span>
                        <span className="font-medium text-xs">{(restaurant.settings as any).timezone}</span>
                      </div>
                    )}
                  </div>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => handleEdit(restaurant)}
                    className="flex-1"
                  >
                    <Edit2 className="mr-2 h-4 w-4" />
                    Edit
                  </Button>
                  <Button
                    variant="destructive"
                    size="sm"
                    onClick={() => handleDelete(restaurant.id)}
                    className="flex-1"
                  >
                    <Trash2 className="mr-2 h-4 w-4" />
                    Delete
                  </Button>
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}

      <Dialog open={showForm} onOpenChange={setShowForm}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingRestaurant ? "Edit Restaurant" : "Create New Restaurant"}
            </DialogTitle>
            <DialogDescription>
              {editingRestaurant
                ? "Update restaurant information"
                : "Add a new restaurant to your system"}
            </DialogDescription>
          </DialogHeader>
          <RestaurantForm
            restaurant={editingRestaurant}
            onSubmit={handleSubmit}
            onCancel={() => {
              setShowForm(false);
              setEditingRestaurant(null);
            }}
            isLoading={createMutation.isPending || updateMutation.isPending}
          />
        </DialogContent>
      </Dialog>

      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Delete Restaurant?</DialogTitle>
            <DialogDescription>
              This action cannot be undone. This will permanently delete the restaurant and all
              associated data (menu items, tables, orders).
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setDeleteDialogOpen(false);
                setRestaurantToDelete(null);
              }}
            >
              Cancel
            </Button>
            <Button
              variant="destructive"
              onClick={handleConfirmDelete}
            >
              Delete
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

