// Helper utilities for working with products

import type { Product, CafeProduct, FlowersProduct, BooksProduct } from "../types/product";

/**
 * Get the display name of a product based on its section
 */
export function getProductName(product: Product): string {
  if (product.section === "CAFE") {
    return (product as CafeProduct).cafeProduct.name;
  } else if (product.section === "FLOWERS") {
    return (product as FlowersProduct).flowersProduct.name;
  } else if (product.section === "BOOKS") {
    return (product as BooksProduct).booksProduct.title;
  }
  return "";
}

/**
 * Get the description of a product
 */
export function getProductDescription(product: Product): string {
  if (product.section === "CAFE") {
    return (product as CafeProduct).cafeProduct.description || "";
  } else if (product.section === "FLOWERS") {
    return (product as FlowersProduct).flowersProduct.description || "";
  } else if (product.section === "BOOKS") {
    return (product as BooksProduct).booksProduct.description || "";
  }
  return "";
}

/**
 * Strip HTML tags from a string for plain text display (e.g., in lists/previews)
 */
export function stripHtml(html: string): string {
  if (!html) return "";
  return html
    .replace(/<[^>]*>/g, " ") // Remove HTML tags
    .replace(/&nbsp;/g, " ")   // Replace &nbsp; with space
    .replace(/&amp;/g, "&")    // Decode &amp;
    .replace(/&lt;/g, "<")     // Decode &lt;
    .replace(/&gt;/g, ">")     // Decode &gt;
    .replace(/&quot;/g, '"')   // Decode &quot;
    .replace(/\s+/g, " ")      // Collapse multiple spaces
    .trim();
}

/**
 * Get plain text description for previews (strips HTML)
 */
export function getProductDescriptionPlainText(product: Product): string {
  return stripHtml(getProductDescription(product));
}

/**
 * Get the primary category/type of a product
 */
export function getProductCategory(product: Product): string {
  if (product.section === "CAFE") {
    return (product as CafeProduct).cafeProduct.category;
  } else if (product.section === "FLOWERS") {
    return (product as FlowersProduct).flowersProduct.arrangementType;
  } else if (product.section === "BOOKS") {
    const genres = (product as BooksProduct).booksProduct.genre;
    return genres.length > 0 ? genres[0] : "";
  }
  return "";
}

/**
 * Get the primary image URL of a product (signed URL if available)
 */
export function getProductImageUrl(product: Product, size: "thumbnail" | "medium" | "original" = "thumbnail"): string | null {
  if (!product.images || product.images.length === 0) {
    return null;
  }

  const image = product.images[0];

  if (size === "thumbnail") {
    return image.signedThumbnailUrl || image.thumbnailUrl;
  } else if (size === "medium") {
    return image.signedMediumUrl || image.mediumUrl;
  } else {
    return image.signedOriginalUrl || image.originalUrl;
  }
}

/**
 * Format availability status for display
 */
export function formatAvailability(availability: string): string {
  switch (availability) {
    case "AVAILABLE":
      return "Available";
    case "OUT_OF_STOCK":
      return "Out of Stock";
    case "SEASONAL":
      return "Seasonal";
    case "PRE_ORDER":
      return "Pre-order";
    default:
      return availability;
  }
}

/**
 * Format product section for display
 */
export function formatSection(section: string): string {
  switch (section) {
    case "CAFE":
      return "Cafe";
    case "FLOWERS":
      return "Flowers";
    case "BOOKS":
      return "Books";
    default:
      return section;
  }
}

/**
 * Format price for display
 */
export function formatPrice(price: string | number): string {
  const numPrice = typeof price === "string" ? parseFloat(price) : price;
  return `Rs ${numPrice.toFixed(2)}`;
}

/**
 * Convert UI section to API section format
 */
export function toApiSection(section: "cafe" | "flowers" | "books"): "CAFE" | "FLOWERS" | "BOOKS" {
  return section.toUpperCase() as "CAFE" | "FLOWERS" | "BOOKS";
}

/**
 * Convert API section to UI section format
 */
export function toUiSection(section: "CAFE" | "FLOWERS" | "BOOKS"): "cafe" | "flowers" | "books" {
  return section.toLowerCase() as "cafe" | "flowers" | "books";
}
