"use client";

import { AlertTriangle, TrendingDown } from "lucide-react";

interface InventoryItem {
  id?: string;
  name: string;
  section?: string;
  stock: number;
  status: "low" | "out";
}

const DEFAULT_ALERTS: InventoryItem[] = [
  { id: "1", name: "Espresso Beans", section: "Cafe", stock: 5, status: "low" },
  { id: "2", name: "Rose Bouquet", section: "Flowers", stock: 0, status: "out" },
  { id: "3", name: "Fiction Bestsellers", section: "Books", stock: 3, status: "low" },
];

interface InventoryAlertsProps {
  items?: InventoryItem[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
}

export function InventoryAlerts({
  items = DEFAULT_ALERTS,
  isLoading = false,
  title = "Inventory Alerts",
  subtitle,
}: InventoryAlertsProps) {
  const renderSkeleton = () => (
    <div className="space-y-3 animate-pulse">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className="flex items-start gap-3 p-3 border border-gray-200 rounded-lg">
          <div className="w-5 h-5 bg-gray-100 rounded" />
          <div className="flex-1 space-y-2">
            <div className="h-4 w-32 bg-gray-100 rounded" />
            <div className="h-3 w-20 bg-gray-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className="p-5">
        {isLoading && renderSkeleton()}
        {!isLoading && items.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No inventory alerts</p>
        )}
        {!isLoading && items.length > 0 && (
          <div className="space-y-3">
            {items.map((item) => (
              <div
                key={item.id ?? item.name}
                className="flex items-start gap-3 p-3 bg-amber-50 border border-amber-200 rounded-lg"
              >
                <div className="mt-0.5">
                  {item.status === "out" ? (
                    <AlertTriangle className="w-5 h-5 text-red-600" strokeWidth={1.5} />
                  ) : (
                    <TrendingDown className="w-5 h-5 text-amber-600" strokeWidth={1.5} />
                  )}
                </div>
                <div className="flex-1">
                  <p className="text-sm font-medium text-gray-900">{item.name}</p>
                  <p className="text-xs text-gray-600 mt-0.5">
                    {item.section ? `${item.section} • ` : ""}
                    {item.status === "out" ? "Out of stock" : `${item.stock} left`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
