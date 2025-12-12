"use client";

import { TopProduct } from "@/lib/analytics-data";
import { TrendingUp, TrendingDown } from "lucide-react";

interface TopProductsTableProps {
  products: TopProduct[];
}

export function TopProductsTable({ products }: TopProductsTableProps) {
  const getSectionColor = (section: string) => {
    switch (section) {
      case "Cafe":
        return "bg-green-50 text-green-700";
      case "Flowers":
        return "bg-pink-50 text-pink-700";
      case "Books":
        return "bg-blue-50 text-blue-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-6 border-b border-gray-200">
        <h3 className="text-lg font-semibold text-gray-900">Top Performing Products</h3>
        <p className="text-sm text-gray-500 mt-1">Best sellers by revenue and growth</p>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Rank
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Product
              </th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">
                Section
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Revenue
              </th>
              <th className="px-6 py-3 text-center text-xs font-medium text-gray-500 uppercase">
                Quantity
              </th>
              <th className="px-6 py-3 text-right text-xs font-medium text-gray-500 uppercase">
                Growth
              </th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-200">
            {products.map((product, index) => (
              <tr key={product.name} className="hover:bg-gray-50 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex items-center justify-center w-8 h-8 rounded-full bg-blue-50 text-blue-700 font-semibold text-sm">
                    {index + 1}
                  </div>
                </td>
                <td className="px-6 py-4">
                  <p className="text-sm font-medium text-gray-900">{product.name}</p>
                </td>
                <td className="px-6 py-4">
                  <span
                    className={`inline-flex px-2.5 py-1 rounded-full text-xs font-medium ${getSectionColor(
                      product.section
                    )}`}
                  >
                    {product.section}
                  </span>
                </td>
                <td className="px-6 py-4 text-right">
                  <p className="text-sm font-semibold text-gray-900">
                    Rs {product.revenue.toLocaleString()}
                  </p>
                </td>
                <td className="px-6 py-4 text-center">
                  <p className="text-sm text-gray-900">{product.quantity.toLocaleString()}</p>
                </td>
                <td className="px-6 py-4 text-right">
                  <div className="flex items-center justify-end gap-1">
                    {product.growthRate >= 0 ? (
                      <TrendingUp className="w-4 h-4 text-green-600" />
                    ) : (
                      <TrendingDown className="w-4 h-4 text-red-600" />
                    )}
                    <span
                      className={`text-sm font-semibold ${
                        product.growthRate >= 0 ? "text-green-600" : "text-red-600"
                      }`}
                    >
                      {product.growthRate > 0 ? "+" : ""}
                      {product.growthRate.toFixed(1)}%
                    </span>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
