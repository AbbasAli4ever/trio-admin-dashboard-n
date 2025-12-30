"use client";

import { useState, useEffect } from "react";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import {
  LineChart,
  Line,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
  ResponsiveContainer,
} from "recharts";

// Mock data - you'll replace this with real API data
const salesData = [
  { date: "Jan 1", sales: 4000, orders: 24, revenue: 2400 },
  { date: "Jan 2", sales: 3000, orders: 18, revenue: 1800 },
  { date: "Jan 3", sales: 5000, orders: 32, revenue: 3200 },
  { date: "Jan 4", sales: 2780, orders: 16, revenue: 1600 },
  { date: "Jan 5", sales: 4890, orders: 28, revenue: 2800 },
  { date: "Jan 6", sales: 6390, orders: 38, revenue: 3800 },
  { date: "Jan 7", sales: 5490, orders: 34, revenue: 3400 },
];

const categoryData = [
  { name: "Cafe", value: 4500, color: "#8B4513" },
  { name: "Flowers", value: 3200, color: "#FF69B4" },
  { name: "Books", value: 2800, color: "#4169E1" },
];

const revenueBySection = [
  { section: "Cafe", revenue: 12400, orders: 145 },
  { section: "Flowers", revenue: 8900, orders: 98 },
  { section: "Books", revenue: 6700, orders: 87 },
];

const topProducts = [
  { id: 1, name: "Cappuccino", section: "Cafe", sales: 234, revenue: 1170 },
  { id: 2, name: "Red Roses Bouquet", section: "Flowers", sales: 189, revenue: 1890 },
  { id: 3, name: "The Great Gatsby", section: "Books", sales: 156, revenue: 780 },
  { id: 4, name: "Chocolate Croissant", section: "Cafe", sales: 145, revenue: 580 },
  { id: 5, name: "Mixed Tulips", section: "Flowers", sales: 134, revenue: 1340 },
];

const recentOrders = [
  { id: "ORD-001", customer: "John Doe", amount: 45.99, status: "Completed", time: "2 min ago" },
  { id: "ORD-002", customer: "Jane Smith", amount: 89.50, status: "Processing", time: "15 min ago" },
  { id: "ORD-003", customer: "Mike Johnson", amount: 23.99, status: "Pending", time: "32 min ago" },
  { id: "ORD-004", customer: "Sarah Williams", amount: 156.00, status: "Completed", time: "1 hour ago" },
  { id: "ORD-005", customer: "Tom Brown", amount: 78.25, status: "Completed", time: "2 hours ago" },
];

const stockAlerts = [
  { product: "Espresso Beans", section: "Cafe", stock: 5, status: "critical" },
  { product: "White Roses", section: "Flowers", stock: 12, status: "low" },
  { product: "Fiction Bestsellers", section: "Books", stock: 8, status: "low" },
];

export default function Home2Page() {
  const [timeRange, setTimeRange] = useState("7d");

  // Summary stats
  const stats = [
    {
      title: "Total Revenue",
      value: "$28,450",
      change: "+12.5%",
      trend: "up",
      icon: DollarSign,
      color: "text-green-600",
      bgColor: "bg-green-100",
    },
    {
      title: "Total Orders",
      value: "1,248",
      change: "+8.2%",
      trend: "up",
      icon: ShoppingCart,
      color: "text-blue-600",
      bgColor: "bg-blue-100",
    },
    {
      title: "Total Products",
      value: "342",
      change: "+3.1%",
      trend: "up",
      icon: Package,
      color: "text-purple-600",
      bgColor: "bg-purple-100",
    },
    {
      title: "Total Customers",
      value: "892",
      change: "-2.4%",
      trend: "down",
      icon: Users,
      color: "text-orange-600",
      bgColor: "bg-orange-100",
    },
  ];

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      {/* Header */}
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-2">Dashboard Overview</h1>
        <p className="text-gray-600">Track your store's performance and analytics</p>
      </div>

      {/* Time Range Selector */}
      <div className="mb-6 flex gap-2">
        {["24h", "7d", "30d", "90d", "1y"].map((range) => (
          <button
            key={range}
            onClick={() => setTimeRange(range)}
            className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
              timeRange === range
                ? "bg-blue-600 text-white"
                : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
            }`}
          >
            {range === "24h" ? "Today" : range === "7d" ? "7 Days" : range === "30d" ? "30 Days" : range === "90d" ? "90 Days" : "1 Year"}
          </button>
        ))}
      </div>

      {/* Stats Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {stats.map((stat, index) => {
          const Icon = stat.icon;
          return (
            <div key={index} className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-shadow">
              <div className="flex items-center justify-between mb-4">
                <div className={`${stat.bgColor} ${stat.color} p-3 rounded-lg`}>
                  <Icon className="w-6 h-6" />
                </div>
                <div className={`flex items-center gap-1 text-sm font-medium ${stat.trend === "up" ? "text-green-600" : "text-red-600"}`}>
                  {stat.trend === "up" ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
                  {stat.change}
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
            </div>
          );
        })}
      </div>

      {/* Charts Row 1 */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        {/* Sales Trend Chart */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Sales Trend</h2>
            <div className="flex items-center gap-2 text-sm text-green-600 font-medium">
              <TrendingUp className="w-4 h-4" />
              +15.3%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={salesData}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }}
              />
              <Area type="monotone" dataKey="sales" stroke="#3B82F6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        {/* Revenue by Section */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Section</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={revenueBySection}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="section" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }}
              />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      {/* Charts Row 2 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        {/* Product Category Distribution */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={categoryData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {categoryData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {categoryData.map((item, index) => (
              <div key={index} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }}></div>
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{item.value}</span>
              </div>
            ))}
          </div>
        </div>

        {/* Orders Overview */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Orders Overview</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={salesData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="date" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip
                contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }}
              />
              <Line type="monotone" dataKey="orders" stroke="#10B981" strokeWidth={2} dot={{ fill: "#10B981" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        {/* Stock Alerts */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Stock Alerts</h2>
          <div className="space-y-3">
            {stockAlerts.map((alert, index) => (
              <div key={index} className="p-3 border border-gray-200 rounded-lg">
                <div className="flex items-center justify-between mb-2">
                  <p className="font-medium text-gray-900 text-sm">{alert.product}</p>
                  <span
                    className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                      alert.status === "critical"
                        ? "bg-red-100 text-red-800"
                        : "bg-yellow-100 text-yellow-800"
                    }`}
                  >
                    {alert.status === "critical" ? "Critical" : "Low Stock"}
                  </span>
                </div>
                <p className="text-xs text-gray-600">{alert.section}</p>
                <p className="text-sm font-semibold text-gray-900 mt-1">{alert.stock} units left</p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Tables Row */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Top Products */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Top Products</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Product</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Section</th>
                  <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Sales</th>
                  <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Revenue</th>
                </tr>
              </thead>
              <tbody>
                {topProducts.map((product, index) => (
                  <tr key={product.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <div className="flex items-center gap-2">
                        <div className="w-8 h-8 bg-gray-200 rounded flex items-center justify-center text-xs font-semibold">
                          #{index + 1}
                        </div>
                        <span className="text-sm font-medium text-gray-900">{product.name}</span>
                      </div>
                    </td>
                    <td className="py-3 px-2">
                      <span className="text-sm text-gray-600">{product.section}</span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-sm font-medium text-gray-900">{product.sales}</span>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-sm font-semibold text-green-600">${product.revenue}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Recent Orders */}
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Recent Orders</h2>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Order ID</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Customer</th>
                  <th className="text-right py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Amount</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Status</th>
                </tr>
              </thead>
              <tbody>
                {recentOrders.map((order) => (
                  <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                    <td className="py-3 px-2">
                      <span className="text-sm font-medium text-blue-600">{order.id}</span>
                    </td>
                    <td className="py-3 px-2">
                      <div>
                        <p className="text-sm font-medium text-gray-900">{order.customer}</p>
                        <p className="text-xs text-gray-500">{order.time}</p>
                      </div>
                    </td>
                    <td className="py-3 px-2 text-right">
                      <span className="text-sm font-semibold text-gray-900">${order.amount}</span>
                    </td>
                    <td className="py-3 px-2">
                      <span
                        className={`px-2 py-1 text-xs font-semibold rounded-full ${
                          order.status === "Completed"
                            ? "bg-green-100 text-green-800"
                            : order.status === "Processing"
                            ? "bg-blue-100 text-blue-800"
                            : "bg-yellow-100 text-yellow-800"
                        }`}
                      >
                        {order.status}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
