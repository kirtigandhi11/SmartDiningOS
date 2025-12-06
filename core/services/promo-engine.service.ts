import { prisma } from "@/lib/prisma";
import {
  PromotionType,
  DiscountType,
  OccasionType,
} from "@prisma/client";
import { detectCustomerOccasions, getTodayOccasion } from "./occasion-detection.service";

interface DiscountResult {
  applicable: boolean;
  discountAmount: number;
  finalAmount: number;
  promotionId?: string;
  promotionCode?: string;
  promotionName?: string;
  message?: string;
}

interface ApplyPromoParams {
  orderAmount: number;
  userId?: string;
  restaurantId?: string;
  promoCode?: string;
  tableId?: string;
}

/**
 * Apply promotional discounts to an order
 */
export async function applyPromotions(
  params: ApplyPromoParams
): Promise<DiscountResult> {
  const { orderAmount, userId, restaurantId, promoCode, tableId } = params;

  // If promo code provided, try to apply it
  if (promoCode) {
    const codeResult = await applyPromoCode(promoCode, orderAmount, userId, restaurantId);
    if (codeResult.applicable) {
      return codeResult;
    }
  }

  // Auto-apply occasion-based promotions
  if (userId) {
    const occasionResult = await applyOccasionPromo(
      userId,
      orderAmount,
      restaurantId
    );
    if (occasionResult.applicable) {
      return occasionResult;
    }
  }

  // Check time-based promotions
  const timeBasedResult = await applyTimeBasedPromo(
    orderAmount,
    restaurantId,
    tableId
  );
  if (timeBasedResult.applicable) {
    return timeBasedResult;
  }

  // Check first order promotion
  if (userId) {
    const firstOrderResult = await applyFirstOrderPromo(
      userId,
      orderAmount,
      restaurantId
    );
    if (firstOrderResult.applicable) {
      return firstOrderResult;
    }
  }

  return {
    applicable: false,
    discountAmount: 0,
    finalAmount: orderAmount,
  };
}

/**
 * Apply promo code
 */
async function applyPromoCode(
  code: string,
  orderAmount: number,
  userId?: string,
  restaurantId?: string
): Promise<DiscountResult> {
  try {
    const promotion = await prisma.promotion.findUnique({
      where: { code },
    });

    if (!promotion || !promotion.isActive) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Check if promotion is valid
    const now = new Date();
    if (now < promotion.startDate || now > promotion.endDate) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Check restaurant match
    if (promotion.restaurantId && promotion.restaurantId !== restaurantId) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Check minimum order amount
    if (promotion.minOrderAmount && orderAmount < promotion.minOrderAmount) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
        message: `Minimum order of ₹${promotion.minOrderAmount} required`,
      };
    }

    // Check usage limits
    if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
        message: "Promo code has reached its usage limit",
      };
    }

    // Check per-user limit
    if (userId && promotion.perUserLimit) {
      const userRedemptions = await prisma.promotionRedemption.count({
        where: {
          promotionId: promotion.id,
          userId,
        },
      });

      if (userRedemptions >= promotion.perUserLimit) {
        return {
          applicable: false,
          discountAmount: 0,
          finalAmount: orderAmount,
          message: "You have already used this promo code",
        };
      }
    }

    // Calculate discount
    const discountAmount = calculateDiscount(
      orderAmount,
      promotion.discountType,
      promotion.discountValue,
      promotion.maxDiscount
    );

    return {
      applicable: true,
      discountAmount,
      finalAmount: orderAmount - discountAmount,
      promotionId: promotion.id,
      promotionCode: promotion.code || undefined,
      promotionName: promotion.name,
      message: `Applied ${promotion.name}`,
    };
  } catch (error) {
    console.error("Error applying promo code:", error);
    return {
      applicable: false,
      discountAmount: 0,
      finalAmount: orderAmount,
    };
  }
}

/**
 * Apply occasion-based promotion
 */
async function applyOccasionPromo(
  userId: string,
  orderAmount: number,
  restaurantId?: string
): Promise<DiscountResult> {
  try {
    const todayOccasion = await getTodayOccasion(userId);
    if (!todayOccasion) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Find active occasion-based promotions
    const promotions = await prisma.promotion.findMany({
      where: {
        type: PromotionType.OCCASION,
        occasionType: todayOccasion.type,
        isActive: true,
        restaurantId: restaurantId || undefined,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });

    if (promotions.length === 0) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Use the first applicable promotion
    const promotion = promotions[0];

    // Check minimum order amount
    if (promotion.minOrderAmount && orderAmount < promotion.minOrderAmount) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Check usage limits
    if (promotion.usageLimit && promotion.usageCount >= promotion.usageLimit) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    // Check per-user limit
    if (promotion.perUserLimit) {
      const userRedemptions = await prisma.promotionRedemption.count({
        where: {
          promotionId: promotion.id,
          userId,
        },
      });

      if (userRedemptions >= promotion.perUserLimit) {
        return {
          applicable: false,
          discountAmount: 0,
          finalAmount: orderAmount,
        };
      }
    }

    const discountAmount = calculateDiscount(
      orderAmount,
      promotion.discountType,
      promotion.discountValue,
      promotion.maxDiscount
    );

    return {
      applicable: true,
      discountAmount,
      finalAmount: orderAmount - discountAmount,
      promotionId: promotion.id,
      promotionCode: promotion.code || undefined,
      promotionName: promotion.name,
      message: `🎉 ${todayOccasion.name} Special! ${promotion.name} applied`,
    };
  } catch (error) {
    console.error("Error applying occasion promo:", error);
    return {
      applicable: false,
      discountAmount: 0,
      finalAmount: orderAmount,
    };
  }
}

/**
 * Apply time-based promotions (happy hour, off-peak)
 */
async function applyTimeBasedPromo(
  orderAmount: number,
  restaurantId?: string,
  tableId?: string
): Promise<DiscountResult> {
  try {
    const now = new Date();
    const hour = now.getHours();
    const dayOfWeek = now.getDay(); // 0 = Sunday, 6 = Saturday

    // Check for off-peak promotions (typically weekdays 2-5 PM)
    const isOffPeak = dayOfWeek >= 1 && dayOfWeek <= 5 && hour >= 14 && hour < 17;

    if (!isOffPeak) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const promotions = await prisma.promotion.findMany({
      where: {
        type: PromotionType.TIME_BASED,
        isActive: true,
        restaurantId: restaurantId || undefined,
        startDate: { lte: now },
        endDate: { gte: now },
      },
    });

    if (promotions.length === 0) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const promotion = promotions[0];

    if (promotion.minOrderAmount && orderAmount < promotion.minOrderAmount) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const discountAmount = calculateDiscount(
      orderAmount,
      promotion.discountType,
      promotion.discountValue,
      promotion.maxDiscount
    );

    return {
      applicable: true,
      discountAmount,
      finalAmount: orderAmount - discountAmount,
      promotionId: promotion.id,
      promotionCode: promotion.code || undefined,
      promotionName: promotion.name,
      message: "⏰ Off-Peak Discount Applied!",
    };
  } catch (error) {
    console.error("Error applying time-based promo:", error);
    return {
      applicable: false,
      discountAmount: 0,
      finalAmount: orderAmount,
    };
  }
}

/**
 * Apply first order promotion
 */
async function applyFirstOrderPromo(
  userId: string,
  orderAmount: number,
  restaurantId?: string
): Promise<DiscountResult> {
  try {
    // Check if user has previous orders
    const orderCount = await prisma.order.count({
      where: {
        userId,
        restaurantId: restaurantId || undefined,
        status: {
          in: ["COMPLETED", "SERVED"],
        },
      },
    });

    if (orderCount > 0) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const promotions = await prisma.promotion.findMany({
      where: {
        type: PromotionType.FIRST_ORDER,
        isActive: true,
        restaurantId: restaurantId || undefined,
        startDate: { lte: new Date() },
        endDate: { gte: new Date() },
      },
    });

    if (promotions.length === 0) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const promotion = promotions[0];

    if (promotion.minOrderAmount && orderAmount < promotion.minOrderAmount) {
      return {
        applicable: false,
        discountAmount: 0,
        finalAmount: orderAmount,
      };
    }

    const discountAmount = calculateDiscount(
      orderAmount,
      promotion.discountType,
      promotion.discountValue,
      promotion.maxDiscount
    );

    return {
      applicable: true,
      discountAmount,
      finalAmount: orderAmount - discountAmount,
      promotionId: promotion.id,
      promotionCode: promotion.code || undefined,
      promotionName: promotion.name,
      message: "🎁 Welcome! First Order Discount Applied",
    };
  } catch (error) {
    console.error("Error applying first order promo:", error);
    return {
      applicable: false,
      discountAmount: 0,
      finalAmount: orderAmount,
    };
  }
}

/**
 * Calculate discount amount
 */
function calculateDiscount(
  orderAmount: number,
  discountType: DiscountType,
  discountValue: number,
  maxDiscount?: number | null
): number {
  let discount = 0;

  if (discountType === DiscountType.PERCENTAGE) {
    discount = (orderAmount * discountValue) / 100;
  } else if (discountType === DiscountType.FIXED) {
    discount = Math.min(discountValue, orderAmount);
  }

  // Apply max discount cap
  if (maxDiscount && discount > maxDiscount) {
    discount = maxDiscount;
  }

  // Ensure discount doesn't exceed order amount
  return Math.min(discount, orderAmount);
}

/**
 * Track promotion redemption (with fraud prevention)
 */
export async function trackRedemption(
  promotionId: string,
  orderId: string,
  userId: string | undefined,
  discountAmount: number,
  orderAmount: number,
  ipAddress?: string,
  userAgent?: string
): Promise<void> {
  try {
    // Fraud prevention checks
    if (userId) {
      // Check for suspicious activity (multiple redemptions in short time)
      const recentRedemptions = await prisma.promotionRedemption.count({
        where: {
          userId,
          redeemedAt: {
            gte: new Date(Date.now() - 60 * 60 * 1000), // Last hour
          },
        },
      });

      if (recentRedemptions > 5) {
        throw new Error("Too many redemptions in short time");
      }
    }

    // Create redemption record
    await prisma.promotionRedemption.create({
      data: {
        promotionId,
        orderId,
        userId,
        discountAmount,
        orderAmount,
        ipAddress,
        userAgent,
      },
    });

    // Update promotion usage count
    await prisma.promotion.update({
      where: { id: promotionId },
      data: {
        usageCount: {
          increment: 1,
        },
      },
    });
  } catch (error) {
    console.error("Error tracking redemption:", error);
    throw error;
  }
}

