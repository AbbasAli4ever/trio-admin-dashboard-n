"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  Search,
  ShoppingCart,
  Package,
  Users,
  Settings,
  FileText,
  TrendingUp,
  Coffee,
  Flower2,
  BookOpen,
  Plus,
  X,
  type LucideIcon,
} from "lucide-react";

interface SearchModalProps {
  isOpen: boolean;
  onClose: () => void;
}

interface SearchResult {
  id: string;
  title: string;
  description: string;
  icon: LucideIcon;
  action: () => void;
  category: string;
}

export function SearchModal({ isOpen, onClose }: SearchModalProps) {
  const [query, setQuery] = useState("");
  const router = useRouter();

  const allResults: SearchResult[] = [
    // Order actions
    {
      id: "create-order",
      title: "Create order",
      description: "Create a new customer order",
      icon: Plus,
      action: () => router.push("/orders/new"),
      category: "Actions",
    },
    {
      id: "order-transactions",
      title: "Order transactions",
      description: "View your order transactions",
      icon: FileText,
      action: () => router.push("/orders"),
      category: "Navigation",
    },
    {
      id: "order-processing",
      title: "Order processing",
      description: "Change how orders are managed after a customer completes checkout",
      icon: Settings,
      action: () => router.push("/settings"),
      category: "Settings",
    },
    // Navigation
    {
      id: "nav-orders",
      title: "Orders",
      description: "Manage and track all your customer orders",
      icon: ShoppingCart,
      action: () => router.push("/orders"),
      category: "Navigation",
    },
    {
      id: "nav-products",
      title: "Products",
      description: "Manage your inventory and products",
      icon: Package,
      action: () => router.push("/products"),
      category: "Navigation",
    },
    {
      id: "nav-customers",
      title: "Customers",
      description: "View and manage your customers",
      icon: Users,
      action: () => router.push("/customers"),
      category: "Navigation",
    },
    {
      id: "nav-analytics",
      title: "Analytics",
      description: "View reports and analytics",
      icon: TrendingUp,
      action: () => router.push("/analytics"),
      category: "Navigation",
    },
    // Sections
    {
      id: "section-cafe",
      title: "Cafe",
      description: "View cafe products and orders",
      icon: Coffee,
      action: () => router.push("/products?section=cafe"),
      category: "Sections",
    },
    {
      id: "section-flowers",
      title: "Flowers",
      description: "View flowers products and orders",
      icon: Flower2,
      action: () => router.push("/products?section=flowers"),
      category: "Sections",
    },
    {
      id: "section-books",
      title: "Books",
      description: "View books products and orders",
      icon: BookOpen,
      action: () => router.push("/products?section=books"),
      category: "Sections",
    },
  ];

  const filteredResults = query
    ? allResults.filter(
        (result) =>
          result.title.toLowerCase().includes(query.toLowerCase()) ||
          result.description.toLowerCase().includes(query.toLowerCase())
      )
    : allResults;

  // Group results by category
  const groupedResults = filteredResults.reduce((acc, result) => {
    if (!acc[result.category]) {
      acc[result.category] = [];
    }
    acc[result.category].push(result);
    return acc;
  }, {} as Record<string, SearchResult[]>);

  const handleSelect = (result: SearchResult) => {
    result.action();
    onClose();
    setQuery("");
  };

  // Close on escape
  useEffect(() => {
    const handleEscape = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        onClose();
      }
    };

    if (isOpen) {
      document.addEventListener("keydown", handleEscape);
    }

    return () => {
      document.removeEventListener("keydown", handleEscape);
    };
  }, [isOpen, onClose]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-2xl px-4 animate-in slide-in-from-top-4 duration-200">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden">
          {/* Search Input */}
          <div className="flex items-center gap-3 px-4 py-3 border-b border-gray-200">
            <Search className="w-5 h-5 text-gray-400" />
            <input
              type="text"
              placeholder="Search"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              className="flex-1 outline-none text-base text-gray-900 placeholder-gray-400"
              autoFocus
            />
            <button
              onClick={onClose}
              className="p-1 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-4 h-4 text-gray-500" />
            </button>
          </div>

          {/* Results */}
          <div className="max-h-[60vh] overflow-y-auto">
            {Object.keys(groupedResults).length === 0 ? (
              <div className="px-4 py-12 text-center text-gray-500">
                <p>No results found for &quot;{query}&quot;</p>
              </div>
            ) : (
              Object.entries(groupedResults).map(([category, results]) => (
                <div key={category}>
                  <div className="px-4 py-2 text-xs font-semibold text-gray-500 bg-gray-50 border-b border-gray-200">
                    {category}
                  </div>
                  <div>
                    {results.map((result) => {
                      const Icon = result.icon;
                      return (
                        <button
                          key={result.id}
                          onClick={() => handleSelect(result)}
                          className="w-full flex items-start gap-3 px-4 py-3 hover:bg-gray-50 transition-colors text-left border-b border-gray-100 last:border-b-0"
                        >
                          <div className="p-2 bg-gray-100 rounded">
                            <Icon className="w-4 h-4 text-gray-600" />
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-gray-900">
                              {result.title}
                            </p>
                            <p className="text-xs text-gray-500 mt-0.5">
                              {result.description}
                            </p>
                          </div>
                        </button>
                      );
                    })}
                  </div>
                </div>
              ))
            )}
          </div>

          {/* Footer */}
          <div className="px-4 py-2 bg-gray-50 border-t border-gray-200 flex items-center justify-between text-xs text-gray-500">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">↑</kbd>
                <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">↓</kbd>
                to navigate
              </span>
              <span className="flex items-center gap-1">
                <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">↵</kbd>
                to select
              </span>
            </div>
            <span className="flex items-center gap-1">
              <kbd className="px-1.5 py-0.5 bg-white border border-gray-300 rounded text-xs">esc</kbd>
              to close
            </span>
          </div>
        </div>
      </div>
    </>
  );
}
