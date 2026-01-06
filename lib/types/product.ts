import type { ApiResponse } from "./api";

// Product API Types based on backend API documentation v2.0.0

export type ProductSection = "CAFE" | "FLOWERS" | "BOOKS";
export type ProductStatus = "ACTIVE" | "DRAFT";
export type ProductAvailability = "AVAILABLE" | "OUT_OF_STOCK" | "SEASONAL" | "PRE_ORDER";

// Product Image
export interface ProductImage {
  id: string;
  productId: string;
  originalUrl: string;
  mediumUrl: string;
  thumbnailUrl: string;
  signedOriginalUrl?: string;
  signedMediumUrl?: string;
  signedThumbnailUrl?: string;
  altText?: string;
  position: number;
  createdAt: string;
}

// Inventory Item
export interface InventoryItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  section: ProductSection;
  onHand: number;
  committed: number;
  available: number;
  incoming: number;
  location: string;
  costPrice: string;
  sellingPrice: string;
  status: string;
  reorderPoint: number;
  reorderQuantity: number;
}

// Base Product Interface
export interface BaseProduct {
  id: string;
  sku: string;
  section: ProductSection;
  price: string;
  compareAtPrice?: string | null;
  costPrice?: string | null;
  stockQuantity: number;
  trackQuantity: boolean;
  continueSellingOutOfStock: boolean;
  availability: ProductAvailability;
  status: ProductStatus;
  tags: string[];
  /**
   * @deprecated Use tags field instead. Will be removed in June 2026.
   * The backend is migrating from collections to tags for consistency.
   */
  collections: string[];
  createdAt: string;
  updatedAt: string;
  deletedAt?: string | null;
  createdBy: string;
  updatedBy?: string | null;
  images: ProductImage[];
  variants?: any[];
  inventory?: InventoryItem;
}

// Cafe Product Attributes (matches cafe_products table)
export interface CafeAttributes {
  name: string;
  description?: string | null;
  category: string;
  origin?: string | null;
  roastLevel?: string | null;
  caffeineContent?: string | null;
  size?: string | null;
  temperature?: string | null;
  allergens?: string[];
  calories?: number | null;
}

// Cafe Product
export interface CafeProduct extends BaseProduct {
  section: "CAFE";
  cafeProduct: CafeAttributes;
  flowersProduct: null;
  booksProduct: null;
}

// Flowers Product Attributes (matches flowers_products table)
export interface FlowersAttributes {
  name: string;
  description?: string | null;
  arrangementType: string;
  occasion?: string | null;
  colors?: string[];
  flowerTypes?: string[];
  size?: string | null;
  seasonality?: string | null;
  careInstructions?: string | null;
  vaseIncluded: boolean;
}

// Flowers Product
export interface FlowersProduct extends BaseProduct {
  section: "FLOWERS";
  cafeProduct: null;
  flowersProduct: FlowersAttributes;
  booksProduct: null;
}

// Books Product Attributes (matches books_products table)
export interface BooksAttributes {
  title: string;
  description?: string | null;
  author: string;
  isbn?: string | null;
  publisher?: string | null;
  publishDate?: string | null;
  language: string;
  pageCount?: number | null;
  format: string;
  genre: string[];
  condition: string;
  edition?: string | null;
  dimensions?: string | null;
  weight?: number | null;
}

// Books Product
export interface BooksProduct extends BaseProduct {
  section: "BOOKS";
  cafeProduct: null;
  flowersProduct: null;
  booksProduct: BooksAttributes;
}

// Union type for all products
export type Product = CafeProduct | FlowersProduct | BooksProduct;

// API Response Types
export interface ProductListResponse {
  items: Product[];
}

// Query Parameters for Product List
export interface ProductQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  section?: ProductSection;
  status?: ProductStatus;
  availability?: ProductAvailability;
  sortBy?: "createdAt" | "updatedAt" | "price";
  sortOrder?: "asc" | "desc";
  minPrice?: number;
  maxPrice?: number;
  minStock?: number;
  maxStock?: number;
  tags?: string;
  /**
   * @deprecated Use tags parameter instead. Will be removed in June 2026.
   */
  collections?: string;
  // Cafe specific
  cafeCategory?: string;
  caffeineContent?: string;
  origin?: string;
  // Flowers specific
  arrangementType?: string;
  occasion?: string;
  // Books specific
  author?: string;
  genre?: string;
  format?: string;
  condition?: string;
  language?: string;
}

// Create Product Request - Base fields
interface CreateProductBase {
  sku: string;
  section: ProductSection;
  price: number;
  compareAtPrice?: number;
  costPrice?: number;
  stockQuantity: number;
  trackQuantity?: boolean;
  continueSellingOutOfStock?: boolean;
  status?: ProductStatus;
  tags?: string[];
  /**
   * @deprecated Use tags field instead. Will be removed in June 2026.
   * Merge collections into the tags array.
   */
  collections?: string[];
}

// Create Cafe Product Request
export interface CreateCafeProductRequest extends CreateProductBase {
  section: "CAFE";
  cafeAttributes: {
    name: string;
    description?: string;
    category: string;
    origin?: string;
    roastLevel?: string;
    caffeineContent?: string;
    size?: string;
    temperature?: string;
    allergens?: string[];
    calories?: number;
  };
}

// Create Flowers Product Request
export interface CreateFlowersProductRequest extends CreateProductBase {
  section: "FLOWERS";
  flowersAttributes: {
    name: string;
    description?: string;
    arrangementType: string;
    occasion?: string;
    colors?: string[];
    flowerTypes?: string[];
    size?: string;
    seasonality?: string;
    careInstructions?: string;
    vaseIncluded?: boolean;
  };
}

// Create Books Product Request
export interface CreateBooksProductRequest extends CreateProductBase {
  section: "BOOKS";
  booksAttributes: {
    title: string;
    description?: string;
    author: string;
    isbn?: string;
    publisher?: string;
    publishDate?: string;
    language?: string;
    pageCount?: number;
    format: string;
    genre: string[];
    condition?: string;
    edition?: string;
    dimensions?: string;
    weight?: number;
  };
}

export type CreateProductRequest =
  | CreateCafeProductRequest
  | CreateFlowersProductRequest
  | CreateBooksProductRequest;

// Update Product Request
export type UpdateProductRequest = Partial<CreateProductRequest>;
