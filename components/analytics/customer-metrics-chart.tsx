"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  Legend,
} from "recharts";
import { CustomerMetrics } from "@/lib/analytics-data";

interface CustomerMetricsChartProps {
  data: CustomerMetrics[];
}

export function CustomerMetricsChart({ data }: CustomerMetricsChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Customer Acquisition</h3>
        <p className="text-sm text-gray-500 mt-1">New vs returning customers over time</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorNew" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#3b82f6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#3b82f6" stopOpacity={0} />
            </linearGradient>
            <linearGradient id="colorReturning" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#10b981" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#10b981" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="date"
            tick={{ fontSize: 12, fill: "#6b7280" }}
            tickLine={{ stroke: "#e5e7eb" }}
          />
          <YAxis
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
            formatter={(value: number | string | undefined, name?: string) => {
              const numericValue = typeof value === "number" ? value : Number(value ?? 0);
              const label =
                name === "newCustomers"
                  ? "New Customers"
                  : name === "returningCustomers"
                  ? "Returning Customers"
                  : "Total Orders";
              return [numericValue, label];
            }}
          />
          <Legend
            wrapperStyle={{ paddingTop: "20px" }}
            iconType="circle"
            formatter={(value) =>
              value === "newCustomers"
                ? "New Customers"
                : "Returning Customers"
            }
          />
          <Area
            type="monotone"
            dataKey="newCustomers"
            stroke="#3b82f6"
            strokeWidth={2}
            fill="url(#colorNew)"
          />
          <Area
            type="monotone"
            dataKey="returningCustomers"
            stroke="#10b981"
            strokeWidth={2}
            fill="url(#colorReturning)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
