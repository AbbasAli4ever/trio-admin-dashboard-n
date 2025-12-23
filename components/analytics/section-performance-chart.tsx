"use client";

import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { SectionPerformance } from "@/lib/analytics-data";

interface SectionPerformanceChartProps {
  data: SectionPerformance[];
}

export function SectionPerformanceChart({ data }: SectionPerformanceChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Section Performance</h3>
        <p className="text-sm text-gray-500 mt-1">Revenue and order comparison by section</p>
      </div>
      <ResponsiveContainer width="100%" height={350}>
        <BarChart data={data}>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="name"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
            yAxisId="left"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={{ stroke: "#e5e7eb" }}
            tickFormatter={(value) => `${(value / 1000).toFixed(0)}k`}
          />
          <YAxis
            yAxisId="right"
            orientation="right"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <Tooltip
            contentStyle={{
              backgroundColor: "#fff",
              border: "1px solid #e5e7eb",
              borderRadius: "8px",
              padding: "12px",
            }}
            formatter={(value?: number | string, name?: string) => {
              const numericValue = typeof value === "number" ? value : Number(value ?? 0);
              const displayValue =
                name === "revenue" ? `Rs ${numericValue.toLocaleString()}` : numericValue;
              const label =
                name === "revenue"
                  ? "Revenue"
                  : name === "orders"
                  ? "Orders"
                  : "Customers";
              return [displayValue, label];
            }}
          />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            iconType="square"
            formatter={(value) =>
              value === "revenue"
                ? "Revenue (Rs)"
                : value === "orders"
                ? "Orders"
                : "Customers"
            }
          />
          <Bar yAxisId="left" dataKey="revenue" fill="#3b82f6" radius={[8, 8, 0, 0]} />
          <Bar yAxisId="right" dataKey="orders" fill="#10b981" radius={[8, 8, 0, 0]} />
          <Bar yAxisId="right" dataKey="customers" fill="#f59e0b" radius={[8, 8, 0, 0]} />
        </BarChart>
      </ResponsiveContainer>
    </div>
  );
}
