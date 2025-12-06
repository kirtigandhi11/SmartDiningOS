"use client";

import { useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { MenuItem } from "@prisma/client";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import {
  fetchCategories,
  fetchMenuItem,
  createMenuItem,
  updateMenuItem,
} from "@/lib/api/menu";
import { Loader2 } from "lucide-react";
import { ImageUpload } from "./image-upload";

const menuItemSchema = z.object({
  name: z.string().min(1, "Name is required").max(100),
  description: z.string().max(500).optional(),
  price: z.coerce
    .number("Price must be a valid number")
    .positive("Price must be positive")
    .finite("Price must be a valid number"),
  category: z
    .string()
    .min(1, "Category is required")
    .trim()
    .refine((val) => val.length > 0, "Category cannot be empty"),
  dietaryType: z.enum(["VEG", "NON_VEG", "VEGAN", "OTHER"]).default("OTHER"),
  image: z.string().url().optional().or(z.literal("")),
  available: z.boolean().default(true),
  preparationTime: z.coerce.number().int().positive().optional().nullable(),
});

type MenuItemFormData = z.infer<typeof menuItemSchema>;

interface MenuFormProps {
  restaurantId: string;
  menuItem?: MenuItem;
  onSuccess?: () => void;
  onCancel?: () => void;
}

export function MenuForm({
  restaurantId,
  menuItem,
  onSuccess,
  onCancel,
}: MenuFormProps) {
  const queryClient = useQueryClient();
  const isEditing = !!menuItem;

  const {
    register,
    handleSubmit,
    formState: { errors },
    setValue,
    watch,
  } = useForm<MenuItemFormData>({
    resolver: zodResolver(menuItemSchema),
        defaultValues: menuItem
      ? {
          name: menuItem.name,
          description: menuItem.description || "",
          price: menuItem.price,
          category: menuItem.category,
          dietaryType: (menuItem as any).dietaryType || "OTHER",
          image: menuItem.image || "",
          available: menuItem.available,
          preparationTime: (menuItem as any).preparationTime || null,
        }
      : {
          name: "",
          description: "",
          price: 0,
          category: "",
          dietaryType: "OTHER",
          available: true,
          image: "",
          preparationTime: null,
        },
  });

  const { data: categories, isLoading: categoriesLoading } = useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: () => fetchCategories(restaurantId),
    enabled: !!restaurantId,
  });

  const { data: existingItem } = useQuery({
    queryKey: ["menu-item", menuItem?.id],
    queryFn: () => fetchMenuItem(menuItem!.id),
    enabled: !!menuItem && !!menuItem.id,
  });

  // Update form when editing item loads
  useEffect(() => {
    if (existingItem) {
      setValue("name", existingItem.name);
      setValue("description", existingItem.description || "");
      setValue("price", existingItem.price);
      setValue("category", existingItem.category);
      setValue("dietaryType", (existingItem as any).dietaryType || "OTHER");
      setValue("image", existingItem.image || "");
      setValue("available", existingItem.available);
      setValue("preparationTime", (existingItem as any).preparationTime || null);
    }
  }, [existingItem, setValue]);

  const createMutation = useMutation({
    mutationFn: (data: MenuItemFormData) =>
      createMenuItem({
        ...data,
        restaurantId,
        image: data.image || undefined,
        preparationTime: data.preparationTime || undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Menu item created successfully");
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to create menu item");
    },
  });

  const updateMutation = useMutation({
    mutationFn: (data: MenuItemFormData) =>
      updateMenuItem(menuItem!.id, {
        ...data,
        image: data.image || undefined,
        preparationTime: data.preparationTime !== undefined ? data.preparationTime : undefined,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["menu-items"] });
      queryClient.invalidateQueries({ queryKey: ["categories"] });
      toast.success("Menu item updated successfully");
      onSuccess?.();
    },
    onError: (error: Error) => {
      toast.error(error.message || "Failed to update menu item");
    },
  });

  const onSubmit = (data: MenuItemFormData) => {
    if (isEditing) {
      updateMutation.mutate(data);
    } else {
      createMutation.mutate(data);
    }
  };

  const isLoading = createMutation.isPending || updateMutation.isPending;

  return (
    <Card>
      <CardHeader>
        <CardTitle>{isEditing ? "Edit Menu Item" : "Create Menu Item"}</CardTitle>
        <CardDescription>
          {isEditing
            ? "Update the menu item details"
            : "Add a new item to your menu"}
        </CardDescription>
      </CardHeader>
      <CardContent>
        <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
          <div className="space-y-2">
            <Label htmlFor="name">Name *</Label>
            <Input
              id="name"
              {...register("name")}
              placeholder="e.g., Margherita Pizza"
            />
            {errors.name && (
              <p className="text-sm text-destructive">{errors.name.message}</p>
            )}
          </div>

          <div className="space-y-2">
            <Label htmlFor="description">Description</Label>
            <textarea
              id="description"
              {...register("description")}
              className="flex min-h-[80px] w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
              placeholder="Describe the menu item..."
            />
            {errors.description && (
              <p className="text-sm text-destructive">
                {errors.description.message}
              </p>
            )}
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="price">Price (₹) *</Label>
              <Input
                id="price"
                type="number"
                step="0.01"
                min="0.01"
                {...register("price", { 
                  valueAsNumber: true,
                  validate: (value) => {
                    if (isNaN(value) || value <= 0) {
                      return "Price must be a positive number";
                    }
                    return true;
                  }
                })}
                placeholder="0.00"
              />
              {errors.price && (
                <p className="text-sm text-destructive">{errors.price.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <Label htmlFor="preparationTime">Preparation Time (minutes)</Label>
              <Input
                id="preparationTime"
                type="number"
                min="1"
                {...register("preparationTime", {
                  valueAsNumber: true,
                  setValueAs: (value) => {
                    if (value === "" || value === null || value === undefined) {
                      return null;
                    }
                    const num = parseInt(value);
                    return isNaN(num) || num <= 0 ? null : num;
                  }
                })}
                placeholder="e.g., 15"
              />
              <p className="text-xs text-muted-foreground">
                Estimated time to prepare this item (helps with order timing)
              </p>
              {errors.preparationTime && (
                <p className="text-sm text-destructive">{errors.preparationTime.message}</p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="category">Category *</Label>
              <div className="space-y-2">
                {categoriesLoading ? (
                  <div className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Loader2 className="h-4 w-4 animate-spin" />
                    Loading categories...
                  </div>
                ) : null}
                <Input
                  id="category"
                  {...register("category", {
                    required: "Category is required",
                    validate: (value) => {
                      if (!value || value.trim().length === 0) {
                        return "Category is required";
                      }
                      return true;
                    }
                  })}
                  placeholder="e.g., Appetizers, Main Course, Desserts, Pizza, Pasta"
                  list={categories && categories.length > 0 ? "category-list" : undefined}
                  autoComplete="off"
                />
                {categories && categories.length > 0 && (
                  <>
                    <datalist id="category-list">
                      {categories.map((cat) => (
                        <option key={cat} value={cat} />
                      ))}
                    </datalist>
                    <p className="text-xs text-muted-foreground">
                      💡 You can select from {categories.length} existing categories (click the dropdown arrow) or type a new category name
                    </p>
                  </>
                )}
                {(!categories || categories.length === 0) && !categoriesLoading && (
                  <p className="text-xs text-muted-foreground">
                    💡 Type a category name (e.g., &quot;Appetizers&quot;, &quot;Main Course&quot;, &quot;Desserts&quot;). The category will be created automatically when you save this menu item.
                  </p>
                )}
              </div>
              {errors.category && (
                <p className="text-sm text-destructive">
                  {errors.category.message}
                </p>
              )}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="space-y-2">
              <Label htmlFor="dietaryType">Dietary Type *</Label>
              <select
                id="dietaryType"
                {...register("dietaryType")}
                className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2"
              >
                <option value="VEG">🟢 Vegetarian</option>
                <option value="NON_VEG">🔴 Non-Vegetarian</option>
                <option value="VEGAN">🌱 Vegan</option>
                <option value="OTHER">⚪ Other</option>
              </select>
              {errors.dietaryType && (
                <p className="text-sm text-destructive">{errors.dietaryType.message}</p>
              )}
            </div>

            <div className="space-y-2">
              <ImageUpload
                value={watch("image")}
                onChange={(url) => setValue("image", url)}
                label="Image"
              />
              {errors.image && (
                <p className="text-sm text-destructive">{errors.image.message}</p>
              )}
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="available"
              {...register("available")}
              className="h-4 w-4 rounded border-gray-300"
            />
            <Label htmlFor="available" className="cursor-pointer">
              Available
            </Label>
          </div>

          <div className="flex gap-2 pt-4">
            <Button type="submit" disabled={isLoading} className="flex-1">
              {isLoading && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              {isEditing ? "Update" : "Create"}
            </Button>
            {onCancel && (
              <Button type="button" variant="outline" onClick={onCancel}>
                Cancel
              </Button>
            )}
          </div>
        </form>
      </CardContent>
    </Card>
  );
}

