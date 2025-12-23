"use client";

import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from "recharts";
import { HourlyTraffic } from "@/lib/analytics-data";

interface HourlyTrafficChartProps {
  data: HourlyTraffic[];
}

export function HourlyTrafficChart({ data }: HourlyTrafficChartProps) {
  return (
    <div className="bg-white rounded-lg border border-gray-200 p-6">
      <div className="mb-6">
        <h3 className="text-lg font-semibold text-gray-900">Peak Hours</h3>
        <p className="text-sm text-gray-500 mt-1">Order distribution throughout the day</p>
      </div>
      <ResponsiveContainer width="100%" height={300}>
        <AreaChart data={data}>
          <defs>
            <linearGradient id="colorOrders" x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
              <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
            </linearGradient>
          </defs>
          <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
          <XAxis
            dataKey="hour"
            tick={{ fontSize: 11, fill: "#6b7280" }}
            tickLine={{ stroke: "#e5e7eb" }}
            interval={2}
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
            formatter={(value?: number | string, name?: string) => {
              const numericValue = typeof value === "number" ? value : Number(value ?? 0);
              const displayValue =
                name === "revenue" ? `Rs ${numericValue.toLocaleString()}` : numericValue;
              const label = name === "revenue" ? "Revenue" : "Orders";
              return [displayValue, label];
            }}
          />
          <Area
            type="monotone"
            dataKey="orders"
            stroke="#8b5cf6"
            strokeWidth={2}
            fill="url(#colorOrders)"
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}
