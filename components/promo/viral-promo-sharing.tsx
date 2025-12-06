/**
 * Viral Promo Sharing Component
 * Allows users to share promo codes and earn rewards
 */

"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Share2, Copy, Check, Gift, Users } from "lucide-react";
import { toast } from "sonner";
import { Badge } from "@/components/ui/badge";

interface ViralPromoSharingProps {
  promoCode: string;
  userId?: string;
  onShare?: (method: string) => void;
}

export function ViralPromoSharing({
  promoCode,
  userId,
  onShare,
}: ViralPromoSharingProps) {
  const [copied, setCopied] = useState(false);
  const [referralCode, setReferralCode] = useState("");

  const shareUrl = typeof window !== "undefined" 
    ? `${window.location.origin}/table?promo=${promoCode}&ref=${userId || "guest"}`
    : `/table?promo=${promoCode}&ref=${userId || "guest"}`;
  const shareText = `Check out this amazing restaurant! Use promo code ${promoCode} for special discounts! 🍽️`;

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setCopied(true);
      toast.success("Link copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch (error) {
      toast.error("Failed to copy link");
    }
  };

  const handleShare = async (method: "whatsapp" | "sms" | "email" | "link") => {
    let shareUrlWithMethod = shareUrl;

    switch (method) {
      case "whatsapp":
        shareUrlWithMethod = `https://wa.me/?text=${encodeURIComponent(shareText + " " + shareUrl)}`;
        window.open(shareUrlWithMethod, "_blank");
        break;
      case "sms":
        shareUrlWithMethod = `sms:?body=${encodeURIComponent(shareText + " " + shareUrl)}`;
        window.open(shareUrlWithMethod);
        break;
      case "email":
        shareUrlWithMethod = `mailto:?subject=Check out this restaurant!&body=${encodeURIComponent(shareText + "\n\n" + shareUrl)}`;
        window.open(shareUrlWithMethod);
        break;
      case "link":
        handleCopy();
        return;
    }

    onShare?.(method);

    // Track sharing for rewards
    if (userId) {
      try {
        await fetch("/api/promotions/share", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            userId,
            promoCode,
            method,
          }),
        });
      } catch (error) {
        console.error("Failed to track sharing:", error);
      }
    }
  };

  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <Share2 className="h-5 w-5 text-primary" />
          Share & Earn Rewards
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        <div>
          <Label>Your Promo Code</Label>
          <div className="flex gap-2 mt-1">
            <Input
              value={promoCode}
              readOnly
              className="font-mono font-bold text-lg"
            />
            <Button
              variant="outline"
              size="icon"
              onClick={() => {
                navigator.clipboard.writeText(promoCode);
                toast.success("Promo code copied!");
              }}
            >
              {copied ? (
                <Check className="h-4 w-4" />
              ) : (
                <Copy className="h-4 w-4" />
              )}
            </Button>
          </div>
        </div>

        <div>
          <Label>Share Link</Label>
          <div className="flex gap-2 mt-1">
            <Input
              value={shareUrl}
              readOnly
              className="text-xs"
            />
            <Button
              variant="outline"
              onClick={handleCopy}
            >
              {copied ? (
                <>
                  <Check className="h-4 w-4 mr-2" />
                  Copied
                </>
              ) : (
                <>
                  <Copy className="h-4 w-4 mr-2" />
                  Copy
                </>
              )}
            </Button>
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2">
          <Button
            variant="outline"
            onClick={() => handleShare("whatsapp")}
            className="flex items-center gap-2"
          >
            <Share2 className="h-4 w-4" />
            WhatsApp
          </Button>
          <Button
            variant="outline"
            onClick={() => handleShare("sms")}
            className="flex items-center gap-2"
          >
            <Share2 className="h-4 w-4" />
            SMS
          </Button>
          <Button
            variant="outline"
            onClick={() => handleShare("email")}
            className="flex items-center gap-2"
          >
            <Share2 className="h-4 w-4" />
            Email
          </Button>
          <Button
            variant="outline"
            onClick={() => handleShare("link")}
            className="flex items-center gap-2"
          >
            <Copy className="h-4 w-4" />
            Copy Link
          </Button>
        </div>

        <div className="pt-4 border-t">
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <Gift className="h-4 w-4" />
            <span>Earn rewards when friends use your code!</span>
          </div>
          <Badge variant="secondary" className="mt-2">
            <Users className="h-3 w-3 mr-1" />
            Referral Program Active
          </Badge>
        </div>
      </CardContent>
    </Card>
  );
}

