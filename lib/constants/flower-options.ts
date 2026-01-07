/**
 * Flower Product Dropdown Options
 * Standardized values for flower product attributes
 */

/**
 * Flower Tags (Category Items) - Fixed options for multi-select dropdown
 * Stored in the `tags` field as string[]
 * Note: "Shop All Flowers" is UI-only, not a tag
 */
export const FLOWER_CATEGORY_ITEMS = [
  "Asian and Chinese",
  "Funeral Flowers",
  "Autumn Flowers",
  "Baby Gifts",
  "Birthday Flowers",
  "Bouquet",
  "Box",
];

export const ARRANGEMENT_TYPES = [
  "Bouquet",
  "Box",
  "Posy",
  "Wreath",
  "Vase Arrangement",
  "Basket",
] as const;

export type ArrangementType = (typeof ARRANGEMENT_TYPES)[number];

export const OCCASIONS = [
  "Birthday",
  "Wedding",
  "Sympathy",
  "Holiday",
  "Anniversary",
  "Celebration",
] as const;

export type Occasion = (typeof OCCASIONS)[number];

export const FLOWER_COLORS = [
  "Red",
  "White",
  "Pink",
  "Yellow",
  "Orange",
  "Purple",
  "Blue",
  "Mixed",
  "Pastel",
] as const;

export type FlowerColor = (typeof FLOWER_COLORS)[number];

export const FLOWER_TYPES = [
  "Roses",
  "Garden Roses",
  "Lilies",
  "Tulips",
  "Sunflower",
  "Gladiolus",
] as const;

export type FlowerType = (typeof FLOWER_TYPES)[number];

export const FLOWER_SIZES = ["Small", "Medium", "Large"] as const;

export type FlowerSize = (typeof FLOWER_SIZES)[number];

export const SEASONALITY_OPTIONS = ["Spring", "Summer", "Year-round"] as const;

export type Seasonality = (typeof SEASONALITY_OPTIONS)[number];

// Default values
export const DEFAULT_FLOWER_COLOR = "Mixed";
export const DEFAULT_FLOWER_SIZE = "Small";
export const DEFAULT_SEASONALITY = "Year-round";
