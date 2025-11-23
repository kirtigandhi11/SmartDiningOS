"use client";

import Image from "next/image";
import { MenuItem } from "@prisma/client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus, Minus, Edit, Trash2, Copy, CheckSquare, Square } from "lucide-react";

interface MenuItemCardProps {
  item: MenuItem;
  onAddToCart?: (item: MenuItem) => void;
  onEdit?: (item: MenuItem) => void;
  onDelete?: (itemId: string) => void;
  onDuplicate?: (item: MenuItem) => void;
  showActions?: boolean;
  showAdminActions?: boolean;
  quantity?: number;
  onQuantityChange?: (itemId: string, quantity: number) => void;
  isSelected?: boolean;
  onSelect?: (selected: boolean) => void;
}

export function MenuItemCard({
  item,
  onAddToCart,
  onEdit,
  onDelete,
  onDuplicate,
  showActions = true,
  showAdminActions = false,
  quantity = 0,
  onQuantityChange,
  isSelected = false,
  onSelect,
}: MenuItemCardProps) {
  const handleAdd = () => {
    if (onAddToCart) {
      onAddToCart(item);
    }
  };

  const handleQuantityChange = (delta: number) => {
    if (onQuantityChange) {
      const newQuantity = Math.max(0, quantity + delta);
      onQuantityChange(item.id, newQuantity);
    }
  };

  return (
    <Card
      className={`overflow-hidden hover:shadow-lg transition-shadow ${
        isSelected ? "ring-2 ring-primary" : ""
      }`}
    >
      {item.image && (
        <div className="relative w-full h-48 bg-muted">
          <Image
            src={item.image}
            alt={item.name}
            fill
            className="object-cover"
            sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
          />
          {!item.available && (
            <div className="absolute inset-0 bg-black/50 flex items-center justify-center">
              <Badge variant="destructive" className="text-lg px-4 py-2">
                Unavailable
              </Badge>
            </div>
          )}
        </div>
      )}
      <CardHeader>
        <div className="flex items-start justify-between">
          <div className="flex-1">
            <CardTitle className="text-xl">{item.name}</CardTitle>
            {item.description && (
              <CardDescription className="mt-2 line-clamp-2">
                {item.description}
              </CardDescription>
            )}
          </div>
          <div className="flex flex-col gap-1 items-end">
            <Badge variant="outline" className="ml-2">
              {item.category}
            </Badge>
            {(item as any).dietaryType && (
              <Badge
                variant={
                  (item as any).dietaryType === "VEG"
                    ? "default"
                    : (item as any).dietaryType === "NON_VEG"
                    ? "destructive"
                    : (item as any).dietaryType === "VEGAN"
                    ? "secondary"
                    : "outline"
                }
                className="ml-2 text-xs"
              >
                {(item as any).dietaryType === "VEG"
                  ? "🟢 Veg"
                  : (item as any).dietaryType === "NON_VEG"
                  ? "🔴 Non-Veg"
                  : (item as any).dietaryType === "VEGAN"
                  ? "🌱 Vegan"
                  : "⚪ Other"}
              </Badge>
            )}
          </div>
        </div>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <div className="flex items-baseline gap-2">
            <span className="text-2xl font-bold">₹{item.price.toFixed(2)}</span>
          </div>
          <div className="flex items-center gap-2">
            {onSelect && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onSelect(!isSelected)}
                className="mr-auto"
              >
                {isSelected ? (
                  <CheckSquare className="h-4 w-4 text-primary" />
                ) : (
                  <Square className="h-4 w-4" />
                )}
              </Button>
            )}
            {showAdminActions && (
              <>
                {onDuplicate && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onDuplicate(item)}
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                )}
                {onEdit && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onEdit(item)}
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="outline"
                    size="icon"
                    onClick={() => onDelete(item.id)}
                    title="Delete"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                )}
              </>
            )}
            {showActions && (
              <>
                {quantity > 0 ? (
                  <>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={!item.available}
                    >
                      <Minus className="h-4 w-4" />
                    </Button>
                    <span className="w-8 text-center font-medium">{quantity}</span>
                    <Button
                      variant="outline"
                      size="icon"
                      onClick={() => handleQuantityChange(1)}
                      disabled={!item.available}
                    >
                      <Plus className="h-4 w-4" />
                    </Button>
                  </>
                ) : (
                  <Button
                    onClick={handleAdd}
                    disabled={!item.available}
                    className="gap-2"
                  >
                    <ShoppingCart className="h-4 w-4" />
                    Add
                  </Button>
                )}
              </>
            )}
          </div>
        </div>
      </CardContent>
    </Card>
  );
}

