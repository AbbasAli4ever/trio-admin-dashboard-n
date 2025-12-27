"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, Loader2, Package } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { productsApi } from "@/lib/api/products";
import { getProductName } from "@/lib/utils/product-helpers";
import type { Product } from "@/lib/types/product";

export interface SelectedProduct {
  productId: string;
  productName: string;
  sku: string;
  price: number;
  stockAvailable: number;
  section: string;
}

interface ProductSearchInputProps {
  value: string;
  productId: string | null;
  onProductSelect: (product: SelectedProduct) => void;
  onSearchQueryChange: (query: string) => void;
  disabled?: boolean;
}

export function ProductSearchInput({
  value,
  productId,
  onProductSelect,
  onSearchQueryChange,
  disabled = false,
}: ProductSearchInputProps) {
  const [searchResults, setSearchResults] = useState<Product[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async () => {
    if (!value.trim()) {
      setError("Please enter a search term");
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await productsApi.getProducts({
        search: value.trim(),
        limit: 10,
        status: "ACTIVE",
      });

      const products = response.data?.items || [];
      setSearchResults(products);
      setShowDropdown(true);

      if (products.length === 0) {
        setError("No products found");
      }
    } catch (err) {
      console.error("Error searching products:", err);
      setError("Failed to search products");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleSelectProduct = (product: Product) => {
    const selectedProduct: SelectedProduct = {
      productId: product.id,
      productName: getProductName(product),
      sku: product.sku,
      price: parseFloat(product.price),
      stockAvailable: product.stockQuantity,
      section: product.section,
    };

    onProductSelect(selectedProduct);
    setShowDropdown(false);
    setSearchResults([]);
    setError(null);
  };

  const handleClearSelection = () => {
    onSearchQueryChange("");
    setSearchResults([]);
    setShowDropdown(false);
    setError(null);
    inputRef.current?.focus();
  };

  const getStockBadgeColor = (stock: number) => {
    if (stock === 0) return "bg-red-100 text-red-700";
    if (stock < 10) return "bg-yellow-100 text-yellow-700";
    return "bg-green-100 text-green-700";
  };

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search products..."
            value={value}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || Boolean(productId)}
            className={`pl-10 ${productId ? "bg-gray-50" : ""}`}
          />
          {productId && (
            <button
              type="button"
              onClick={handleClearSelection}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={disabled}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Button
          type="button"
          onClick={handleSearch}
          disabled={disabled || isSearching || Boolean(productId)}
          variant="outline"
          className="px-4"
        >
          {isSearching ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Search"
          )}
        </Button>
      </div>

      {/* Hint text */}
      {!productId && !showDropdown && !error && (
        <p className="text-xs text-gray-500 mt-1">
          Press Enter or click Search to find products
        </p>
      )}

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}

      {/* Dropdown with search results */}
      {showDropdown && searchResults.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-80 overflow-auto">
          <div className="p-2 text-xs text-gray-500 border-b border-gray-200">
            {searchResults.length} product{searchResults.length !== 1 ? "s" : ""} found
          </div>
          {searchResults.map((product) => {
            const productName = getProductName(product);
            const stock = product.stockQuantity;

            return (
              <button
                key={product.id}
                type="button"
                onClick={() => handleSelectProduct(product)}
                className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
              >
                <div className="flex items-start justify-between gap-2">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <Package className="w-4 h-4 text-gray-400 flex-shrink-0" />
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {productName}
                      </p>
                    </div>
                    <div className="flex items-center gap-3 mt-1">
                      <span className="text-xs text-gray-500">
                        SKU: {product.sku}
                      </span>
                      <span className="text-xs text-gray-400">•</span>
                      <span className="text-xs text-gray-500 capitalize">
                        {product.section.toLowerCase()}
                      </span>
                    </div>
                  </div>
                  <div className="flex flex-col items-end gap-1 flex-shrink-0">
                    <p className="text-sm font-semibold text-gray-900">
                      Rs {parseFloat(product.price).toLocaleString()}
                    </p>
                    <span
                      className={`text-xs px-2 py-0.5 rounded-full ${getStockBadgeColor(
                        stock
                      )}`}
                    >
                      {stock === 0
                        ? "Out of stock"
                        : `Stock: ${stock}`}
                    </span>
                  </div>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
