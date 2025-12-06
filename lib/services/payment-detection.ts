/**
 * Payment Method Detection Service
 * Detects card type from BIN (Bank Identification Number)
 */

export type CardType = "visa" | "mastercard" | "amex" | "discover" | "diners" | "jcb" | "unionpay" | "unknown";

export interface CardInfo {
  type: CardType;
  brand: string;
  valid: boolean;
  length: number;
  luhn: boolean;
}

/**
 * Card type patterns (BIN ranges)
 */
const CARD_PATTERNS: Array<{ type: CardType; patterns: Array<RegExp | number[]> }> = [
  {
    type: "visa",
    patterns: [/^4/],
  },
  {
    type: "mastercard",
    patterns: [/^5[1-5]/, /^2[2-7]/],
  },
  {
    type: "amex",
    patterns: [/^3[47]/],
  },
  {
    type: "discover",
    patterns: [/^6(?:011|5)/],
  },
  {
    type: "diners",
    patterns: [/^3[0689]/, /^30[0-5]/],
  },
  {
    type: "jcb",
    patterns: [/^(?:2131|1800|35)/],
  },
  {
    type: "unionpay",
    patterns: [/^62/],
  },
];

/**
 * Detect card type from card number
 */
export function detectCardType(cardNumber: string): CardType {
  // Remove spaces and non-digits
  const cleaned = cardNumber.replace(/\D/g, "");

  if (cleaned.length < 4) {
    return "unknown";
  }

  // Check each card type pattern
  for (const { type, patterns } of CARD_PATTERNS) {
    for (const pattern of patterns) {
      if (pattern instanceof RegExp) {
        if (pattern.test(cleaned)) {
          return type;
        }
      } else if (Array.isArray(pattern)) {
        // Range check (e.g., [510000, 559999])
        const bin = parseInt(cleaned.substring(0, 6));
        if (bin >= pattern[0] && bin <= pattern[1]) {
          return type;
        }
      }
    }
  }

  return "unknown";
}

/**
 * Get card brand name
 */
export function getCardBrand(cardType: CardType): string {
  const brands: Record<CardType, string> = {
    visa: "Visa",
    mastercard: "Mastercard",
    amex: "American Express",
    discover: "Discover",
    diners: "Diners Club",
    jcb: "JCB",
    unionpay: "UnionPay",
    unknown: "Unknown",
  };

  return brands[cardType];
}

/**
 * Validate card number using Luhn algorithm
 */
export function validateCardNumber(cardNumber: string): boolean {
  const cleaned = cardNumber.replace(/\D/g, "");

  if (cleaned.length < 13 || cleaned.length > 19) {
    return false;
  }

  let sum = 0;
  let isEven = false;

  // Process from right to left
  for (let i = cleaned.length - 1; i >= 0; i--) {
    let digit = parseInt(cleaned[i]);

    if (isEven) {
      digit *= 2;
      if (digit > 9) {
        digit -= 9;
      }
    }

    sum += digit;
    isEven = !isEven;
  }

  return sum % 10 === 0;
}

/**
 * Get card info (type, brand, validation)
 */
export function getCardInfo(cardNumber: string): CardInfo {
  const cleaned = cardNumber.replace(/\D/g, "");
  const type = detectCardType(cardNumber);
  const brand = getCardBrand(type);
  const valid = validateCardNumber(cardNumber);

  // Expected lengths by card type
  const expectedLengths: Record<CardType, number[]> = {
    visa: [13, 16],
    mastercard: [16],
    amex: [15],
    discover: [16],
    diners: [14],
    jcb: [16],
    unionpay: [16, 19],
    unknown: [13, 16, 19],
  };

  const validLength = expectedLengths[type].includes(cleaned.length);

  return {
    type,
    brand,
    valid: valid && validLength,
    length: cleaned.length,
    luhn: valid,
  };
}

/**
 * Format card number with spaces
 */
export function formatCardNumber(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\D/g, "");
  const type = detectCardType(cleaned);

  // Format based on card type
  if (type === "amex") {
    // Amex: 4-6-5 format
    return cleaned
      .replace(/(\d{4})(\d{6})(\d{5})/, "$1 $2 $3")
      .trim();
  } else {
    // Most cards: 4-4-4-4 format
    return cleaned
      .replace(/(\d{4})(?=\d)/g, "$1 ")
      .trim();
  }
}

/**
 * Mask card number (show only last 4 digits)
 */
export function maskCardNumber(cardNumber: string): string {
  const cleaned = cardNumber.replace(/\D/g, "");
  if (cleaned.length < 4) {
    return cardNumber;
  }

  const last4 = cleaned.slice(-4);
  const masked = "•".repeat(Math.max(0, cleaned.length - 4));
  
  return `${masked}${last4}`;
}

