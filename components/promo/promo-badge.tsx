"use client";

import { motion } from "framer-motion";
import { Badge } from "@/components/ui/badge";
import { Sparkles } from "lucide-react";
import { cn } from "@/lib/utils";

interface PromoBadgeProps {
  label: string;
  discountAmount?: number;
  variant?: "applied" | "available";
  className?: string;
}

export function PromoBadge({
  label,
  discountAmount,
  variant = "applied",
  className,
}: PromoBadgeProps) {
  return (
    <motion.div
      initial={{ scale: 0.8, opacity: 0 }}
      animate={{ scale: 1, opacity: 1 }}
      transition={{ type: "spring", stiffness: 300 }}
      className={cn("inline-flex items-center gap-1.5", className)}
    >
      <Badge
        variant={variant === "applied" ? "default" : "outline"}
        className={cn(
          "px-3 py-1 text-xs font-semibold flex items-center gap-1.5",
          variant === "applied" &&
            "bg-green-100 text-green-800 border-green-300"
        )}
      >
        <Sparkles className="h-3 w-3" />
        {label}
        {discountAmount !== undefined && discountAmount > 0 && (
          <span className="font-bold">
            - ₹{discountAmount.toFixed(2)}
          </span>
        )}
      </Badge>
    </motion.div>
  );
}

