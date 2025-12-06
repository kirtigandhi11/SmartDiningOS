"use client";

import { useState, useEffect } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import {
  createKitchenStation,
  updateKitchenStation,
  KitchenStation,
} from "@/lib/api/kitchen";
import { toast } from "sonner";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";

interface StationFormProps {
  restaurantId: string;
  station?: KitchenStation | null;
  open: boolean;
  onOpenChange: (open: boolean) => void;
  onSuccess?: () => void;
}

export function StationForm({
  restaurantId,
  station,
  open,
  onOpenChange,
  onSuccess,
}: StationFormProps) {
  const queryClient = useQueryClient();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    description: "",
    capacity: "",
    color: "#3b82f6",
    icon: "",
    category: "GENERAL",
    isActive: true,
  });

  useEffect(() => {
    if (station) {
      setFormData({
        name: station.name || "",
        description: station.description || "",
        capacity: station.capacity?.toString() || "",
        color: station.color || "#3b82f6",
        icon: station.icon || "",
        category: (station as any).category || "GENERAL",
        isActive: station.isActive ?? true,
      });
    } else {
      setFormData({
        name: "",
        description: "",
        capacity: "",
        color: "#3b82f6",
        icon: "",
        category: "GENERAL",
        isActive: true,
      });
    }
  }, [station, open]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);

    try {
      const data = {
        name: formData.name.trim(),
        description: formData.description.trim() || undefined,
        capacity: formData.capacity ? parseInt(formData.capacity) : undefined,
        color: formData.color || undefined,
        icon: formData.icon.trim() || undefined,
        category: formData.category,
        isActive: formData.isActive,
      };

      if (station) {
        await updateKitchenStation(station.id, data);
        toast.success("Station updated successfully");
      } else {
        await createKitchenStation({
          ...data,
          restaurantId,
        });
        toast.success("Station created successfully");
      }

      queryClient.invalidateQueries({ queryKey: ["kitchen-stations", restaurantId] });
      onOpenChange(false);
      if (onSuccess) onSuccess();
    } catch (error: any) {
      toast.error(error.message || "Failed to save station");
    } finally {
      setIsSubmitting(false);
    }
  };

  const iconOptions = [
    { value: "grill", label: "Grill" },
    { value: "salad", label: "Salad Bar" },
    { value: "dessert", label: "Dessert" },
    { value: "drinks", label: "Drinks" },
    { value: "pizza", label: "Pizza" },
    { value: "sushi", label: "Sushi" },
    { value: "bakery", label: "Bakery" },
  ];

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>
            {station ? "Edit Station" : "Create New Station"}
          </DialogTitle>
          <DialogDescription>
            {station
              ? "Update the kitchen station details."
              : "Create a new kitchen station to organize orders by preparation area."}
          </DialogDescription>
        </DialogHeader>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Station Name *</Label>
            <Input
              id="name"
              value={formData.name}
              onChange={(e) =>
                setFormData({ ...formData, name: e.target.value })
              }
              placeholder="e.g., Grill Station, Salad Bar"
              required
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <Textarea
              id="description"
              value={formData.description}
              onChange={(e) =>
                setFormData({ ...formData, description: e.target.value })
              }
              placeholder="Brief description of the station"
              rows={3}
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="category">Station Category *</Label>
            <Select
              value={formData.category}
              onValueChange={(value) =>
                setFormData({ ...formData, category: value })
              }
            >
              <SelectTrigger id="category">
                <SelectValue placeholder="Select category" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="ROTI">Roti/Bread Station</SelectItem>
                <SelectItem value="SABJI">Sabji/Curry Station</SelectItem>
                <SelectItem value="DRINKS">Drinks Station</SelectItem>
                <SelectItem value="RICE">Rice Station</SelectItem>
                <SelectItem value="DESSERT">Dessert Station</SelectItem>
                <SelectItem value="APPETIZER">Appetizer Station</SelectItem>
                <SelectItem value="SALAD">Salad Station</SelectItem>
                <SelectItem value="GRILL">Grill Station</SelectItem>
                <SelectItem value="FRY">Fry Station</SelectItem>
                <SelectItem value="GENERAL">General Purpose</SelectItem>
              </SelectContent>
            </Select>
            <p className="text-sm text-muted-foreground">
              Category helps auto-assign items (e.g., Roti items → Roti Station)
            </p>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="capacity">Capacity (Optional)</Label>
              <Input
                id="capacity"
                type="number"
                min="1"
                value={formData.capacity}
                onChange={(e) =>
                  setFormData({ ...formData, capacity: e.target.value })
                }
                placeholder="Max concurrent orders"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="color">Color</Label>
              <div className="flex gap-2">
                <Input
                  id="color"
                  type="color"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  className="w-20 h-10"
                />
                <Input
                  type="text"
                  value={formData.color}
                  onChange={(e) =>
                    setFormData({ ...formData, color: e.target.value })
                  }
                  placeholder="#3b82f6"
                  className="flex-1"
                />
              </div>
            </div>
          </div>

          <div className="space-y-2">
            <Label htmlFor="icon">Icon Type (Optional)</Label>
            <select
              id="icon"
              title="Select an icon type for the station"
              aria-label="Select an icon type for the station"
              value={formData.icon}
              onChange={(e) =>
                setFormData({ ...formData, icon: e.target.value })
              }
              className="w-full h-10 px-3 rounded-md border border-input bg-background"
            >
              <option value="">Select an icon type</option>
              {iconOptions.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label htmlFor="isActive">Active Status</Label>
              <p className="text-sm text-muted-foreground">
                Inactive stations won&apos;t appear in kitchen views
              </p>
            </div>
            <Switch
              id="isActive"
              checked={formData.isActive}
              onCheckedChange={(checked) =>
                setFormData({ ...formData, isActive: checked })
              }
            />
          </div>

          <DialogFooter>
            <Button
              type="button"
              variant="outline"
              onClick={() => onOpenChange(false)}
              disabled={isSubmitting}
            >
              Cancel
            </Button>
            <Button type="submit" disabled={isSubmitting}>
              {isSubmitting
                ? station
                  ? "Updating..."
                  : "Creating..."
                : station
                ? "Update Station"
                : "Create Station"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}

