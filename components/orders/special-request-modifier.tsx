"use client";

import { useState } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Badge } from "@/components/ui/badge";
import { Edit, Send, X, CheckCircle2 } from "lucide-react";
import { toast } from "sonner";
import { motion, AnimatePresence } from "framer-motion";

interface OrderItem {
  id: string;
  menuItem: {
    name: string;
  };
  specialInstructions?: string | null;
}

interface SpecialRequestModifierProps {
  orderId: string;
  orderItem: OrderItem;
  currentStatus: string;
  onUpdate?: () => void;
}

export function SpecialRequestModifier({
  orderId,
  orderItem,
  currentStatus,
  onUpdate,
}: SpecialRequestModifierProps) {
  const [isEditing, setIsEditing] = useState(false);
  const [request, setRequest] = useState(orderItem.specialInstructions || "");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);

  // Only allow modification if order is pending or confirmed
  const canModify = currentStatus === "PENDING" || currentStatus === "CONFIRMED";

  const handleSubmit = async () => {
    if (!canModify) {
      toast.error("Cannot modify request at this stage");
      return;
    }

    setLoading(true);
    try {
      const response = await fetch(`/api/orders/${orderId}/items/${orderItem.id}/request`, {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          specialInstructions: request.trim() || null,
        }),
      });

      if (response.ok) {
        toast.success("Special request updated");
        setIsEditing(false);
        setSubmitted(true);
        onUpdate?.();
      } else {
        throw new Error("Failed to update request");
      }
    } catch (error) {
      console.error("Error updating request:", error);
      toast.error("Failed to update special request");
    } finally {
      setLoading(false);
    }
  };

  if (!canModify && !orderItem.specialInstructions) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2 text-base">
          <Edit className="h-4 w-4" />
          Special Request
        </CardTitle>
        <CardDescription className="text-xs">
          {orderItem.menuItem.name}
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-3">
        {!isEditing ? (
          <div className="space-y-2">
            {orderItem.specialInstructions ? (
              <div className="p-3 bg-muted rounded-lg">
                <p className="text-sm">{orderItem.specialInstructions}</p>
              </div>
            ) : (
              <p className="text-sm text-muted-foreground">No special requests</p>
            )}
            {canModify && (
              <Button
                variant="outline"
                size="sm"
                onClick={() => setIsEditing(true)}
                className="w-full"
              >
                <Edit className="h-3 w-3 mr-2" />
                {orderItem.specialInstructions ? "Modify Request" : "Add Request"}
              </Button>
            )}
            {submitted && (
              <Badge variant="outline" className="w-full justify-center">
                <CheckCircle2 className="h-3 w-3 mr-1" />
                Request Submitted
              </Badge>
            )}
          </div>
        ) : (
          <motion.div
            initial={{ opacity: 0, height: 0 }}
            animate={{ opacity: 1, height: "auto" }}
            exit={{ opacity: 0, height: 0 }}
            className="space-y-3"
          >
            <div className="space-y-2">
              <Label htmlFor="request">Special Instructions</Label>
              <Textarea
                id="request"
                value={request}
                onChange={(e) => setRequest(e.target.value)}
                placeholder="E.g., No onions, extra spicy, well done..."
                rows={3}
              />
            </div>
            <div className="flex gap-2">
              <Button
                onClick={handleSubmit}
                disabled={loading}
                size="sm"
                className="flex-1"
              >
                <Send className="h-3 w-3 mr-2" />
                {loading ? "Submitting..." : "Submit"}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  setIsEditing(false);
                  setRequest(orderItem.specialInstructions || "");
                }}
                size="sm"
              >
                <X className="h-3 w-3" />
              </Button>
            </div>
          </motion.div>
        )}
      </CardContent>
    </Card>
  );
}

