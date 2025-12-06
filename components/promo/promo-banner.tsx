"use client";

import { motion, AnimatePresence } from "framer-motion";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Sparkles, Gift, X } from "lucide-react";
import { useState } from "react";
import { cn } from "@/lib/utils";

interface PromoBannerProps {
  title: string;
  message: string;
  discountAmount?: number;
  onDismiss?: () => void;
  variant?: "default" | "celebration" | "time-based";
  className?: string;
}

export function PromoBanner({
  title,
  message,
  discountAmount,
  onDismiss,
  variant = "default",
  className,
}: PromoBannerProps) {
  const [isVisible, setIsVisible] = useState(true);

  const handleDismiss = () => {
    setIsVisible(false);
    onDismiss?.();
  };

  const variantStyles = {
    default: "bg-gradient-to-r from-terracotta/10 to-terracotta/5 border-terracotta/20",
    celebration: "bg-gradient-to-r from-yellow-100 via-pink-100 to-purple-100 border-yellow-300 animate-pulse",
    "time-based": "bg-gradient-to-r from-blue-100 to-cyan-100 border-blue-300",
  };

  if (!isVisible) return null;

  return (
    <AnimatePresence>
      {isVisible && (
        <motion.div
          initial={{ opacity: 0, y: -20, scale: 0.95 }}
          animate={{ opacity: 1, y: 0, scale: 1 }}
          exit={{ opacity: 0, y: -20, scale: 0.95 }}
          transition={{
            type: "spring",
            stiffness: 300,
            damping: 25,
          }}
          className={cn("w-full", className)}
        >
          <Card
            className={cn(
              "border-2 shadow-lg overflow-hidden",
              variantStyles[variant]
            )}
          >
            <CardContent className="p-4 md:p-6">
              <div className="flex items-start gap-4">
                {/* Icon */}
                <motion.div
                  animate={{
                    rotate: [0, 10, -10, 0],
                    scale: [1, 1.1, 1],
                  }}
                  transition={{
                    duration: 2,
                    repeat: Infinity,
                    repeatDelay: 3,
                  }}
                  className="flex-shrink-0"
                >
                  {variant === "celebration" ? (
                    <Sparkles className="h-6 w-6 md:h-8 md:w-8 text-yellow-600" />
                  ) : (
                    <Gift className="h-6 w-6 md:h-8 md:w-8 text-terracotta" />
                  )}
                </motion.div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <h3 className="text-lg md:text-xl font-bold text-charcoal mb-1">
                    {title}
                  </h3>
                  <p className="text-sm md:text-base text-charcoal/80 mb-2">
                    {message}
                  </p>
                  {discountAmount !== undefined && discountAmount > 0 && (
                    <motion.div
                      initial={{ scale: 0.8 }}
                      animate={{ scale: 1 }}
                      className="inline-flex items-center gap-2 px-3 py-1 bg-white/80 rounded-full border-2 border-terracotta/30"
                    >
                      <span className="text-sm font-bold text-terracotta">
                        Save ₹{discountAmount.toFixed(2)}
                      </span>
                    </motion.div>
                  )}
                </div>

                {/* Dismiss Button */}
                {onDismiss && (
                  <Button
                    variant="ghost"
                    size="icon"
                    onClick={handleDismiss}
                    className="h-8 w-8 flex-shrink-0 text-charcoal/60 hover:text-charcoal"
                  >
                    <X className="h-4 w-4" />
                  </Button>
                )}
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}
    </AnimatePresence>
  );
}

