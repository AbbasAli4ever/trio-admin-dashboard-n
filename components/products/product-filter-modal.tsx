"use client";

import { useState, useEffect } from "react";
import { X, Filter } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ProductFilters {
  // Cafe filters
  category?: string[];
  caffeineContent?: string[];
  // Flowers filters
  arrangementType?: string[];
  colors?: string[];
  // Books filters
  genre?: string[];
  format?: string[];
  condition?: string[];
  // Common filters
  availability?: string[];
  priceRange?: { min: string; max: string };
  stockRange?: { min: string; max: string };
}

interface ProductFilterModalProps {
  isOpen: boolean;
  onClose: () => void;
  onApply: (filters: ProductFilters) => void;
  section: "cafe" | "flowers" | "books";
  currentFilters: ProductFilters;
}

export function ProductFilterModal({
  isOpen,
  onClose,
  onApply,
  section,
  currentFilters,
}: ProductFilterModalProps) {
  const [filters, setFilters] = useState<ProductFilters>(currentFilters);

  useEffect(() => {
    setFilters(currentFilters);
  }, [currentFilters, isOpen]);

  if (!isOpen) return null;

  const handleCheckboxChange = (filterType: keyof ProductFilters, value: string) => {
    setFilters((prev) => {
      const currentArray = (prev[filterType] as string[]) || [];
      const newArray = currentArray.includes(value)
        ? currentArray.filter((v) => v !== value)
        : [...currentArray, value];
      return { ...prev, [filterType]: newArray };
    });
  };

  const handlePriceChange = (type: "min" | "max", value: string) => {
    setFilters((prev) => ({
      ...prev,
      priceRange: {
        min: type === "min" ? value : prev.priceRange?.min || "",
        max: type === "max" ? value : prev.priceRange?.max || "",
      },
    }));
  };

  const handleStockChange = (type: "min" | "max", value: string) => {
    setFilters((prev) => ({
      ...prev,
      stockRange: {
        min: type === "min" ? value : prev.stockRange?.min || "",
        max: type === "max" ? value : prev.stockRange?.max || "",
      },
    }));
  };

  const handleApply = () => {
    onApply(filters);
    onClose();
  };

  const handleClear = () => {
    const clearedFilters: ProductFilters = {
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
    };
    setFilters(clearedFilters);
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-3xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Filter className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Filter Products</h2>
                <p className="text-sm text-gray-500 mt-0.5">
                  Apply filters to {section} products
                </p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Section-specific filters */}
              {section === "cafe" && (
                <>
                  {/* Category Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Category</h3>
                    <div className="space-y-2">
                      {["coffee", "tea", "pastry", "sandwich", "dessert", "smoothie"].map(
                        (category) => (
                          <label
                            key={category}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={filters.category?.includes(category) || false}
                              onChange={() => handleCheckboxChange("category", category)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 capitalize">
                              {category}
                            </span>
                          </label>
                        )
                      )}
                    </div>
                  </div>

                  {/* Caffeine Content Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">
                      Caffeine Content
                    </h3>
                    <div className="space-y-2">
                      {["none", "low", "medium", "high"].map((level) => (
                        <label key={level} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.caffeineContent?.includes(level) || false}
                            onChange={() => handleCheckboxChange("caffeineContent", level)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 capitalize">{level}</span>
                        </label>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {section === "flowers" && (
                <>
                  {/* Arrangement Type Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">
                      Arrangement Type
                    </h3>
                    <div className="space-y-2">
                      {["bouquet", "vase", "basket", "box", "single_stem"].map((type) => (
                        <label key={type} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.arrangementType?.includes(type) || false}
                            onChange={() => handleCheckboxChange("arrangementType", type)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 capitalize">
                            {type.replace("_", " ")}
                          </span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Colors Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Colors</h3>
                    <div className="space-y-2">
                      {["red", "white", "pink", "yellow", "purple", "orange", "mixed"].map(
                        (color) => (
                          <label
                            key={color}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={filters.colors?.includes(color) || false}
                              onChange={() => handleCheckboxChange("colors", color)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 capitalize">{color}</span>
                          </label>
                        )
                      )}
                    </div>
                  </div>
                </>
              )}

              {section === "books" && (
                <>
                  {/* Genre Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Genre</h3>
                    <div className="space-y-2">
                      {[
                        "fiction",
                        "non-fiction",
                        "mystery",
                        "romance",
                        "sci-fi",
                        "fantasy",
                        "biography",
                        "self-help",
                      ].map((genre) => (
                        <label key={genre} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.genre?.includes(genre) || false}
                            onChange={() => handleCheckboxChange("genre", genre)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 capitalize">{genre}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Format Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Format</h3>
                    <div className="space-y-2">
                      {["hardcover", "paperback", "ebook"].map((format) => (
                        <label key={format} className="flex items-center gap-2 cursor-pointer">
                          <input
                            type="checkbox"
                            checked={filters.format?.includes(format) || false}
                            onChange={() => handleCheckboxChange("format", format)}
                            className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                          />
                          <span className="text-sm text-gray-700 capitalize">{format}</span>
                        </label>
                      ))}
                    </div>
                  </div>

                  {/* Condition Filter */}
                  <div>
                    <h3 className="text-sm font-medium text-gray-900 mb-3">Condition</h3>
                    <div className="space-y-2">
                      {["new", "used_like_new", "used_good", "used_acceptable"].map(
                        (condition) => (
                          <label
                            key={condition}
                            className="flex items-center gap-2 cursor-pointer"
                          >
                            <input
                              type="checkbox"
                              checked={filters.condition?.includes(condition) || false}
                              onChange={() => handleCheckboxChange("condition", condition)}
                              className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                            />
                            <span className="text-sm text-gray-700 capitalize">
                              {condition.replace(/_/g, " ")}
                            </span>
                          </label>
                        )
                      )}
                    </div>
                  </div>
                </>
              )}

              {/* Common Filters */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Availability</h3>
                <div className="space-y-2">
                  {["available", "out_of_stock", "seasonal", "pre_order"].map((status) => (
                    <label key={status} className="flex items-center gap-2 cursor-pointer">
                      <input
                        type="checkbox"
                        checked={filters.availability?.includes(status) || false}
                        onChange={() => handleCheckboxChange("availability", status)}
                        className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                      />
                      <span className="text-sm text-gray-700 capitalize">
                        {status.replace("_", " ")}
                      </span>
                    </label>
                  ))}
                </div>
              </div>

              {/* Price Range */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Price Range (Rs)</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Min</label>
                    <input
                      type="number"
                      value={filters.priceRange?.min || ""}
                      onChange={(e) => handlePriceChange("min", e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Max</label>
                    <input
                      type="number"
                      value={filters.priceRange?.max || ""}
                      onChange={(e) => handlePriceChange("max", e.target.value)}
                      placeholder="10000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Stock Range */}
              <div className="pt-4 border-t border-gray-200">
                <h3 className="text-sm font-medium text-gray-900 mb-3">Stock Quantity</h3>
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Min</label>
                    <input
                      type="number"
                      value={filters.stockRange?.min || ""}
                      onChange={(e) => handleStockChange("min", e.target.value)}
                      placeholder="0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-xs text-gray-600 mb-1">Max</label>
                    <input
                      type="number"
                      value={filters.stockRange?.max || ""}
                      onChange={(e) => handleStockChange("max", e.target.value)}
                      placeholder="1000"
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={handleClear}>
              Clear All
            </Button>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={onClose}>
                Cancel
              </Button>
              <Button onClick={handleApply}>
                <Filter className="w-4 h-4 mr-2" />
                Apply Filters
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
