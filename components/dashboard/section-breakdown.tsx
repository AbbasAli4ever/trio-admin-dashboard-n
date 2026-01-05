"use client";

import { Coffee, Flower2, BookOpen, type LucideIcon } from "lucide-react";

interface SectionData {
  name: string;
  icon?: LucideIcon;
  color?: string;
  sales: string;
  orders: number;
  products?: number;
}

const DEFAULT_SECTIONS: SectionData[] = [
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

interface SectionBreakdownProps {
  sections?: SectionData[];
  isLoading?: boolean;
  title?: string;
  subtitle?: string;
}

export function SectionBreakdown({
  sections = DEFAULT_SECTIONS,
  isLoading = false,
  title = "Section Performance",
  subtitle,
}: SectionBreakdownProps) {
  const iconMap: Record<string, LucideIcon> = {
    Cafe: Coffee,
    Flowers: Flower2,
    Books: BookOpen,
  };

  const renderSkeleton = () => (
    <div className="space-y-4 animate-pulse">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg border border-gray-200 bg-gray-100" />
            <div>
              <div className="h-4 w-24 bg-gray-100 rounded" />
              <div className="h-3 w-16 bg-gray-100 rounded mt-2" />
            </div>
          </div>
          <div className="text-right">
            <div className="h-4 w-20 bg-gray-100 rounded ml-auto" />
            <div className="h-3 w-12 bg-gray-100 rounded mt-2 ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );

  const hasData = sections.length > 0;

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className="p-5">
        {isLoading && renderSkeleton()}
        {!isLoading && !hasData && (
          <p className="text-sm text-gray-500 text-center py-4">No section data available</p>
        )}
        {!isLoading && hasData && (
          <div className="space-y-4">
            {sections.map((section) => {
              const Icon = section.icon ?? iconMap[section.name] ?? Coffee;
              const badgeColor = section.color ?? "bg-gray-50 text-gray-600 border-gray-200";
              return (
                <div key={section.name} className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div
                      className={`w-10 h-10 rounded-lg border flex items-center justify-center ${badgeColor}`}
                    >
                      <Icon className="w-5 h-5" strokeWidth={1.5} />
                    </div>
                    <div>
                      <p className="text-sm font-medium text-gray-900">{section.name}</p>
                      {typeof section.products === "number" && (
                        <p className="text-xs text-gray-500">{section.products} products</p>
                      )}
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
        )}
      </div>
    </div>
  );
}
