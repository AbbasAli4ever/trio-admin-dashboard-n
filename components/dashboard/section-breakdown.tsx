"use client";

import { Coffee, Flower2, BookOpen, type LucideIcon } from "lucide-react";

interface SectionData {
  name: string;
  icon: LucideIcon;
  color: string;
  sales: string;
  orders: number;
  products: number;
}

const sections: SectionData[] = [
  {
    name: "Cafe",
    icon: Coffee,
    color: "bg-green-50 text-green-600 border-green-200",
    sales: "Rs 245,000",
    orders: 45,
    products: 28,
  },
  {
    name: "Flowers",
    icon: Flower2,
    color: "bg-pink-50 text-pink-600 border-pink-200",
    sales: "Rs 182,000",
    orders: 32,
    products: 18,
  },
  {
    name: "Books",
    icon: BookOpen,
    color: "bg-blue-50 text-blue-600 border-blue-200",
    sales: "Rs 98,000",
    orders: 21,
    products: 42,
  },
];

export function SectionBreakdown() {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Section Performance</h3>
      </div>
      <div className="p-5">
        <div className="space-y-4">
          {sections.map((section) => {
            const Icon = section.icon;
            return (
              <div key={section.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div
                    className={`w-10 h-10 rounded-lg border flex items-center justify-center ${section.color}`}
                  >
                    <Icon className="w-5 h-5" strokeWidth={1.5} />
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{section.name}</p>
                    <p className="text-xs text-gray-500">{section.products} products</p>
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{section.sales}</p>
                  <p className="text-xs text-gray-500">{section.orders} orders</p>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
