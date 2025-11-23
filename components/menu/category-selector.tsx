"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchCategories } from "@/lib/api/menu";
import { Button } from "@/components/ui/button";
import { Loader2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface CategorySelectorProps {
  restaurantId?: string;
  selectedCategory: string;
  onCategoryChange: (category: string) => void;
}

export function CategorySelector({
  restaurantId,
  selectedCategory,
  onCategoryChange,
}: CategorySelectorProps) {
  const { data, isLoading } = useQuery({
    queryKey: ["categories", restaurantId],
    queryFn: () => fetchCategories(restaurantId),
  });

  const categories = data || [];

  if (isLoading) {
    return (
      <div className="flex items-center gap-2">
        <Loader2 className="h-4 w-4 animate-spin" />
        <span className="text-sm text-muted-foreground">Loading categories...</span>
      </div>
    );
  }

  return (
    <div className="flex flex-wrap gap-2">
      <Button
        variant={selectedCategory === "all" ? "default" : "outline"}
        size="sm"
        onClick={() => onCategoryChange("all")}
      >
        All
      </Button>
      {categories.map((category) => (
        <Button
          key={category}
          variant={selectedCategory === category ? "default" : "outline"}
          size="sm"
          onClick={() => onCategoryChange(category)}
        >
          {category}
        </Button>
      ))}
    </div>
  );
}

