# Collections to Tags Migration Guide

## Table of Contents

1. [Overview](#overview)
2. [Why This Change?](#why-this-change)
3. [Timeline](#timeline)
4. [What's Changing](#whats-changing)
5. [Migration Guide for Frontend Teams](#migration-guide-for-frontend-teams)
6. [Code Examples](#code-examples)
7. [Migration Checklist](#migration-checklist)
8. [Tag Organization Best Practices](#tag-organization-best-practices)
9. [Detecting Deprecation Warnings](#detecting-deprecation-warnings)
10. [Backward Compatibility Guarantees](#backward-compatibility-guarantees)
11. [FAQ](#faq)

---

## Overview

**IMPORTANT:** The `collections` field is being deprecated in favor of the `tags` field for all product categorization across the TRIO backend API.

### Quick Summary

- **What's happening**: The `collections` field is deprecated; use `tags` instead
- **When**: Deprecation starts January 2026; removal in API v2.0 (June 2026)
- **Impact**: All product sections (CAFE, FLOWERS, BOOKS) should use `tags` for categorization
- **Action required**: Update your frontend code to use `tags` instead of `collections`
- **Breaking change**: No breaking changes during transition period (6 months)

### Impact Assessment

| Area | Impact Level | Action Required |
|------|--------------|-----------------|
| **API Requests** | Medium | Update request bodies to use `tags` |
| **Query Parameters** | Medium | Change `?collections=X` to `?tags=X` |
| **Response Handling** | Low | Both fields still returned in responses |
| **TypeScript Types** | Low | Update interfaces to remove `collections` |
| **Form Components** | Medium | Update forms to populate `tags` field |
| **UI Display** | Low | No changes needed (already displaying categories) |

---

## Why This Change?

### 1. **Consistency Across Product Types**

Currently, the categorization approach is inconsistent:
- **Books**: Use `tags` for categorization (e.g., `["fiction", "bestseller", "mystery"]`)
- **Cafe**: Use `tags` for categorization (e.g., `["organic", "fair-trade", "imported"]`)
- **Flowers**: Use `collections` for categorization (e.g., `["wedding", "anniversary", "romantic"]`)

This inconsistency creates:
- Confusing developer experience
- Duplicate filtering logic in frontend code
- Maintenance overhead

**After migration**, all product types will use `tags` consistently.

### 2. **Simplification**

Having both `tags` and `collections` fields that work identically adds unnecessary complexity:
- Both are string arrays stored the same way
- Both use the same query operators (`hasSome`)
- No technical difference between them
- Frontend developers often confused about which to use

### 3. **Flexibility and Extensibility**

Tags provide:
- **Better organization** with prefixing conventions (e.g., `occasion:wedding`, `type:bouquet`)
- **Multi-dimensional categorization** (one product can have multiple category types)
- **Easier to extend** without schema changes
- **More intuitive** for developers familiar with modern e-commerce platforms

### 4. **Industry Standards**

Modern e-commerce platforms (Shopify, WooCommerce, Magento) use tags/labels for product categorization, not separate "collections" fields.

---

## Timeline

### Phase 1: Deprecation Period (January 2026 - June 2026)

**Status**: Both `collections` and `tags` work simultaneously

**What happens:**
- ✅ Both fields accepted in API requests
- ✅ Both fields returned in API responses
- ✅ Both query parameters work for filtering
- ⚠️ Deprecation warnings logged to console
- ⚠️ HTTP deprecation headers sent when `collections` used
- ⚠️ TypeScript IDE warnings appear

**Recommendation**: Start migration immediately, complete within 3 months (by April 2026)

### Phase 2: Sunset Warning (May 2026)

**Status**: 30-day warning before breaking change

**What happens:**
- 📧 Email notifications to all API consumers
- 📣 Announcement in API changelog
- ⚠️ Stronger deprecation warnings
- 📊 Usage metrics shared with teams

**Action Required**: Final sprint to complete migration

### Phase 3: API v2.0 Release (June 1, 2026)

**Status**: Breaking change - `collections` field ignored

**What happens:**
- ❌ `collections` field ignored in POST/PUT requests (no error, silently ignored)
- ❌ `collections` query parameter ignored in GET requests
- ✅ `collections` field always returns empty array `[]` in responses
- ✅ `tags` field works normally

**If you haven't migrated**: Your filters and category displays will break

---

## What's Changing

### Database Schema

**Status**: ✅ No changes

Both `tags` and `collections` fields remain in the database schema for backward compatibility. This means:
- No data loss
- No migration scripts needed
- Manual data merge can happen later

### API Endpoints

All product-related endpoints are affected:

| Endpoint | Method | Change | Status |
|----------|--------|--------|--------|
| `/products` | GET | `collections` query param deprecated | ⚠️ Deprecated |
| `/products` | POST | `collections` field in body deprecated | ⚠️ Deprecated |
| `/products/:id` | GET | Both fields returned in response | ✅ No change |
| `/products/:id` | PUT | `collections` field in body deprecated | ⚠️ Deprecated |
| `/products/:id` | DELETE | N/A | ✅ No change |

### Request/Response Structure

#### Current (Before Migration)

**Request (POST /products)**:
```json
{
  "sku": "FLOWER-001",
  "section": "FLOWERS",
  "price": 49.99,
  "tags": ["fresh", "imported"],
  "collections": ["wedding", "premium", "romantic"],
  "flowersAttributes": {
    "name": "Romantic Rose Bouquet",
    "arrangementType": "Bouquet"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "uuid-123",
      "sku": "FLOWER-001",
      "section": "FLOWERS",
      "tags": ["fresh", "imported"],
      "collections": ["wedding", "premium", "romantic"],
      ...
    }
  }
}
```

#### After Migration (Recommended)

**Request (POST /products)**:
```json
{
  "sku": "FLOWER-001",
  "section": "FLOWERS",
  "price": 49.99,
  "tags": ["fresh", "imported", "wedding", "premium", "romantic"],
  "flowersAttributes": {
    "name": "Romantic Rose Bouquet",
    "arrangementType": "Bouquet"
  }
}
```

**Response**:
```json
{
  "success": true,
  "data": {
    "product": {
      "id": "uuid-123",
      "sku": "FLOWER-001",
      "section": "FLOWERS",
      "tags": ["fresh", "imported", "wedding", "premium", "romantic"],
      "collections": [],
      ...
    }
  }
}
```

**Key changes:**
- Merge `collections` values into `tags` array
- `collections` field becomes empty array or omitted entirely
- No other changes to request/response structure

---

## Migration Guide for Frontend Teams

### Step 1: Audit Current Collections Usage

**Goal**: Identify all places in your frontend code where `collections` are used

**How to audit:**

```bash
# Search for "collections" in your codebase
grep -r "collections" src/
grep -r "collection" src/  # singular form

# Common patterns to look for:
# - API request bodies with "collections" field
# - Query parameters like "?collections=wedding"
# - TypeScript interfaces with "collections" property
# - Form inputs bound to "collections"
# - State management (Redux/Zustand) using "collections"
```

**Create an inventory list:**
```
Files using collections:
- src/api/products.ts (API calls)
- src/components/ProductForm.tsx (form input)
- src/components/FilterSidebar.tsx (query params)
- src/types/product.types.ts (TypeScript types)
- src/store/productSlice.ts (Redux state)
```

### Step 2: Update API Request Bodies

**Goal**: Change all API calls from using `collections` to `tags`

#### Creating Products

**BEFORE (OLD - Deprecated)**:
```typescript
// src/api/products.ts
export async function createProduct(productData: CreateProductRequest) {
  const response = await axios.post('/products', {
    sku: productData.sku,
    section: 'FLOWERS',
    price: productData.price,
    tags: ['fresh', 'imported'],
    collections: ['wedding', 'premium'],  // ❌ DEPRECATED
    flowersAttributes: {
      name: productData.name,
      arrangementType: productData.arrangementType
    }
  });
  return response.data;
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/api/products.ts
export async function createProduct(productData: CreateProductRequest) {
  const response = await axios.post('/products', {
    sku: productData.sku,
    section: 'FLOWERS',
    price: productData.price,
    tags: [
      'fresh',
      'imported',
      'wedding',      // ✅ Merged from collections
      'premium'       // ✅ Merged from collections
    ],
    flowersAttributes: {
      name: productData.name,
      arrangementType: productData.arrangementType
    }
  });
  return response.data;
}
```

#### Updating Products

**BEFORE (OLD - Deprecated)**:
```typescript
// src/api/products.ts
export async function updateProduct(productId: string, updates: UpdateProductRequest) {
  const response = await axios.put(`/products/${productId}`, {
    price: updates.price,
    collections: updates.collections,  // ❌ DEPRECATED
    tags: updates.tags
  });
  return response.data;
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/api/products.ts
export async function updateProduct(productId: string, updates: UpdateProductRequest) {
  const response = await axios.put(`/products/${productId}`, {
    price: updates.price,
    tags: updates.tags  // ✅ Use only tags
    // collections field removed
  });
  return response.data;
}
```

### Step 3: Update Query Parameters

**Goal**: Change filtering from `collections` to `tags` query parameter

#### Filtering Products

**BEFORE (OLD - Deprecated)**:
```typescript
// src/api/products.ts
export async function fetchProductsByCollection(collection: string) {
  const response = await axios.get('/products', {
    params: {
      section: 'FLOWERS',
      collections: collection  // ❌ DEPRECATED (e.g., "wedding")
    }
  });
  return response.data;
}

// Usage in component
const weddingProducts = await fetchProductsByCollection('wedding');
```

**AFTER (NEW - Recommended)**:
```typescript
// src/api/products.ts
export async function fetchProductsByTags(tags: string | string[]) {
  const tagsParam = Array.isArray(tags) ? tags.join(',') : tags;
  const response = await axios.get('/products', {
    params: {
      section: 'FLOWERS',
      tags: tagsParam  // ✅ Use tags (e.g., "wedding" or "wedding,premium")
    }
  });
  return response.data;
}

// Usage in component
const weddingProducts = await fetchProductsByTags('wedding');
const weddingAndPremiumProducts = await fetchProductsByTags(['wedding', 'premium']);
```

#### With Multiple Filters

**BEFORE (OLD - Deprecated)**:
```typescript
// src/components/FlowerCatalog.tsx
import { useSearchParams } from 'react-router-dom';

function FlowerCatalog() {
  const [searchParams] = useSearchParams();

  const filters = {
    section: 'FLOWERS',
    collections: searchParams.get('collection'),  // ❌ DEPRECATED
    arrangementType: searchParams.get('arrangementType')
  };

  const { data: products } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => fetchProducts(filters)
  });

  // ...
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/components/FlowerCatalog.tsx
import { useSearchParams } from 'react-router-dom';

function FlowerCatalog() {
  const [searchParams] = useSearchParams();

  const filters = {
    section: 'FLOWERS',
    tags: searchParams.get('tags'),  // ✅ Use tags
    arrangementType: searchParams.get('arrangementType')
  };

  const { data: products } = useQuery({
    queryKey: ['products', filters],
    queryFn: () => fetchProducts(filters)
  });

  // ...
}
```

### Step 4: Update Response Handling

**Goal**: Read from `tags` field instead of `collections` when displaying categories

#### Displaying Product Categories

**BEFORE (OLD - Deprecated)**:
```typescript
// src/components/ProductCard.tsx
interface Product {
  id: string;
  name: string;
  price: number;
  tags: string[];
  collections: string[];  // ❌ Still works but deprecated
}

function ProductCard({ product }: { product: Product }) {
  // Display collections as badges
  const categories = product.collections || [];  // ❌ Reading from collections

  return (
    <div>
      <h3>{product.name}</h3>
      <div className="categories">
        {categories.map(category => (
          <Badge key={category}>{category}</Badge>
        ))}
      </div>
    </div>
  );
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/components/ProductCard.tsx
interface Product {
  id: string;
  name: string;
  price: number;
  tags: string[];
  // collections field removed or ignored
}

function ProductCard({ product }: { product: Product }) {
  // Display tags as badges
  const categories = product.tags || [];  // ✅ Reading from tags

  // Optional: Filter tags to show only relevant ones
  const displayTags = categories.filter(tag =>
    !tag.startsWith('internal:')  // Hide internal tags
  );

  return (
    <div>
      <h3>{product.name}</h3>
      <div className="categories">
        {displayTags.map(tag => (
          <Badge key={tag}>{tag}</Badge>
        ))}
      </div>
    </div>
  );
}
```

### Step 5: Update TypeScript Types/Interfaces

**Goal**: Update type definitions to remove `collections` and rely on `tags`

**BEFORE (OLD - Deprecated)**:
```typescript
// src/types/product.types.ts

export interface BaseProduct {
  id: string;
  sku: string;
  section: 'CAFE' | 'FLOWERS' | 'BOOKS';
  price: number;
  tags: string[];
  collections: string[];  // ❌ DEPRECATED
}

export interface CreateFlowerProductRequest {
  sku: string;
  section: 'FLOWERS';
  price: number;
  tags: string[];
  collections: string[];  // ❌ DEPRECATED
  flowersAttributes: FlowersAttributes;
}

export interface FlowersFilterParams {
  section?: 'FLOWERS';
  collections?: string;  // ❌ DEPRECATED
  arrangementType?: string;
  occasion?: string;
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/types/product.types.ts

export interface BaseProduct {
  id: string;
  sku: string;
  section: 'CAFE' | 'FLOWERS' | 'BOOKS';
  price: number;
  tags: string[];
  // collections field removed
}

export interface CreateFlowerProductRequest {
  sku: string;
  section: 'FLOWERS';
  price: number;
  tags: string[];  // ✅ Use only tags
  flowersAttributes: FlowersAttributes;
}

export interface FlowersFilterParams {
  section?: 'FLOWERS';
  tags?: string;  // ✅ Use tags for filtering
  arrangementType?: string;
  occasion?: string;
}
```

**Handling Transition Period**:

If you need to support both fields temporarily during migration:

```typescript
// src/types/product.types.ts (TEMPORARY)

export interface BaseProduct {
  id: string;
  sku: string;
  section: 'CAFE' | 'FLOWERS' | 'BOOKS';
  price: number;
  tags: string[];
  /**
   * @deprecated Use tags field instead. Will be removed in June 2026.
   */
  collections?: string[];  // ⚠️ Optional and deprecated
}

// Helper function to get all categories
export function getProductCategories(product: BaseProduct): string[] {
  // During transition, merge both fields
  return [
    ...product.tags,
    ...(product.collections || [])
  ];
}
```

### Step 6: Update Form Components

**Goal**: Update product creation/editing forms to use `tags` field

#### React Hook Form Example

**BEFORE (OLD - Deprecated)**:
```typescript
// src/components/ProductForm.tsx
import { useForm } from 'react-hook-form';

interface FormValues {
  sku: string;
  price: number;
  tags: string[];
  collections: string[];  // ❌ DEPRECATED
  flowersAttributes: FlowersAttributes;
}

function ProductForm() {
  const { register, handleSubmit, setValue } = useForm<FormValues>();

  const [selectedCollections, setSelectedCollections] = useState<string[]>([]);
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const onSubmit = async (data: FormValues) => {
    await createProduct({
      ...data,
      tags: selectedTags,
      collections: selectedCollections  // ❌ DEPRECATED
    });
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Tags Input */}
      <TagInput
        label="Tags"
        value={selectedTags}
        onChange={setSelectedTags}
      />

      {/* Collections Input */}
      <TagInput
        label="Collections"  // ❌ DEPRECATED
        value={selectedCollections}
        onChange={setSelectedCollections}
      />

      <button type="submit">Create Product</button>
    </form>
  );
}
```

**AFTER (NEW - Recommended)**:
```typescript
// src/components/ProductForm.tsx
import { useForm } from 'react-hook-form';

interface FormValues {
  sku: string;
  price: number;
  tags: string[];  // ✅ Single field for all categories
  flowersAttributes: FlowersAttributes;
}

function ProductForm() {
  const { register, handleSubmit, setValue } = useForm<FormValues>();

  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const onSubmit = async (data: FormValues) => {
    await createProduct({
      ...data,
      tags: selectedTags  // ✅ Use only tags
    });
  };

  // Predefined tag suggestions for better UX
  const tagSuggestions = {
    occasions: ['wedding', 'anniversary', 'birthday', 'sympathy'],
    types: ['bouquet', 'vase', 'basket', 'centerpiece'],
    qualities: ['premium', 'budget-friendly', 'seasonal'],
    features: ['same-day-delivery', 'vase-included', 'eco-friendly']
  };

  return (
    <form onSubmit={handleSubmit(onSubmit)}>
      {/* Unified Tags Input */}
      <div>
        <label>Product Tags</label>
        <TagInput
          value={selectedTags}
          onChange={setSelectedTags}
          suggestions={Object.values(tagSuggestions).flat()}
          placeholder="Add tags (e.g., wedding, bouquet, premium)"
        />

        {/* Optional: Quick tag selectors */}
        <div className="tag-suggestions">
          <h4>Quick Add:</h4>
          {Object.entries(tagSuggestions).map(([category, tags]) => (
            <div key={category}>
              <strong>{category}:</strong>
              {tags.map(tag => (
                <button
                  key={tag}
                  type="button"
                  onClick={() => {
                    if (!selectedTags.includes(tag)) {
                      setSelectedTags([...selectedTags, tag]);
                    }
                  }}
                >
                  + {tag}
                </button>
              ))}
            </div>
          ))}
        </div>
      </div>

      <button type="submit">Create Product</button>
    </form>
  );
}
```

---

## Code Examples

### Example 1: Complete Product Creation Flow

```typescript
// src/services/ProductService.ts

interface CreateFlowerProductData {
  sku: string;
  price: number;
  stockQuantity: number;
  tags: string[];  // ✅ All categories go here
  name: string;
  arrangementType: string;
  occasion?: string;
  colors: string[];
}

export async function createFlowerProduct(data: CreateFlowerProductData) {
  try {
    const response = await axios.post('/products', {
      sku: data.sku,
      section: 'FLOWERS',
      price: data.price,
      stockQuantity: data.stockQuantity,
      tags: data.tags,  // ✅ e.g., ['wedding', 'bouquet', 'premium', 'roses']
      flowersAttributes: {
        name: data.name,
        arrangementType: data.arrangementType,
        occasion: data.occasion,
        colors: data.colors
      }
    });

    return response.data.data.product;
  } catch (error) {
    if (axios.isAxiosError(error)) {
      console.error('Failed to create product:', error.response?.data);
    }
    throw error;
  }
}

// Usage
const newProduct = await createFlowerProduct({
  sku: 'FLOWER-WEDDING-001',
  price: 149.99,
  stockQuantity: 20,
  tags: [
    // Occasions
    'wedding',
    'romantic',
    // Types
    'bouquet',
    // Qualities
    'premium',
    'handcrafted',
    // Flowers
    'roses',
    'peonies',
    // Features
    'same-day-delivery',
    'vase-included'
  ],
  name: 'Elegant Wedding Bouquet',
  arrangementType: 'Bouquet',
  occasion: 'Wedding',
  colors: ['white', 'blush-pink']
});
```

### Example 2: Advanced Filtering with Tags

```typescript
// src/hooks/useProducts.ts
import { useQuery } from '@tanstack/react-query';
import axios from 'axios';

interface ProductFilters {
  section: 'CAFE' | 'FLOWERS' | 'BOOKS';
  tags?: string[];  // ✅ Array of tags to filter by
  minPrice?: number;
  maxPrice?: number;
  search?: string;
}

export function useProducts(filters: ProductFilters) {
  return useQuery({
    queryKey: ['products', filters],
    queryFn: async () => {
      const params: Record<string, string | number> = {
        section: filters.section
      };

      // Convert tags array to comma-separated string
      if (filters.tags && filters.tags.length > 0) {
        params.tags = filters.tags.join(',');  // ✅ e.g., "wedding,premium"
      }

      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;
      if (filters.search) params.search = filters.search;

      const response = await axios.get('/products', { params });
      return response.data.data.products;
    }
  });
}

// Usage in component
function FlowersCatalog() {
  const [selectedTags, setSelectedTags] = useState<string[]>([]);

  const { data: products, isLoading } = useProducts({
    section: 'FLOWERS',
    tags: selectedTags  // ✅ ['wedding', 'premium']
  });

  const handleTagToggle = (tag: string) => {
    setSelectedTags(prev =>
      prev.includes(tag)
        ? prev.filter(t => t !== tag)
        : [...prev, tag]
    );
  };

  return (
    <div>
      <div className="filters">
        {['wedding', 'birthday', 'anniversary', 'sympathy'].map(tag => (
          <button
            key={tag}
            onClick={() => handleTagToggle(tag)}
            className={selectedTags.includes(tag) ? 'active' : ''}
          >
            {tag}
          </button>
        ))}
      </div>

      {isLoading ? (
        <Spinner />
      ) : (
        <ProductGrid products={products} />
      )}
    </div>
  );
}
```

### Example 3: Migration Helper Utility

```typescript
// src/utils/productMigration.ts

/**
 * Helper function to migrate old product data structure to new format
 * Use this temporarily during the migration period
 */

interface LegacyProduct {
  tags: string[];
  collections: string[];  // Legacy field
}

interface ModernProduct {
  tags: string[];
}

export function migrateProductData(legacyProduct: LegacyProduct): ModernProduct {
  // Merge collections into tags, removing duplicates
  const allTags = [
    ...legacyProduct.tags,
    ...(legacyProduct.collections || [])
  ];

  const uniqueTags = Array.from(new Set(allTags));

  return {
    tags: uniqueTags
  };
}

// Usage when fetching old products
const legacyProduct = await fetchProductFromAPI(productId);
const modernProduct = migrateProductData(legacyProduct);

// Now use modernProduct.tags for everything
```

### Example 4: Redux/Zustand State Management

**Zustand Example**:

```typescript
// src/store/productStore.ts
import create from 'zustand';

interface Product {
  id: string;
  name: string;
  tags: string[];  // ✅ Only tags
}

interface ProductState {
  products: Product[];
  filters: {
    tags: string[];  // ✅ Filter by tags
    section: string;
  };
  setTagFilter: (tags: string[]) => void;
  fetchProducts: () => Promise<void>;
}

export const useProductStore = create<ProductState>((set, get) => ({
  products: [],
  filters: {
    tags: [],
    section: 'FLOWERS'
  },

  setTagFilter: (tags: string[]) => {
    set(state => ({
      filters: { ...state.filters, tags }
    }));
    get().fetchProducts();  // Re-fetch with new filters
  },

  fetchProducts: async () => {
    const { filters } = get();
    const params = {
      section: filters.section,
      tags: filters.tags.join(',')  // ✅ Use tags query param
    };

    const response = await axios.get('/products', { params });
    set({ products: response.data.data.products });
  }
}));

// Usage in component
function ProductList() {
  const { products, setTagFilter } = useProductStore();

  const handleFilterChange = (tags: string[]) => {
    setTagFilter(tags);  // ✅ Updates tags filter
  };

  return (
    <div>
      <TagFilter onChange={handleFilterChange} />
      <ProductGrid products={products} />
    </div>
  );
}
```

---

## Migration Checklist

Use this checklist to track your migration progress:

### Phase 1: Preparation
- [ ] Read this migration guide completely
- [ ] Audit codebase for all `collections` usage
- [ ] Create list of affected files
- [ ] Estimate migration effort
- [ ] Schedule migration work
- [ ] Inform team about the changes

### Phase 2: API Layer
- [ ] Update API service functions to use `tags` in requests
- [ ] Update query parameter builders to use `tags`
- [ ] Remove `collections` from request bodies
- [ ] Test API calls in development environment
- [ ] Verify deprecation headers are received

### Phase 3: Type Definitions
- [ ] Update TypeScript interfaces to remove `collections`
- [ ] Add `@deprecated` JSDoc comments if keeping temporarily
- [ ] Update API response types
- [ ] Update form types
- [ ] Fix TypeScript compilation errors

### Phase 4: UI Components
- [ ] Update product creation forms
- [ ] Update product editing forms
- [ ] Update filter components
- [ ] Update product display components
- [ ] Update tag input components
- [ ] Add tag suggestions/autocomplete

### Phase 5: State Management
- [ ] Update Redux/Zustand actions
- [ ] Update Redux/Zustand reducers
- [ ] Update selectors
- [ ] Update state shape
- [ ] Test state updates

### Phase 6: Testing
- [ ] Test product creation with tags
- [ ] Test product updates with tags
- [ ] Test filtering by tags
- [ ] Test tag display in UI
- [ ] Test edge cases (empty tags, special characters)
- [ ] Test backward compatibility (if needed)
- [ ] Test performance with large tag arrays

### Phase 7: Deployment
- [ ] Deploy to staging environment
- [ ] Verify no errors in console
- [ ] Verify no deprecation warnings
- [ ] Test end-to-end flows
- [ ] Deploy to production
- [ ] Monitor for errors

### Phase 8: Cleanup
- [ ] Remove temporary migration helpers
- [ ] Remove deprecated type definitions
- [ ] Update documentation
- [ ] Celebrate! 🎉

---

## Tag Organization Best Practices

### 1. Use Prefixing Conventions

To keep tags organized and avoid confusion, use prefixes:

```typescript
// Good: Prefixed tags
const tags = [
  'occasion:wedding',
  'occasion:anniversary',
  'type:bouquet',
  'type:vase',
  'quality:premium',
  'feature:same-day-delivery',
  'flower:rose',
  'flower:lily',
  'color:red',
  'season:spring'
];

// Less organized: No prefixes
const tags = [
  'wedding',
  'anniversary',
  'bouquet',
  'vase',
  'premium',
  'same-day-delivery',
  'rose',
  'lily',
  'red',
  'spring'
];
```

**Benefits:**
- Easy to filter by category type
- Clear semantic meaning
- Prevents naming collisions
- Easier to create UI filters

### 2. Tag Naming Conventions

- **Lowercase**: Use lowercase for consistency (`'wedding'` not `'Wedding'`)
- **Hyphenated**: Use hyphens for multi-word tags (`'same-day-delivery'` not `'same_day_delivery'`)
- **Descriptive**: Use clear, descriptive names (`'premium-quality'` not `'prem'`)
- **Consistent**: Maintain consistency across similar products

### 3. Suggested Tag Categories for Flowers

```typescript
export const FLOWER_TAG_CATEGORIES = {
  occasions: [
    'occasion:wedding',
    'occasion:anniversary',
    'occasion:birthday',
    'occasion:sympathy',
    'occasion:graduation',
    'occasion:mothers-day',
    'occasion:valentines-day',
    'occasion:get-well'
  ],

  types: [
    'type:bouquet',
    'type:vase-arrangement',
    'type:basket',
    'type:centerpiece',
    'type:corsage',
    'type:boutonniere'
  ],

  flowers: [
    'flower:rose',
    'flower:lily',
    'flower:tulip',
    'flower:orchid',
    'flower:carnation',
    'flower:daisy',
    'flower:sunflower'
  ],

  colors: [
    'color:red',
    'color:white',
    'color:pink',
    'color:yellow',
    'color:purple',
    'color:mixed'
  ],

  qualities: [
    'quality:premium',
    'quality:budget-friendly',
    'quality:luxury',
    'quality:seasonal'
  ],

  features: [
    'feature:same-day-delivery',
    'feature:vase-included',
    'feature:eco-friendly',
    'feature:locally-sourced',
    'feature:organic',
    'feature:long-lasting'
  ],

  seasons: [
    'season:spring',
    'season:summer',
    'season:fall',
    'season:winter',
    'season:year-round'
  ]
};
```

### 4. Helper Functions for Tag Management

```typescript
// src/utils/tags.ts

export function parseTag(tag: string): { category?: string; value: string } {
  const [category, value] = tag.split(':');
  return value ? { category, value } : { value: category };
}

export function getTagsByCategory(tags: string[], category: string): string[] {
  return tags
    .filter(tag => tag.startsWith(`${category}:`))
    .map(tag => tag.split(':')[1]);
}

export function formatTagForDisplay(tag: string): string {
  const { value } = parseTag(tag);
  return value
    .split('-')
    .map(word => word.charAt(0).toUpperCase() + word.slice(1))
    .join(' ');
}

// Usage
const tags = ['occasion:wedding', 'type:bouquet', 'color:red'];

const occasions = getTagsByCategory(tags, 'occasion');
// => ['wedding']

const displayName = formatTagForDisplay('occasion:mothers-day');
// => "Mothers Day"
```

---

## Detecting Deprecation Warnings

### 1. HTTP Response Headers

The backend sends standard RFC 8594 deprecation headers when `collections` are used:

```
Deprecation: The "collections" field is deprecated. Use "tags" instead.
Sunset: Sun, 01 Jun 2026 00:00:00 GMT
Link: </docs/API Docs/COLLECTIONS-TO-TAGS-MIGRATION.md>; rel="deprecation"; type="text/markdown"
```

### 2. Axios Interceptor for Logging

Set up an Axios interceptor to detect and log deprecation warnings:

```typescript
// src/api/axios.ts
import axios from 'axios';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:3000'
});

// Response interceptor to detect deprecation headers
api.interceptors.response.use(
  (response) => {
    // Check for deprecation headers
    const deprecationHeader = response.headers['deprecation'];
    const sunsetHeader = response.headers['sunset'];
    const linkHeader = response.headers['link'];

    if (deprecationHeader) {
      console.warn('⚠️ API Deprecation Warning:');
      console.warn('  Message:', deprecationHeader);

      if (sunsetHeader) {
        console.warn('  Sunset Date:', sunsetHeader);
      }

      if (linkHeader) {
        console.warn('  Documentation:', linkHeader);
      }

      console.warn('  Endpoint:', response.config.url);
      console.warn('  Method:', response.config.method?.toUpperCase());

      // Log to monitoring service (e.g., Sentry)
      if (process.env.NODE_ENV === 'production') {
        // Sentry.captureMessage('API Deprecation Warning', {
        //   level: 'warning',
        //   extra: {
        //     endpoint: response.config.url,
        //     deprecation: deprecationHeader,
        //     sunset: sunsetHeader
        //   }
        // });
      }
    }

    return response;
  },
  (error) => {
    return Promise.reject(error);
  }
);

export default api;
```

### 3. Development-Time Warnings

Add a custom React hook to warn developers:

```typescript
// src/hooks/useDeprecationCheck.ts
import { useEffect } from 'react';

export function useDeprecationCheck(
  data: any,
  deprecatedFields: string[],
  componentName: string
) {
  useEffect(() => {
    if (process.env.NODE_ENV === 'development') {
      deprecatedFields.forEach(field => {
        if (data && field in data && data[field] !== undefined) {
          console.warn(
            `⚠️ [${componentName}] Using deprecated field "${field}". ` +
            `This will stop working in June 2026. ` +
            `See: /docs/API Docs/COLLECTIONS-TO-TAGS-MIGRATION.md`
          );
        }
      });
    }
  }, [data, deprecatedFields, componentName]);
}

// Usage in component
function ProductForm({ initialData }: { initialData?: Product }) {
  useDeprecationCheck(initialData, ['collections'], 'ProductForm');

  // ... rest of component
}
```

---

## Backward Compatibility Guarantees

### During Transition Period (January 2026 - June 2026)

✅ **What will continue to work:**

1. **API Requests with `collections` field**
   - POST /products with `collections` in body → ✅ Works
   - PUT /products/:id with `collections` in body → ✅ Works
   - GET /products?collections=X → ✅ Works

2. **API Responses**
   - Both `tags` and `collections` returned → ✅ Works
   - Existing products with collections data → ✅ Data preserved

3. **Mixed Usage**
   - Some requests use `tags`, some use `collections` → ✅ Works
   - Frontend can migrate incrementally → ✅ Supported

⚠️ **What will generate warnings:**

1. Console warnings in backend logs
2. HTTP deprecation headers in responses
3. TypeScript IDE warnings (if using our types)
4. Swagger/OpenAPI documentation shows deprecated

❌ **What won't work:**

Nothing! Full backward compatibility during this period.

### After API v2.0 (June 2026+)

✅ **What will continue to work:**

1. **API Requests with `tags` field**
   - POST /products with `tags` in body → ✅ Works
   - PUT /products/:id with `tags` in body → ✅ Works
   - GET /products?tags=X → ✅ Works

2. **API Responses**
   - `tags` field returned normally → ✅ Works
   - `collections` field returns empty array → ✅ Always `[]`

❌ **Breaking Changes:**

1. **API Requests with `collections` field**
   - POST /products with `collections` in body → ⚠️ Silently ignored (no error)
   - PUT /products/:id with `collections` in body → ⚠️ Silently ignored (no error)
   - GET /products?collections=X → ⚠️ Parameter ignored (returns all products)

2. **API Responses**
   - `collections` field always empty → ❌ Always returns `[]`

**Impact if not migrated:**
- ❌ Category filters won't work
- ❌ Product categorization lost in UI
- ❌ Form inputs for collections have no effect
- ❌ Search by collection returns no results

---

## FAQ

### General Questions

**Q: Why is this change happening?**

A: To standardize product categorization across all sections (Cafe, Flowers, Books) and simplify the API. Currently, Books and Cafe use `tags` while Flowers use `collections`, creating inconsistency.

**Q: Will I lose any data?**

A: No. Both `tags` and `collections` fields remain in the database. Your data is safe. Manual data migration can happen later.

**Q: When do I need to complete the migration?**

A: By June 1, 2026 (5 months from now). However, we recommend completing it within 3 months (by April 2026) to avoid last-minute issues.

**Q: What happens if I don't migrate in time?**

A: After June 1, 2026:
- Filters using `collections` will stop working
- Products created with `collections` will have those values ignored
- `collections` field will always return empty array in responses
- Your users won't be able to filter products by category

---

### Technical Questions

**Q: Can I use both `tags` and `collections` simultaneously?**

A: Yes, during the transition period (until June 2026). However, this is not recommended. Pick one (preferably `tags`) and use it consistently.

**Q: How do I migrate existing products with collections data?**

A: The backend team will run a data migration script to merge `collections` into `tags`. You don't need to do anything for existing data. Focus on updating your frontend code for new products.

**Q: What if I have thousands of products to update?**

A: You don't need to update existing products manually. Update your frontend code to use `tags` for new products. The backend will handle bulk data migration.

**Q: Should I delete the `collections` field from my TypeScript types?**

A: Yes, eventually. During transition, you can mark it as optional and deprecated:
```typescript
/**
 * @deprecated Use tags instead
 */
collections?: string[];
```

After June 2026, remove it entirely.

**Q: How do I handle tag prefixes (e.g., `occasion:wedding`)?**

A: Tag prefixes are optional but recommended for better organization. Use helper functions to parse them:

```typescript
function getTagValue(tag: string): string {
  return tag.includes(':') ? tag.split(':')[1] : tag;
}
```

**Q: What about SEO and URL parameters?**

A: Update your URL structure from `?collections=wedding` to `?tags=wedding`. Set up redirects if needed:

```typescript
// Redirect old URLs
if (searchParams.has('collections')) {
  const collections = searchParams.get('collections');
  searchParams.delete('collections');
  searchParams.set('tags', collections);
  navigate({ search: searchParams.toString() }, { replace: true });
}
```

---

### Migration Process Questions

**Q: Where do I start?**

A: Follow this order:
1. Read this guide
2. Audit your codebase
3. Update API service layer
4. Update TypeScript types
5. Update UI components
6. Test thoroughly
7. Deploy to staging
8. Deploy to production

**Q: How long will the migration take?**

A: Depends on your codebase size:
- Small project (< 10 components): 1-2 days
- Medium project (10-50 components): 1 week
- Large project (50+ components): 2-3 weeks

**Q: Can I migrate incrementally?**

A: Yes! You can migrate one component at a time. Both fields work simultaneously during the transition period.

**Q: What if I find bugs during migration?**

A: Contact the backend team immediately. We're here to help! Reach out via:
- Slack: #backend-support
- Email: backend-team@trio.com
- Create a ticket in Jira

**Q: Is there a code review checklist?**

A: Yes! Ensure:
- ✅ No `collections` field in request bodies
- ✅ No `collections` query parameters
- ✅ Reading from `tags` field in responses
- ✅ TypeScript types updated
- ✅ No TypeScript errors
- ✅ All tests passing
- ✅ No console deprecation warnings

---

### Specific Scenario Questions

**Q: I have a filter sidebar with predefined collections. What should I do?**

A: Change the filter to use tags instead:

```typescript
// OLD
const filters = ['Wedding', 'Birthday', 'Anniversary'];
const selectedCollection = 'Wedding';
// Fetch: /products?collections=wedding

// NEW
const filters = ['Wedding', 'Birthday', 'Anniversary'];
const selectedTag = 'Wedding';
// Fetch: /products?tags=wedding
```

The UI can stay the same; only the API call changes.

**Q: I'm using a multi-select component for collections. How do I adapt it?**

A: The component can stay the same. Just change what you do with the selected values:

```typescript
// OLD
const handleFilterChange = (selectedCollections: string[]) => {
  fetchProducts({ collections: selectedCollections.join(',') });
};

// NEW
const handleFilterChange = (selectedTags: string[]) => {
  fetchProducts({ tags: selectedTags.join(',') });
};
```

**Q: What if I need to support both old and new API versions?**

A: You can detect which API version is being used and send the appropriate field:

```typescript
const API_VERSION = process.env.REACT_APP_API_VERSION || 'v1';

function createProduct(data: ProductData) {
  const body = {
    ...data,
    ...(API_VERSION === 'v1'
      ? { tags: data.categories }  // v1 uses tags
      : { tags: data.categories }) // v2 also uses tags
  };

  return axios.post('/products', body);
}
```

But realistically, just use `tags` - it works in both versions.

---

## Need Help?

### Support Channels

- **Documentation**: This guide and [02-Product-Management-API.md](./02-Product-Management-API.md)
- **Slack**: #backend-support channel
- **Email**: backend-team@trio.com
- **Office Hours**: Tuesdays and Thursdays, 2-3 PM

### Additional Resources

- [API Changelog](./CHANGELOG.md)
- [OpenAPI/Swagger Documentation](http://api.trio.com/docs)
- [Example Migration PR](https://github.com/trio/frontend/pull/1234) (TODO: Add link)

---

## Summary

**Key Takeaways:**

1. ✅ Use `tags` field instead of `collections` for all product categorization
2. ✅ Update API requests to send `tags` instead of `collections`
3. ✅ Update query parameters from `?collections=X` to `?tags=X`
4. ✅ Update TypeScript types to remove `collections` field
5. ✅ Complete migration by June 2026 to avoid breaking changes
6. ✅ Follow tag organization best practices (prefixing, lowercase, hyphens)
7. ✅ Test thoroughly in staging before deploying to production

**Timeline:**
- **Now - June 2026**: Both fields work (transition period)
- **June 2026+**: Only `tags` field works (breaking change for `collections`)

**Action Items:**
1. Read this guide completely ✅
2. Audit your codebase for `collections` usage
3. Create a migration plan
4. Implement changes incrementally
5. Test thoroughly
6. Deploy and monitor

Good luck with your migration! 🚀

---

*Last Updated: January 2026*
*Version: 1.0*
*Contact: backend-team@trio.com*
