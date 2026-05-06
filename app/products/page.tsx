"use client";

import { useState, useMemo, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams, useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { Plus, Search, Filter, Loader2, Eye } from "lucide-react";
import { ProductFilterModal } from "@/components/products/product-filter-modal";
import { productsApi } from "@/lib/api/products";
import type { Product, ProductQueryParams } from "@/lib/types/product";
import {
  getProductName,
  getProductDescription,
  getProductCategory,
  getProductImageUrl,
  formatPrice,
  toApiSection,
  toUiSection,
  getProductDescriptionPlainText,
} from "@/lib/utils/product-helpers";
import { PermissionGuard } from "@/components/rbac/PermissionGuard";
import { Permission } from "@/lib/rbac/types";

type ProductSection = "cafe" | "flowers" | "books";

const toNumberOrFallback = (value: unknown, fallback: number): number => {
  if (typeof value === "number") return value;
  if (typeof value === "string") {
    const parsed = Number(value);
    return Number.isFinite(parsed) ? parsed : fallback;
  }
  return fallback;
};

const toBooleanOrFallback = (value: unknown, fallback: boolean): boolean => {
  if (typeof value === "boolean") return value;
  if (typeof value === "string") {
    if (value === "true") return true;
    if (value === "false") return false;
  }
  return fallback;
};

interface ProductFilters {
  category?: string[];
  caffeineContent?: string[];
  arrangementType?: string[];
  colors?: string[];
  genre?: string[];
  format?: string[];
  condition?: string[];
  availability?: string[];
  priceRange?: { min: string; max: string };
  stockRange?: { min: string; max: string };
}

export default function ProductsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const sectionParam = searchParams.get('section');
  
  // Determine initial section from URL parameter
  const getInitialSection = (): ProductSection => {
    if (sectionParam === 'cafe' || sectionParam === 'flowers' || sectionParam === 'books') {
      return sectionParam as ProductSection;
    }
    return 'cafe';
  };
  
  const [activeTab, setActiveTab] = useState<ProductSection>(getInitialSection());
  const [searchQuery, setSearchQuery] = useState("");
  const [isFilterModalOpen, setIsFilterModalOpen] = useState(false);
  const [filters, setFilters] = useState<ProductFilters>({
    category: [],
    caffeineContent: [],
    arrangementType: [],
    colors: [],
    genre: [],
    format: [],
    condition: [],
    availability: [],
    priceRange: { min: "", max: "" },
    stockRange: { min: "", max: "" },
  });

  // API state
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page: 1,
    limit: 20,
    totalPages: 1,
    totalItems: 0,
    hasNextPage: false,
    hasPrevPage: false,
  });

  // Fetch products from API
  const fetchProducts = async () => {
    try {
      setLoading(true);
      setError(null);

      const params: ProductQueryParams = {
        page: pagination.page,
        limit: pagination.limit,
        section: toApiSection(activeTab),
        search: searchQuery || undefined,
        sortBy: "createdAt",
        sortOrder: "desc",
      };

      // Apply filters
      if (filters.availability && filters.availability.length > 0) {
        params.availability = filters.availability[0] as any;
      }
      if (filters.priceRange?.min) params.minPrice = parseFloat(filters.priceRange.min);
      if (filters.priceRange?.max) params.maxPrice = parseFloat(filters.priceRange.max);
      if (filters.stockRange?.min) params.minStock = parseInt(filters.stockRange.min);
      if (filters.stockRange?.max) params.maxStock = parseInt(filters.stockRange.max);

      // Section-specific filters
      if (activeTab === "cafe") {
        if (filters.category && filters.category.length > 0) {
          params.cafeCategory = filters.category[0];
        }
        if (filters.caffeineContent && filters.caffeineContent.length > 0) {
          params.caffeineContent = filters.caffeineContent[0];
        }
      } else if (activeTab === "flowers") {
        if (filters.arrangementType && filters.arrangementType.length > 0) {
          params.arrangementType = filters.arrangementType[0];
        }
      } else if (activeTab === "books") {
        if (filters.genre && filters.genre.length > 0) {
          params.genre = filters.genre[0];
        }
        if (filters.format && filters.format.length > 0) {
          params.format = filters.format[0];
        }
        if (filters.condition && filters.condition.length > 0) {
          params.condition = filters.condition[0];
        }
      }

      const response = await productsApi.getProducts(params);

      if (response.success && response.data) {
        setProducts(response.data.items || []);
        if (response.pagination) {
          const paginationMeta = response.pagination;
          setPagination((prev) => ({
            ...prev,
            page: toNumberOrFallback(paginationMeta.page, prev.page),
            limit: toNumberOrFallback(paginationMeta.limit, prev.limit),
            totalPages: toNumberOrFallback(paginationMeta.totalPages, prev.totalPages),
            totalItems: toNumberOrFallback(paginationMeta.totalItems, prev.totalItems),
            hasNextPage: toBooleanOrFallback(paginationMeta.hasNextPage, prev.hasNextPage),
            hasPrevPage: toBooleanOrFallback(paginationMeta.hasPrevPage, prev.hasPrevPage),
          }));
        }
      } else {
        setProducts([]);
        setError("Failed to load products");
      }
    } catch (err: any) {
      console.error("Error fetching products:", err);
      setProducts([]);
      setError(err.message || "Failed to load products");
    } finally {
      setLoading(false);
    }
  };

  // Fetch products when tab, search, or filters change
  useEffect(() => {
    fetchProducts();
  }, [activeTab, searchQuery, filters, pagination.page]);

  // Update active tab when URL parameter changes
  useEffect(() => {
    const section = searchParams.get('section');
    if (section === 'cafe' || section === 'flowers' || section === 'books') {
      setActiveTab(section as ProductSection);
    } else {
      // If no section parameter, redirect to cafe by default
      router.push('/products?section=cafe');
    }
  }, [searchParams, router]);

  const handleApplyFilters = (newFilters: ProductFilters) => {
    setFilters(newFilters);
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page
  };

  // Count active filters
  const activeFilterCount = useMemo(() => {
    let count = 0;
    if (filters.category && filters.category.length > 0) count += filters.category.length;
    if (filters.caffeineContent && filters.caffeineContent.length > 0) count += filters.caffeineContent.length;
    if (filters.arrangementType && filters.arrangementType.length > 0) count += filters.arrangementType.length;
    if (filters.colors && filters.colors.length > 0) count += filters.colors.length;
    if (filters.genre && filters.genre.length > 0) count += filters.genre.length;
    if (filters.format && filters.format.length > 0) count += filters.format.length;
    if (filters.condition && filters.condition.length > 0) count += filters.condition.length;
    if (filters.availability && filters.availability.length > 0) count += filters.availability.length;
    if (filters.priceRange?.min || filters.priceRange?.max) count++;
    if (filters.stockRange?.min || filters.stockRange?.max) count++;
    return count;
  }, [filters]);

  const getAvailabilityBadge = (availability: string) => {
    switch (availability) {
      case "AVAILABLE":
        return <span className="px-2 py-0.5 bg-green-100 text-green-800 text-xs font-medium rounded">Available</span>;
      case "OUT_OF_STOCK":
        return <span className="px-2 py-0.5 bg-red-100 text-red-800 text-xs font-medium rounded">Out of Stock</span>;
      case "SEASONAL":
        return <span className="px-2 py-0.5 bg-yellow-100 text-yellow-800 text-xs font-medium rounded">Seasonal</span>;
      case "PRE_ORDER":
        return <span className="px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-medium rounded">Pre-order</span>;
      default:
        return null;
    }
  };

  const getPreviewUrl = (product: Product, section: ProductSection) => {
    const baseUrl = "https://www.triobymaham.com";
    switch (section) {
      case "cafe":
        return `${baseUrl}/CafeMenu/${product.id}`;
      case "flowers":
        return `${baseUrl}/flowers/${product.id}`;
      case "books":
        return `${baseUrl}/books/${product.id}`;
      default:
        return "";
    }
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    setPagination((prev) => ({ ...prev, page: 1 })); // Reset to first page
    fetchProducts();
  };

  return (
    <div className="h-full flex flex-col bg-gray-50">
      {/* Header */}
      <div className="flex items-center justify-between px-6 py-4 bg-white border-b border-gray-200">
        <h1 className="text-2xl font-semibold text-gray-900">Products</h1>
        <PermissionGuard permission={Permission.CREATE_PRODUCT}>
          <Link href={`/products/new?section=${activeTab}`}>
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Add {activeTab === "cafe" ? "cafe item" : activeTab === "flowers" ? "flowers" : "book"}
            </Button>
          </Link>
        </PermissionGuard>
      </div>

      {/* Tabs */}
      <div className="bg-white border-b border-gray-200">
        <div className="px-6">
          <div className="flex gap-8">
            <button
              onClick={() => {
                router.push('/products?section=cafe');
                setActiveTab("cafe");
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "cafe"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Cafe
            </button>
            <button
              onClick={() => {
                router.push('/products?section=flowers');
                setActiveTab("flowers");
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "flowers"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Flowers
            </button>
            <button
              onClick={() => {
                router.push('/products?section=books');
                setActiveTab("books");
                setPagination((prev) => ({ ...prev, page: 1 }));
              }}
              className={`py-3 px-1 text-sm font-medium border-b-2 transition-colors ${
                activeTab === "books"
                  ? "border-gray-900 text-gray-900"
                  : "border-transparent text-gray-500 hover:text-gray-700"
              }`}
            >
              Books
            </button>
          </div>
        </div>
      </div>

      {/* Search and Filter Bar */}
      <div className="bg-white border-b border-gray-200 px-6 py-3">
        <form onSubmit={handleSearch} className="flex items-center gap-3">
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder={`Search ${activeTab} products...`}
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <Button
            variant="outline"
            type="button"
            className="border-gray-300"
            onClick={() => setIsFilterModalOpen(true)}
          >
            <Filter className="w-4 h-4 mr-2" />
            Filter
            {activeFilterCount > 0 && (
              <span className="ml-2 px-2 py-0.5 bg-blue-100 text-blue-800 text-xs font-semibold rounded-full">
                {activeFilterCount}
              </span>
            )}
          </Button>
        </form>
      </div>

      {/* Products Table */}
      <div className="flex-1 overflow-auto">
        {error && (
          <div className="m-6 p-4 bg-red-50 border border-red-200 rounded-lg">
            <p className="text-red-800 text-sm">{error}</p>
            <Button onClick={fetchProducts} size="sm" className="mt-2">
              Try Again
            </Button>
          </div>
        )}

        {loading ? (
          <div className="flex items-center justify-center h-64">
            <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
            <span className="ml-2 text-gray-600">Loading products...</span>
          </div>
        ) : !products || products.length === 0 ? (
          <div className="flex flex-col items-center justify-center h-64">
            <p className="text-gray-600">No products found</p>
            <Link href={`/products/new?section=${activeTab}`}>
              <Button className="mt-4">
                <Plus className="w-4 h-4 mr-2" />
                Add your first product
              </Button>
            </Link>
          </div>
        ) : (
          <div className="bg-white m-6 rounded-lg border border-gray-200">
            <table className="w-full">
              <thead className="bg-gray-50 border-b border-gray-200">
                <tr>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Product
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    SKU
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    {activeTab === "cafe" ? "Category" : activeTab === "flowers" ? "Type" : "Genre"}
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Price
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Stock
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Status
                  </th>
                  <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase tracking-wider">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody className="bg-white divide-y divide-gray-200">
                {products.map((product) => {
                  const imageUrl = getProductImageUrl(product, "thumbnail");
                  const previewUrl = getPreviewUrl(product, activeTab);

                  return (
                    <tr
                      key={product.id}
                      className="hover:bg-gray-50"
                    >
                      <td
                        className="px-6 py-4 cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        <div className="flex items-center gap-3">
                          {imageUrl ? (
                            <Image
                              src={imageUrl}
                              alt={getProductName(product)}
                              width={40}
                              height={40}
                              className="w-10 h-10 bg-gray-200 rounded object-cover"
                            />
                          ) : (
                            <div className="w-10 h-10 bg-gray-200 rounded"></div>
                          )}
                          <div>
                            <div className="text-sm font-medium text-gray-900">{getProductName(product)}</div>
                            <div 
                              className="text-xs text-gray-500 truncate max-w-xs"
                              title={getProductDescriptionPlainText(product)}
                            >
                              {(() => {
                                const plainText = getProductDescriptionPlainText(product);
                                if (!plainText) return "No description";
                                // Truncate to approximately one line (100 characters)
                                return plainText.length > 100 
                                  ? plainText.substring(0, 100) + "..."
                                  : plainText;
                              })()}
                            </div>
                          </div>
                        </div>
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-500 cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        {product.sku}
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900 capitalize cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        {getProductCategory(product)}
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900 cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        {formatPrice(product.price)}
                      </td>
                      <td
                        className="px-6 py-4 text-sm text-gray-900 cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        {product.stockQuantity}
                      </td>
                      <td
                        className="px-6 py-4 cursor-pointer"
                        onClick={() => (window.location.href = `/products/${product.id}`)}
                      >
                        {getAvailabilityBadge(product.availability)}
                      </td>
                      <td className="px-6 py-4">
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            window.open(previewUrl, '_blank');
                          }}
                          className="p-2 hover:bg-gray-100 rounded-md transition-colors"
                          title="Preview on store"
                        >
                          <Eye className="w-4 h-4 text-gray-600" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {/* Pagination */}
            {pagination.totalPages > 1 && (
              <div className="flex items-center justify-between px-6 py-4 border-t border-gray-200">
                <div className="text-sm text-gray-700">
                  Showing page {pagination.page} of {pagination.totalPages} ({pagination.totalItems} total products)
                </div>
                <div className="flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasPrevPage}
                    onClick={() => setPagination((prev) => ({ ...prev, page: prev.page - 1 }))}
                  >
                    Previous
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={!pagination.hasNextPage}
                    onClick={() => setPagination((prev) => ({ ...prev, page: prev.page + 1 }))}
                  >
                    Next
                  </Button>
                </div>
              </div>
            )}
          </div>
        )}
      </div>

      {/* Filter Modal */}
      <ProductFilterModal
        isOpen={isFilterModalOpen}
        onClose={() => setIsFilterModalOpen(false)}
        onApply={handleApplyFilters}
        section={activeTab}
        currentFilters={filters}
      />
    </div>
  );
}

