"use client";

import { useQuery } from "@tanstack/react-query";
import { MenuItem } from "@prisma/client";
import { fetchMenuItems } from "@/lib/api/menu";
import { MenuItemCard } from "./menu-item-card";
import { CategorySelector } from "./category-selector";
import { DietarySelector } from "./dietary-selector";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { Search, Loader2 } from "lucide-react";
import { useState } from "react";

interface MenuListProps {
  restaurantId?: string;
  onItemClick?: (item: MenuItem) => void;
  onEdit?: (item: MenuItem) => void;
  onDelete?: (itemId: string) => void;
  onDuplicate?: (item: MenuItem) => void;
  showActions?: boolean;
  showAdminActions?: boolean;
  enableBulkSelection?: boolean;
  selectedItems?: string[];
  onSelectionChange?: (itemIds: string[]) => void;
}

export function MenuList({
  restaurantId,
  onItemClick,
  onEdit,
  onDelete,
  onDuplicate,
  showActions = true,
  showAdminActions = false,
  enableBulkSelection = false,
  selectedItems = [],
  onSelectionChange,
}: MenuListProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>("all");
  const [selectedDietaryType, setSelectedDietaryType] = useState<string>("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error } = useQuery({
    queryKey: ["menu-items", restaurantId, selectedCategory, selectedDietaryType, searchQuery, page],
    queryFn: () =>
      fetchMenuItems({
        restaurantId,
        category: selectedCategory !== "all" ? selectedCategory : undefined,
        dietaryType: selectedDietaryType !== "all" ? selectedDietaryType : undefined,
        page,
        limit: 12,
      }),
  });

  // Filter by search query on client side
  const filteredItems = data?.items.filter((item) =>
    item.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    item.description?.toLowerCase().includes(searchQuery.toLowerCase())
  ) || [];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="text-center py-12">
        <p className="text-destructive">Failed to load menu items</p>
      </div>
    );
  }

  return (
    <div className="space-y-8 md:space-y-12">
      {/* Search and Filters - Modernist spacing */}
      <div className="space-y-6">
        <div className="relative">
          <Search className="absolute left-4 top-1/2 transform -translate-y-1/2 h-5 w-5 text-charcoal/40" />
          <Input
            id="menu-search"
            name="menu-search"
            placeholder="Search menu items..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="pl-12 h-12 text-base bg-white border-charcoal/10"
          />
        </div>
        <div className="space-y-4">
          <div className="bg-muted/50 rounded-lg p-4 border border-border">
            <CategorySelector
              restaurantId={restaurantId}
              selectedCategory={selectedCategory}
              onCategoryChange={setSelectedCategory}
              variant="default"
              showLabel={true}
            />
          </div>
          <DietarySelector
            selectedDietaryType={selectedDietaryType}
            onDietaryTypeChange={setSelectedDietaryType}
          />
        </div>
      </div>

      {/* Menu Items Grid */}
      {filteredItems.length === 0 ? (
        <div className="text-center py-12">
          <p className="text-muted-foreground">No menu items found</p>
        </div>
      ) : (
        <>
          {enableBulkSelection && (
            <div className="flex items-center justify-between p-3 bg-muted rounded-md">
              <span className="text-sm text-muted-foreground">
                {selectedItems.length} item(s) selected
              </span>
              <div className="flex gap-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => onSelectionChange?.([])}
                  disabled={selectedItems.length === 0}
                >
                  Clear Selection
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() =>
                    onSelectionChange?.(
                      filteredItems.map((item) => item.id)
                    )
                  }
                >
                  Select All
                </Button>
              </div>
            </div>
          )}
          <div className="grid gap-4 md:gap-6 grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {filteredItems.map((item, index) => (
              <MenuItemCard
                key={item.id}
                item={item}
                onAddToCart={onItemClick}
                onEdit={onEdit}
                onDelete={onDelete}
                onDuplicate={onDuplicate}
                showActions={showActions}
                showAdminActions={showAdminActions}
                isSelected={enableBulkSelection && selectedItems.includes(item.id)}
                onSelect={
                  enableBulkSelection
                    ? (selected) => {
                        if (selected) {
                          onSelectionChange?.([...selectedItems, item.id]);
                        } else {
                          onSelectionChange?.(
                            selectedItems.filter((id) => id !== item.id)
                          );
                        }
                      }
                    : undefined
                }
                priority={index < 4 && item.image !== null}
              />
            ))}
          </div>

          {/* Pagination */}
          {data && data.totalPages > 1 && (
            <div className="flex justify-center gap-2 mt-6">
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                disabled={page === 1}
              >
                Previous
              </Button>
              <span className="flex items-center px-4">
                Page {page} of {data.totalPages}
              </span>
              <Button
                variant="outline"
                onClick={() => setPage((p) => Math.min(data.totalPages, p + 1))}
                disabled={page === data.totalPages}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}

