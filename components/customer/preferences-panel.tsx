"use client";

import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { Loader2, Save, X } from "lucide-react";
import { useState, useEffect } from "react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface PreferencesPanelProps {
  userId?: string;
  onClose?: () => void;
}

interface Preferences {
  favoriteItems?: string[];
  dietaryRestrictions?: string[];
  favoriteCategories?: string[];
  priceRange?: { min?: number; max?: number };
  allergies?: string[];
  spiceLevel?: "MILD" | "MEDIUM" | "SPICY";
}

async function fetchPreferences() {
  const response = await fetch("/api/customers/preferences");
  if (!response.ok) {
    throw new Error("Failed to fetch preferences");
  }
  const data = await response.json();
  return data.preferences as Preferences | null;
}

async function updatePreferences(preferences: Partial<Preferences>) {
  const response = await fetch("/api/customers/preferences", {
    method: "PUT",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(preferences),
  });
  if (!response.ok) {
    throw new Error("Failed to update preferences");
  }
  return response.json();
}

export function PreferencesPanel({ userId, onClose }: PreferencesPanelProps) {
  const queryClient = useQueryClient();
  const [spiceLevel, setSpiceLevel] = useState<"MILD" | "MEDIUM" | "SPICY" | undefined>();
  const [dietaryRestrictions, setDietaryRestrictions] = useState<Set<string>>(new Set());

  const { data: preferences, isLoading } = useQuery({
    queryKey: ["preferences"],
    queryFn: fetchPreferences,
  });

  const updateMutation = useMutation({
    mutationFn: updatePreferences,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["preferences"] });
      toast.success("Preferences saved!");
      onClose?.();
    },
    onError: () => {
      toast.error("Failed to save preferences");
    },
  });

  // Initialize state from preferences
  useEffect(() => {
    if (preferences) {
      setSpiceLevel(preferences.spiceLevel);
      if (preferences.dietaryRestrictions) {
        setDietaryRestrictions(new Set(preferences.dietaryRestrictions));
      }
    }
  }, [preferences]);

  const toggleDietaryRestriction = (type: string) => {
    setDietaryRestrictions((prev) => {
      const next = new Set(prev);
      if (next.has(type)) {
        next.delete(type);
      } else {
        next.add(type);
      }
      return next;
    });
  };

  const handleSave = () => {
    updateMutation.mutate({
      spiceLevel,
      dietaryRestrictions: Array.from(dietaryRestrictions),
    });
  };

  const dietaryTypes = [
    { value: "VEG", label: "Vegetarian" },
    { value: "NON_VEG", label: "Non-Vegetarian" },
    { value: "VEGAN", label: "Vegan" },
  ];

  if (isLoading) {
    return (
      <div className="flex items-center justify-center py-12">
        <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
      </div>
    );
  }

  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, y: -20 }}
    >
      <Card className="border-0 shadow-lg">
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="text-2xl font-bold text-charcoal">
              Preferences
            </CardTitle>
            {onClose && (
              <Button
                variant="ghost"
                size="icon"
                onClick={onClose}
                className="h-8 w-8"
              >
                <X className="h-4 w-4" />
              </Button>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Spice Level */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Preferred Spice Level
            </Label>
            <RadioGroup
              value={spiceLevel || ""}
              onValueChange={(value) =>
                setSpiceLevel(value as "MILD" | "MEDIUM" | "SPICY")
              }
              className="flex gap-4"
            >
              {[
                { value: "MILD", label: "Mild" },
                { value: "MEDIUM", label: "Medium" },
                { value: "SPICY", label: "Spicy" },
              ].map((option) => (
                <div key={option.value} className="flex items-center space-x-2">
                  <RadioGroupItem value={option.value} id={option.value} />
                  <Label
                    htmlFor={option.value}
                    className="cursor-pointer font-normal"
                  >
                    {option.label}
                  </Label>
                </div>
              ))}
            </RadioGroup>
          </div>

          {/* Dietary Restrictions */}
          <div>
            <Label className="text-base font-semibold mb-3 block">
              Dietary Preferences
            </Label>
            <div className="flex flex-wrap gap-2">
              {dietaryTypes.map((type) => {
                const isSelected = dietaryRestrictions.has(type.value);
                return (
                  <Badge
                    key={type.value}
                    variant={isSelected ? "default" : "outline"}
                    className={`
                      px-4 py-2 cursor-pointer transition-all
                      ${
                        isSelected
                          ? "bg-terracotta text-white"
                          : "bg-white border-2 border-charcoal/20 hover:border-terracotta/50"
                      }
                    `}
                    onClick={() => toggleDietaryRestriction(type.value)}
                  >
                    {type.label}
                  </Badge>
                );
              })}
            </div>
          </div>

          {/* Save Button */}
          <Button
            className="w-full h-12 text-base font-semibold bg-terracotta hover:bg-terracotta/90"
            onClick={handleSave}
            disabled={updateMutation.isPending}
          >
            {updateMutation.isPending ? (
              <>
                <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                Saving...
              </>
            ) : (
              <>
                <Save className="mr-2 h-5 w-5" />
                Save Preferences
              </>
            )}
          </Button>
        </CardContent>
      </Card>
    </motion.div>
  );
}

