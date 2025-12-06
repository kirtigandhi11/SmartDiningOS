"use client";

import Image from "next/image";
import { MenuItem } from "@prisma/client";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { ShoppingCart, Plus, Minus, Edit, Trash2, Copy, CheckSquare, Square } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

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
  priority?: boolean;
}

// Generate abstract color based on item name (deterministic)
const getAbstractColor = (name: string): string => {
  const colors = [
    "bg-terracotta/20",
    "bg-charcoal/10",
    "bg-sand",
    "bg-terracotta/30",
    "bg-charcoal/5",
  ];
  const index = name.charCodeAt(0) % colors.length;
  return colors[index];
};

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
  priority = false,
}: MenuItemCardProps) {
  const [isHovered, setIsHovered] = useState(false);
  const [isAdding, setIsAdding] = useState(false);

  const handleAdd = () => {
    if (onAddToCart) {
      setIsAdding(true);
      onAddToCart(item);
      // Reset animation state after animation completes
      setTimeout(() => setIsAdding(false), 400);
    }
  };

  const handleQuantityChange = (delta: number) => {
    if (onQuantityChange) {
      const newQuantity = Math.max(0, quantity + delta);
      onQuantityChange(item.id, newQuantity);
    }
  };

  const abstractColor = getAbstractColor(item.name);

  return (
    <Card
      className={cn(
        "overflow-hidden border-0 shadow-micro hover:shadow-soft transition-all duration-300 group rounded-lg",
        isSelected && "ring-2 ring-terracotta",
        isAdding && "animate-origami-fold"
      )}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* Image container - show image always if available, fallback to abstract color */}
      <div className="relative w-full h-32 md:h-48 bg-sand overflow-hidden rounded-t-lg">
        {/* Abstract color block - fallback when no image */}
        {!item.image && (
          <div className={cn(
            "absolute inset-0",
            abstractColor
          )} />
        )}
        
        {/* Image - always visible if exists */}
        {item.image && (
          <div className="absolute inset-0">
            <Image
              src={item.image}
              alt={item.name}
              fill
              className={cn(
                "object-cover transition-transform duration-500",
                isHovered && "scale-110"
              )}
              sizes="(max-width: 768px) 100vw, (max-width: 1200px) 33vw, 25vw"
              priority={priority}
            />
            {/* Overlay gradient for better text readability */}
            <div className="absolute inset-0 bg-gradient-to-t from-charcoal/20 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
          </div>
        )}

        {/* Minimalist icon overlay - only show when no image or on hover */}
        {(!item.image || isHovered) && (
          <div className="absolute inset-0 flex items-center justify-center z-[1]">
            <div className={cn(
              "w-16 h-16 border-2 border-charcoal/20 rounded-full flex items-center justify-center bg-white/50 backdrop-blur-sm",
              item.image ? "opacity-0 group-hover:opacity-100" : "opacity-100",
              "transition-opacity duration-300"
            )}>
              <div className="w-8 h-0.5 bg-charcoal/40" />
            </div>
          </div>
        )}

        {!item.available && (
          <div className="absolute inset-0 bg-charcoal/70 flex items-center justify-center z-10 backdrop-blur-[2px]">
            <Badge variant="destructive" className="text-sm px-3 py-1.5 shadow-lg">
              Unavailable
            </Badge>
          </div>
        )}
      </div>

      <CardContent className="p-4 md:p-6 space-y-3">
        {/* Header */}
        <div className="space-y-1">
          <div className="flex items-start justify-between gap-2">
            <h3 className="text-lg md:text-xl font-bold text-charcoal line-clamp-2 leading-tight">
              {item.name}
            </h3>
            <Badge variant="outline" className="ml-2 text-xs border-charcoal/20 text-charcoal/60 shrink-0">
              {item.category}
            </Badge>
          </div>
          {item.description && (
            <p className="text-sm text-muted-foreground line-clamp-2 leading-relaxed">
              {item.description}
            </p>
          )}
        </div>

        {/* Price and Actions */}
        <div className="flex items-center justify-between pt-2 border-t border-charcoal/10">
          <div className="flex items-baseline gap-1">
            <span className="text-2xl md:text-3xl font-bold text-charcoal">₹{item.price.toFixed(2)}</span>
          </div>

          <div className="flex items-center gap-2">
            {onSelect && (
              <Button
                variant="ghost"
                size="icon"
                onClick={() => onSelect(!isSelected)}
                className="h-8 w-8"
              >
                {isSelected ? (
                  <CheckSquare className="h-4 w-4 text-terracotta" />
                ) : (
                  <Square className="h-4 w-4 text-charcoal/40" />
                )}
              </Button>
            )}

            {showAdminActions && (
              <>
                {onDuplicate && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDuplicate(item)}
                    className="h-8 w-8 text-charcoal/60 hover:text-terracotta"
                    title="Duplicate"
                  >
                    <Copy className="h-4 w-4" />
                  </Button>
                )}
                {onEdit && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onEdit(item)}
                    className="h-8 w-8 text-charcoal/60 hover:text-terracotta"
                    title="Edit"
                  >
                    <Edit className="h-4 w-4" />
                  </Button>
                )}
                {onDelete && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={() => onDelete(item.id)}
                    className="h-8 w-8 text-charcoal/60 hover:text-destructive"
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
                  <div className="flex items-center gap-2 border border-charcoal/20 rounded-md px-2 py-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(-1)}
                      disabled={!item.available}
                      className="h-7 w-7 text-charcoal/60 hover:text-terracotta"
                    >
                      <Minus className="h-3.5 w-3.5" />
                    </Button>
                    <span className="w-6 text-center text-sm font-medium text-charcoal">
                      {quantity}
                    </span>
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => handleQuantityChange(1)}
                      disabled={!item.available}
                      className="h-7 w-7 text-charcoal/60 hover:text-terracotta"
                    >
                      <Plus className="h-3.5 w-3.5" />
                    </Button>
                  </div>
                ) : (
                  <Button
                    onClick={handleAdd}
                    disabled={!item.available || isAdding}
                    className="bg-terracotta hover:bg-terracotta/90 text-white h-12 min-h-[48px] px-6 text-base font-semibold transition-colors shadow-md hover:shadow-lg"
                  >
                    <Plus className="h-5 w-5 mr-2" />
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
