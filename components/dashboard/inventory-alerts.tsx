"use client";

import { AlertTriangle, TrendingDown } from "lucide-react";

interface InventoryItem {
  name: string;
  section: string;
  stock: number;
  status: "low" | "out";
}

const inventoryAlerts: InventoryItem[] = [
  { name: "Espresso Beans", section: "Cafe", stock: 5, status: "low" },
  { name: "Rose Bouquet", section: "Flowers", stock: 0, status: "out" },
  { name: "Fiction Bestsellers", section: "Books", stock: 3, status: "low" },
];

export function InventoryAlerts() {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Inventory Alerts</h3>
      </div>
      <div className="p-5">
        {inventoryAlerts.length > 0 ? (
          <div className="space-y-3">
            {inventoryAlerts.map((item, index) => (
              <div
                key={index}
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
                    {item.section} • {item.status === "out" ? "Out of stock" : `${item.stock} left`}
                  </p>
                </div>
              </div>
            ))}
          </div>
        ) : (
          <p className="text-sm text-gray-500 text-center py-4">
            No inventory alerts
          </p>
        )}
      </div>
    </div>
  );
}
