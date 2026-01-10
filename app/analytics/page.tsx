"use client";

import { useState } from "react";
import {
  DollarSign,
  ShoppingCart,
  Users,
  TrendingUp,
  Calendar,
  Download,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  revenueData,
  sectionPerformance,
  topProducts,
  customerMetrics,
  hourlyTraffic,
} from "@/lib/analytics-data";
import { RevenueChart } from "@/components/analytics/revenue-chart";
import { SectionPerformanceChart } from "@/components/analytics/section-performance-chart";
import { CustomerMetricsChart } from "@/components/analytics/customer-metrics-chart";
import { HourlyTrafficChart } from "@/components/analytics/hourly-traffic-chart";
import { TopProductsTable } from "@/components/analytics/top-products-table";

export default function AnalyticsPage() {
  const [dateRange, setDateRange] = useState("30days");
  const toast = useToast();

  // Calculate key metrics
  const totalRevenue = revenueData.reduce((sum, day) => sum + day.revenue, 0);
  const totalOrders = revenueData.reduce((sum, day) => sum + day.orders, 0);
  const avgOrderValue = totalRevenue / totalOrders;
  const totalCustomers = customerMetrics.reduce(
    (sum, week) => sum + week.newCustomers + week.returningCustomers,
    0
  );

  // Calculate growth rates (comparing last 15 days vs previous 15 days)
  const midPoint = Math.floor(revenueData.length / 2);
  const firstHalf = revenueData.slice(0, midPoint);
  const secondHalf = revenueData.slice(midPoint);

  const firstHalfRevenue = firstHalf.reduce((sum, day) => sum + day.revenue, 0);
  const secondHalfRevenue = secondHalf.reduce((sum, day) => sum + day.revenue, 0);
  const revenueGrowth = ((secondHalfRevenue - firstHalfRevenue) / firstHalfRevenue) * 100;

  const firstHalfOrders = firstHalf.reduce((sum, day) => sum + day.orders, 0);
  const secondHalfOrders = secondHalf.reduce((sum, day) => sum + day.orders, 0);
  const ordersGrowth = ((secondHalfOrders - firstHalfOrders) / firstHalfOrders) * 100;

  const handleExport = () => {
    // Generate comprehensive analytics report as CSV
    const timestamp = new Date().toISOString().split("T")[0];

    // Create CSV sections
    const sections = [];

    // Overview Section
    sections.push("ANALYTICS REPORT");
    sections.push(`Generated on: ${new Date().toLocaleDateString()}`);
    sections.push(`Date Range: ${dateRange}`);
    sections.push("");

    // Key Metrics
    sections.push("KEY METRICS");
    sections.push("Metric,Value");
    sections.push(`Total Revenue,Rs ${totalRevenue.toLocaleString()}`);
    sections.push(`Total Orders,${totalOrders}`);
    sections.push(`Average Order Value,Rs ${Math.round(avgOrderValue).toLocaleString()}`);
    sections.push(`Total Customers,${totalCustomers}`);
    sections.push(`Revenue Growth,${revenueGrowth.toFixed(1)}%`);
    sections.push(`Orders Growth,${ordersGrowth.toFixed(1)}%`);
    sections.push("");

    // Daily Revenue Data
    sections.push("DAILY REVENUE DATA");
    sections.push("Date,Revenue,Orders");
    revenueData.forEach(day => {
      sections.push(`${day.date},${day.revenue},${day.orders}`);
    });
    sections.push("");

    // Section Performance
    sections.push("SECTION PERFORMANCE");
    sections.push("Section,Revenue,Orders,Customers,Avg Order Value");
    sectionPerformance.forEach(section => {
      sections.push(`${section.name},${section.revenue},${section.orders},${section.customers},${section.avgOrderValue}`);
    });
    sections.push("");

    // Top Products
    sections.push("TOP PRODUCTS");
    sections.push("Product,Section,Revenue,Quantity,Growth Rate");
    topProducts.forEach(product => {
      sections.push(`"${product.name}",${product.section},${product.revenue},${product.quantity},${product.growthRate}%`);
    });
    sections.push("");

    // Customer Metrics
    sections.push("CUSTOMER METRICS");
    sections.push("Period,New Customers,Returning Customers,Total Orders");
    customerMetrics.forEach(metric => {
      sections.push(`${metric.date},${metric.newCustomers},${metric.returningCustomers},${metric.totalOrders}`);
    });
    sections.push("");

    // Hourly Traffic
    sections.push("HOURLY TRAFFIC PATTERN");
    sections.push("Hour,Orders,Revenue");
    hourlyTraffic.forEach(hour => {
      sections.push(`${hour.hour},${hour.orders},${hour.revenue}`);
    });

    const csvContent = sections.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `analytics-report-${timestamp}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast.success("Analytics report exported successfully!");
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Analytics</h1>
          <p className="text-sm text-gray-600 mt-1">
            Track your store&rsquo;s performance and insights
          </p>
        </div>
        <div className="flex items-center gap-3">
          <select
            value={dateRange}
            onChange={(e) => setDateRange(e.target.value)}
            className="px-4 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="7days">Last 7 days</option>
            <option value="30days">Last 30 days</option>
            <option value="90days">Last 90 days</option>
            <option value="12months">Last 12 months</option>
          </select>
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export Report
          </Button>
        </div>
      </div>

      {/* Key Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-blue-50 rounded-lg">
              <DollarSign className="w-6 h-6 text-blue-600" strokeWidth={1.5} />
            </div>
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                revenueGrowth >= 0
                  ? "bg-green-50 text-green-700"
                  : "bg-red-50 text-red-700"
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              {revenueGrowth > 0 ? "+" : ""}
              {revenueGrowth.toFixed(1)}%
            </div>
          </div>
          <p className="text-sm text-gray-600">Total Revenue</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            Rs {totalRevenue.toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-green-50 rounded-lg">
              <ShoppingCart className="w-6 h-6 text-green-600" strokeWidth={1.5} />
            </div>
            <div
              className={`flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium ${
                ordersGrowth >= 0 ? "bg-green-50 text-green-700" : "bg-red-50 text-red-700"
              }`}
            >
              <TrendingUp className="w-3 h-3" />
              {ordersGrowth > 0 ? "+" : ""}
              {ordersGrowth.toFixed(1)}%
            </div>
          </div>
          <p className="text-sm text-gray-600">Total Orders</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">{totalOrders}</p>
          <p className="text-xs text-gray-500 mt-2">Last 30 days</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-purple-50 rounded-lg">
              <Users className="w-6 h-6 text-purple-600" strokeWidth={1.5} />
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-blue-50 text-blue-700">
              <Calendar className="w-3 h-3" />
              4 weeks
            </div>
          </div>
          <p className="text-sm text-gray-600">Total Customers</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">{totalCustomers}</p>
          <p className="text-xs text-gray-500 mt-2">New and returning</p>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between mb-3">
            <div className="p-3 bg-orange-50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-orange-600" strokeWidth={1.5} />
            </div>
            <div className="flex items-center gap-1 px-2 py-1 rounded-full text-xs font-medium bg-green-50 text-green-700">
              <TrendingUp className="w-3 h-3" />
              Healthy
            </div>
          </div>
          <p className="text-sm text-gray-600">Avg. Order Value</p>
          <p className="text-2xl font-semibold text-gray-900 mt-1">
            Rs {Math.round(avgOrderValue).toLocaleString()}
          </p>
          <p className="text-xs text-gray-500 mt-2">Per transaction</p>
        </div>
      </div>

      {/* Revenue Trend Chart */}
      <RevenueChart data={revenueData} />

      {/* Section Performance & Customer Metrics */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <SectionPerformanceChart data={sectionPerformance} />
        <CustomerMetricsChart data={customerMetrics} />
      </div>

      {/* Hourly Traffic Chart */}
      <HourlyTrafficChart data={hourlyTraffic} />

      {/* Top Products Table */}
      <TopProductsTable products={topProducts} />

      {/* Section Breakdown Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {sectionPerformance.map((section) => (
          <div
            key={section.name}
            className="bg-white rounded-lg border border-gray-200 p-5"
          >
            <h3 className="text-lg font-semibold text-gray-900 mb-4">{section.name}</h3>
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Revenue</span>
                <span className="text-sm font-semibold text-gray-900">
                  Rs {section.revenue.toLocaleString()}
                </span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Orders</span>
                <span className="text-sm font-semibold text-gray-900">{section.orders}</span>
              </div>
              <div className="flex items-center justify-between">
                <span className="text-sm text-gray-600">Customers</span>
                <span className="text-sm font-semibold text-gray-900">{section.customers}</span>
              </div>
              <div className="flex items-center justify-between pt-3 border-t border-gray-200">
                <span className="text-sm text-gray-600">Avg. Order Value</span>
                <span className="text-sm font-bold text-blue-600">
                  Rs {section.avgOrderValue}
                </span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Insights */}
      <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg border border-blue-100 p-6">
        <h3 className="text-lg font-semibold text-gray-900 mb-4">Key Insights</h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-green-50 rounded-lg">
                <TrendingUp className="w-5 h-5 text-green-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Peak Sales Hour</p>
                <p className="text-xs text-gray-600 mt-1">
                  Your busiest time is 6 PM with an average of 30 orders per hour
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-purple-50 rounded-lg">
                <Users className="w-5 h-5 text-purple-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Customer Retention</p>
                <p className="text-xs text-gray-600 mt-1">
                  72% of your customers are returning, showing strong loyalty
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <DollarSign className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Top Section</p>
                <p className="text-xs text-gray-600 mt-1">
                  Cafe section generates 47% of total revenue with highest volume
                </p>
              </div>
            </div>
          </div>
          <div className="bg-white rounded-lg p-4">
            <div className="flex items-start gap-3">
              <div className="p-2 bg-orange-50 rounded-lg">
                <ShoppingCart className="w-5 h-5 text-orange-600" />
              </div>
              <div>
                <p className="text-sm font-medium text-gray-900">Growth Trend</p>
                <p className="text-xs text-gray-600 mt-1">
                  Revenue increased by {revenueGrowth.toFixed(1)}% in the last 15 days
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
