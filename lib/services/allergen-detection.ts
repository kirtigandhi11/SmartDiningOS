/**
 * Allergen Detection Service
 * Provides ingredient-level allergen detection for menu items
 */

// Common allergens database
export const COMMON_ALLERGENS = [
  "milk",
  "eggs",
  "fish",
  "shellfish",
  "tree nuts",
  "peanuts",
  "wheat",
  "soybeans",
  "sesame",
  "mustard",
  "sulfites",
  "gluten",
] as const;

export type Allergen = typeof COMMON_ALLERGENS[number];

// Allergen synonyms and variations
const ALLERGEN_SYNONYMS: Record<Allergen, string[]> = {
  milk: ["milk", "dairy", "cheese", "butter", "cream", "yogurt", "whey", "casein", "lactose"],
  eggs: ["egg", "eggs", "mayonnaise", "albumin", "lecithin"],
  fish: ["fish", "salmon", "tuna", "cod", "sardine", "anchovy"],
  shellfish: ["shrimp", "crab", "lobster", "prawn", "scallop", "mussel", "oyster", "shellfish"],
  "tree nuts": ["almond", "walnut", "cashew", "pistachio", "hazelnut", "pecan", "macadamia", "brazil nut", "tree nut"],
  peanuts: ["peanut", "peanuts", "groundnut"],
  wheat: ["wheat", "flour", "bread", "pasta", "noodle"],
  soybeans: ["soy", "soya", "soybean", "tofu", "tempeh", "miso", "edamame"],
  sesame: ["sesame", "tahini", "sesame seed"],
  mustard: ["mustard", "mustard seed"],
  sulfites: ["sulfite", "sulphite", "sulfur dioxide"],
  gluten: ["gluten", "wheat", "barley", "rye", "oats", "flour", "bread", "pasta"],
};

/**
 * Check if an ingredient contains allergens
 */
export function detectAllergens(ingredientName: string): Allergen[] {
  const detected: Allergen[] = [];
  const lowerIngredient = ingredientName.toLowerCase();

  for (const allergen of COMMON_ALLERGENS) {
    const synonyms = ALLERGEN_SYNONYMS[allergen];
    if (synonyms.some((synonym) => lowerIngredient.includes(synonym))) {
      detected.push(allergen);
    }
  }

  return detected;
}

/**
 * Check if a menu item contains specific allergens based on its ingredients
 */
export function checkMenuItemAllergens(
  menuItem: {
    name: string;
    description?: string | null;
    ingredients?: Array<{ name: string; inventory?: { name: string } | null }> | null;
  },
  userAllergens: Allergen[]
): {
  contains: boolean;
  detectedAllergens: Allergen[];
  safeIngredients: string[];
  unsafeIngredients: string[];
} {
  const detectedAllergens: Allergen[] = [];
  const safeIngredients: string[] = [];
  const unsafeIngredients: string[] = [];

  // Check item name and description
  const itemText = `${menuItem.name} ${menuItem.description || ""}`.toLowerCase();
  for (const allergen of COMMON_ALLERGENS) {
    const synonyms = ALLERGEN_SYNONYMS[allergen];
    if (synonyms.some((synonym) => itemText.includes(synonym))) {
      if (!detectedAllergens.includes(allergen)) {
        detectedAllergens.push(allergen);
      }
    }
  }

  // Check ingredients if available
  if (menuItem.ingredients) {
    for (const ingredient of menuItem.ingredients) {
      const ingredientName = ingredient.inventory?.name || ingredient.name || "";
      const ingredientAllergens = detectAllergens(ingredientName);

      if (ingredientAllergens.length > 0) {
        unsafeIngredients.push(ingredientName);
        ingredientAllergens.forEach((allergen) => {
          if (!detectedAllergens.includes(allergen)) {
            detectedAllergens.push(allergen);
          }
        });
      } else {
        safeIngredients.push(ingredientName);
      }
    }
  }

  // Check if any detected allergens match user's allergens
  const containsUserAllergens = userAllergens.some((allergen) =>
    detectedAllergens.includes(allergen)
  );

  return {
    contains: containsUserAllergens,
    detectedAllergens,
    safeIngredients,
    unsafeIngredients,
  };
}

/**
 * Check if menu item is vegan (no animal products)
 */
export function isVegan(menuItem: {
  name: string;
  description?: string | null;
  dietaryType?: string | null;
  ingredients?: Array<{ name: string; inventory?: { name: string } | null }> | null;
}): boolean {
  // Check dietary type first
  if (menuItem.dietaryType === "VEGAN") {
    return true;
  }

  const nonVeganKeywords = [
    "meat",
    "chicken",
    "beef",
    "pork",
    "lamb",
    "fish",
    "seafood",
    "egg",
    "milk",
    "cheese",
    "butter",
    "cream",
    "yogurt",
    "honey",
    "gelatin",
  ];

  const itemText = `${menuItem.name} ${menuItem.description || ""}`.toLowerCase();

  // Check name and description
  if (nonVeganKeywords.some((keyword) => itemText.includes(keyword))) {
    return false;
  }

  // Check ingredients
  if (menuItem.ingredients) {
    for (const ingredient of menuItem.ingredients) {
      const ingredientName = (ingredient.inventory?.name || ingredient.name || "").toLowerCase();
      if (nonVeganKeywords.some((keyword) => ingredientName.includes(keyword))) {
        return false;
      }
    }
  }

  return true;
}

/**
 * Check if menu item is gluten-free
 */
export function isGlutenFree(menuItem: {
  name: string;
  description?: string | null;
  ingredients?: Array<{ name: string; inventory?: { name: string } | null }> | null;
}): boolean {
  const glutenKeywords = ["wheat", "barley", "rye", "oats", "gluten", "flour", "bread", "pasta"];

  const itemText = `${menuItem.name} ${menuItem.description || ""}`.toLowerCase();

  // Check name and description
  if (glutenKeywords.some((keyword) => itemText.includes(keyword))) {
    return false;
  }

  // Check ingredients
  if (menuItem.ingredients) {
    for (const ingredient of menuItem.ingredients) {
      const ingredientName = (ingredient.inventory?.name || ingredient.name || "").toLowerCase();
      if (glutenKeywords.some((keyword) => ingredientName.includes(keyword))) {
        return false;
      }
    }
  }

  return true;
}

