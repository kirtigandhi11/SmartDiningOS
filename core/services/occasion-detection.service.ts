import { prisma } from "@/lib/prisma";
import { OccasionType } from "@prisma/client";

interface Occasion {
  type: OccasionType;
  name: string;
  date: Date;
  isToday: boolean;
  daysUntil: number;
  metadata?: Record<string, any>;
}

interface CustomerOccasionData {
  customerId: string;
  userId: string;
  dateOfBirth?: Date | null;
  occasions: Occasion[];
}

/**
 * Detect special occasions for a customer
 */
export async function detectCustomerOccasions(
  userId: string
): Promise<Occasion[]> {
  try {
    const user = await prisma.user.findUnique({
      where: { id: userId },
      include: {
        customer: {
          include: {
            occasions: true,
          },
        },
      },
    });

    if (!user || !user.customer) {
      return [];
    }

    const occasions: Occasion[] = [];
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    // Check birthday
    if (user.dateOfBirth) {
      const birthday = new Date(user.dateOfBirth);
      const thisYearBirthday = new Date(
        today.getFullYear(),
        birthday.getMonth(),
        birthday.getDate()
      );
      const nextYearBirthday = new Date(
        today.getFullYear() + 1,
        birthday.getMonth(),
        birthday.getDate()
      );

      const daysUntil = Math.ceil(
        (thisYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      const daysUntilNext = Math.ceil(
        (nextYearBirthday.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );

      const isToday = daysUntil === 0;
      const closestDays = daysUntil >= 0 ? daysUntil : daysUntilNext;

      occasions.push({
        type: OccasionType.BIRTHDAY,
        name: "Birthday",
        date: isToday ? thisYearBirthday : (daysUntil >= 0 ? thisYearBirthday : nextYearBirthday),
        isToday,
        daysUntil: closestDays,
        metadata: {
          age: today.getFullYear() - birthday.getFullYear(),
        },
      });
    }

    // Check custom occasions from database
    for (const occasion of user.customer.occasions) {
      const occasionDate = new Date(occasion.date);
      occasionDate.setHours(0, 0, 0, 0);

      // For recurring occasions, check this year's date
      let checkDate = new Date(
        today.getFullYear(),
        occasionDate.getMonth(),
        occasionDate.getDate()
      );

      // If date has passed this year and it's recurring, check next year
      if (checkDate < today && occasion.isRecurring) {
        checkDate = new Date(
          today.getFullYear() + 1,
          occasionDate.getMonth(),
          occasionDate.getDate()
        );
      }

      const daysUntil = Math.ceil(
        (checkDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
      );
      const isToday = daysUntil === 0;

      occasions.push({
        type: occasion.occasionType,
        name: getOccasionName(occasion.occasionType),
        date: checkDate,
        isToday,
        daysUntil,
        metadata: occasion.metadata as Record<string, any> | undefined,
      });
    }

    // Check holidays and festivals
    const holidays = detectHolidays(today);
    occasions.push(...holidays);

    // Sort by days until (soonest first)
    return occasions.sort((a, b) => a.daysUntil - b.daysUntil);
  } catch (error) {
    console.error("Error detecting occasions:", error);
    return [];
  }
}

/**
 * Detect current holidays and festivals
 */
function detectHolidays(today: Date): Occasion[] {
  const occasions: Occasion[] = [];
  const month = today.getMonth();
  const date = today.getDate();
  const year = today.getFullYear();

  // New Year's Day
  if (month === 0 && date === 1) {
    occasions.push({
      type: OccasionType.HOLIDAY,
      name: "New Year's Day",
      date: today,
      isToday: true,
      daysUntil: 0,
    });
  }

  // Valentine's Day
  if (month === 1 && date === 14) {
    occasions.push({
      type: OccasionType.HOLIDAY,
      name: "Valentine's Day",
      date: today,
      isToday: true,
      daysUntil: 0,
    });
  }

  // Diwali (approximate - would need proper calendar calculation)
  // This is a placeholder - in production, use a proper Indian calendar library
  const diwaliDate = getDiwaliDate(year);
  const daysUntilDiwali = Math.ceil(
    (diwaliDate.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysUntilDiwali >= 0 && daysUntilDiwali <= 7) {
    occasions.push({
      type: OccasionType.FESTIVAL,
      name: "Diwali",
      date: diwaliDate,
      isToday: daysUntilDiwali === 0,
      daysUntil: daysUntilDiwali,
    });
  }

  // Christmas
  const christmas = new Date(year, 11, 25);
  const daysUntilChristmas = Math.ceil(
    (christmas.getTime() - today.getTime()) / (1000 * 60 * 60 * 24)
  );
  if (daysUntilChristmas >= 0 && daysUntilChristmas <= 7) {
    occasions.push({
      type: OccasionType.HOLIDAY,
      name: "Christmas",
      date: christmas,
      isToday: daysUntilChristmas === 0,
      daysUntil: daysUntilChristmas,
    });
  }

  return occasions;
}

/**
 * Get Diwali date (simplified - use proper calendar in production)
 */
function getDiwaliDate(year: number): Date {
  // Diwali typically falls in October or November
  // This is a simplified calculation - use proper Indian calendar library
  return new Date(year, 10, 12); // Placeholder
}

/**
 * Get occasion display name
 */
function getOccasionName(type: OccasionType): string {
  const names: Record<OccasionType, string> = {
    BIRTHDAY: "Birthday",
    ANNIVERSARY: "Anniversary",
    HOLIDAY: "Holiday",
    FESTIVAL: "Festival",
    SEASONAL: "Seasonal",
    CUSTOMER_MILESTONE: "Milestone",
  };
  return names[type] || "Special Occasion";
}

/**
 * Check if customer has any active occasions today
 */
export async function hasActiveOccasionToday(
  userId: string
): Promise<boolean> {
  const occasions = await detectCustomerOccasions(userId);
  return occasions.some((occ) => occ.isToday);
}

/**
 * Get the most relevant occasion for today
 */
export async function getTodayOccasion(userId: string): Promise<Occasion | null> {
  const occasions = await detectCustomerOccasions(userId);
  const todayOccasion = occasions.find((occ) => occ.isToday);
  return todayOccasion || null;
}

