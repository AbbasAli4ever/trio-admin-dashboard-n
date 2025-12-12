"use client";

interface Product {
  name: string;
  section: string;
  sales: number;
  revenue: string;
}

const topProducts: Product[] = [
  { name: "Cappuccino", section: "Cafe", sales: 156, revenue: "Rs 78,000" },
  { name: "Wedding Bouquet", section: "Flowers", sales: 23, revenue: "Rs 115,000" },
  { name: "The Great Gatsby", section: "Books", sales: 45, revenue: "Rs 67,500" },
  { name: "Croissant", section: "Cafe", sales: 89, revenue: "Rs 35,600" },
  { name: "Tulip Arrangement", section: "Flowers", sales: 34, revenue: "Rs 51,000" },
];

export function TopProducts() {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Top Products</h3>
        <p className="text-sm text-gray-500 mt-1">Best sellers this week</p>
      </div>
      <div className="p-5">
        <div className="space-y-4">
          {topProducts.map((product, index) => (
            <div key={index} className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-gray-100 flex items-center justify-center text-sm font-semibold text-gray-600">
                  {index + 1}
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">{product.name}</p>
                  <p className="text-xs text-gray-500">{product.section}</p>
                </div>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{product.revenue}</p>
                <p className="text-xs text-gray-500">{product.sales} sold</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
