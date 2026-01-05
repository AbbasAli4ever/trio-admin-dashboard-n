"use client";

interface TopProduct {
  id?: string;
  name: string;
  section?: string;
  sales?: number;
  revenue: string;
}

const DEFAULT_TOP_PRODUCTS: TopProduct[] = [
  { id: "1", name: "Cappuccino", section: "Cafe", sales: 156, revenue: "Rs 78,000" },
  { id: "2", name: "Wedding Bouquet", section: "Flowers", sales: 23, revenue: "Rs 115,000" },
  { id: "3", name: "The Great Gatsby", section: "Books", sales: 45, revenue: "Rs 67,500" },
  { id: "4", name: "Croissant", section: "Cafe", sales: 89, revenue: "Rs 35,600" },
  { id: "5", name: "Tulip Arrangement", section: "Flowers", sales: 34, revenue: "Rs 51,000" },
];

interface TopProductsProps {
  products?: TopProduct[];
  isLoading?: boolean;
  subtitle?: string;
}

export function TopProducts({
  products = DEFAULT_TOP_PRODUCTS,
  isLoading = false,
  subtitle = "Best sellers this week",
}: TopProductsProps) {
  const renderSkeleton = () => (
    <div className="space-y-4 animate-pulse">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-full bg-gray-100" />
            <div>
              <div className="h-4 w-24 bg-gray-100 rounded" />
              <div className="h-3 w-16 bg-gray-100 rounded mt-2" />
            </div>
          </div>
          <div className="text-right">
            <div className="h-4 w-16 bg-gray-100 rounded ml-auto" />
            <div className="h-3 w-12 bg-gray-100 rounded mt-2 ml-auto" />
          </div>
        </div>
      ))}
    </div>
  );

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Top Products</h3>
        {subtitle && <p className="text-sm text-gray-500 mt-1">{subtitle}</p>}
      </div>
      <div className="p-5">
        {isLoading && renderSkeleton()}
        {!isLoading && products.length === 0 && (
          <p className="text-sm text-gray-500 text-center py-4">No product performance data</p>
        )}
        {!isLoading && products.length > 0 && (
          <div className="space-y-4">
            {products.map((product, index) => (
              <div key={product.id ?? product.name} className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
                    {index + 1}
                  </div>
                  <div>
                    <p className="text-sm font-medium text-gray-900">{product.name}</p>
                    {product.section && <p className="text-xs text-gray-500">{product.section}</p>}
                  </div>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{product.revenue}</p>
                  {typeof product.sales === "number" && (
                    <p className="text-xs text-gray-500">{product.sales} sold</p>
                  )}
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
