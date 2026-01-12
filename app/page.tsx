"use client";

import { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  TrendingUp,
  DollarSign,
  ShoppingCart,
  Package,
  Users,
  ClipboardList,
  AlertCircle,
  CheckCircle,
  Clock,
  Loader2,
  Coffee,
  Flower2,
  BookOpen,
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
  ResponsiveContainer,
} from "recharts";
import { ordersApi } from "@/lib/api/orders";
import { productsApi } from "@/lib/api/products";
import { customersApi } from "@/lib/api/customers";
import type { Order, OrdersStatsResponse, OrderStatus } from "@/lib/types/order";
import type { Product } from "@/lib/types/product";
import { getProductName, formatSection as formatProductSection } from "@/lib/utils/product-helpers";
import { usePermissions } from "@/lib/rbac/hooks";
import { UserRole } from "@/lib/rbac/types";
import { SectionBreakdown } from "@/components/dashboard/section-breakdown";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { InventoryAlerts } from "@/components/dashboard/inventory-alerts";
import { TopProducts } from "@/components/dashboard/top-products";
import { QuickActions } from "@/components/dashboard/quick-actions";

import type { LucideIcon } from "lucide-react";

const currencyFormatter = new Intl.NumberFormat("en-PK", {
  maximumFractionDigits: 0,
});

type TimeRange = "24h" | "7d" | "30d" | "90d" | "1y";

const TIME_RANGE_OPTIONS: TimeRange[] = ["24h", "7d", "30d", "90d", "1y"];
const TIME_RANGE_LABELS: Record<TimeRange, string> = {
  "24h": "Today",
  "7d": "7 Days",
  "30d": "30 Days",
  "90d": "90 Days",
  "1y": "1 Year",
};
const TIME_RANGE_DAYS: Record<TimeRange, number> = {
  "24h": 1,
  "7d": 7,
  "30d": 30,
  "90d": 90,
  "1y": 365,
};

const SECTION_META: Record<
  string,
  {
    label: string;
    color: string;
    chartColor: string;
    icon: LucideIcon;
  }
> = {
  CAFE: {
    label: "Cafe",
    color: "bg-green-50 text-green-600 border-green-200",
    chartColor: "#16a34a",
    icon: Coffee,
  },
  FLOWERS: {
    label: "Flowers",
    color: "bg-pink-50 text-pink-600 border-pink-200",
    chartColor: "#ec4899",
    icon: Flower2,
  },
  BOOKS: {
    label: "Books",
    color: "bg-blue-50 text-blue-600 border-blue-200",
    chartColor: "#3b82f6",
    icon: BookOpen,
  },
};

interface SalesTrendPoint {
  date: string;
  label: string;
  orders: number;
  revenue: number;
}

interface CategoryDistributionPoint {
  name: string;
  value: number;
  color: string;
  label: string;
  [key: string]: string | number;
}

interface SectionCardData {
  name: string;
  sales: string;
  orders: number;
  products?: number;
  color?: string;
  icon?: LucideIcon;
}

interface DashboardOrderRow {
  id: string;
  orderNumber: string;
  customer: string;
  section: string;
  amount: string;
  status: string;
  time: string;
  href: string;
}

interface DashboardTopProduct {
  id: string;
  name: string;
  section: string;
  revenue: string;
  sales: number;
}

interface InventoryAlertItem {
  id: string;
  name: string;
  section: string;
  stock: number;
  status: "low" | "out";
}

interface DashboardMetrics {
  revenue: number;
  orders: number;
  avgOrderValue: number;
  products: number;
  customers: number;
}

interface DashboardData {
  metrics: DashboardMetrics;
  sectionCards: SectionCardData[];
  salesTrend: SalesTrendPoint[];
  categoryDistribution: CategoryDistributionPoint[];
  revenueBySection: { section: string; revenue: number; orders: number }[];
  recentOrders: DashboardOrderRow[];
  topProducts: DashboardTopProduct[];
  inventoryAlerts: InventoryAlertItem[];
}

interface StaffStats {
  pendingOrders: number;
  todaysOrders: number;
  processingOrders: number;
  completedToday: number;
}

const DEFAULT_DASHBOARD_DATA: DashboardData = {
  metrics: {
    revenue: 0,
    orders: 0,
    avgOrderValue: 0,
    products: 0,
    customers: 0,
  },
  sectionCards: [],
  salesTrend: [],
  categoryDistribution: [],
  revenueBySection: [],
  recentOrders: [],
  topProducts: [],
  inventoryAlerts: [],
};

const DEFAULT_STAFF_STATS: StaffStats = {
  pendingOrders: 0,
  todaysOrders: 0,
  processingOrders: 0,
  completedToday: 0,
};

function formatCurrency(value: number) {
  if (!Number.isFinite(value)) {
    return "Rs 0";
  }
  return `Rs ${currencyFormatter.format(Math.round(value))}`;
}

function formatRelativeTime(dateString?: string) {
  if (!dateString) return "";
  const date = new Date(dateString);
  if (Number.isNaN(date.getTime())) return "";
  const diff = Date.now() - date.getTime();
  const minutes = Math.floor(diff / (1000 * 60));
  if (minutes < 1) return "Just now";
  if (minutes < 60) return `${minutes} min ago`;
  const hours = Math.floor(minutes / 60);
  if (hours < 24) return `${hours} hr${hours > 1 ? "s" : ""} ago`;
  const days = Math.floor(hours / 24);
  return `${days} day${days > 1 ? "s" : ""} ago`;
}

function getDateRange(range: TimeRange) {
  const now = new Date();
  const days = TIME_RANGE_DAYS[range];
  const from = new Date(now.getTime() - days * 24 * 60 * 60 * 1000);
  return {
    dateFrom: from.toISOString(),
    dateTo: now.toISOString(),
  };
}

function buildSalesTrend(orders: Order[]): SalesTrendPoint[] {
  const daily = new Map<string, { label: string; orders: number; revenue: number }>();
  orders.forEach((order) => {
    const timestamp = order.createdAt || order.date;
    if (!timestamp) return;
    const date = new Date(timestamp);
    if (Number.isNaN(date.getTime())) return;
    const key = date.toISOString().slice(0, 10);
    const label = date.toLocaleDateString("en-US", { month: "short", day: "numeric" });
    const entry = daily.get(key) ?? { label, orders: 0, revenue: 0 };
    entry.orders += 1;
    entry.revenue += order.total ?? 0;
    daily.set(key, entry);
  });
  return Array.from(daily.entries())
    .sort(([a], [b]) => (a < b ? -1 : 1))
    .map(([date, entry]) => ({ date, label: entry.label, orders: entry.orders, revenue: entry.revenue }));
}

function getProductCountsBySection(products: Product[] = []) {
  return products.reduce<Record<string, number>>((acc, product) => {
    acc[product.section] = (acc[product.section] ?? 0) + 1;
    return acc;
  }, {});
}

function buildSectionCards(stats: OrdersStatsResponse | null, productCounts: Record<string, number>) {
  if (!stats?.bySection) return [];
  return Object.entries(stats.bySection).map(([section, entry]) => {
    const meta = SECTION_META[section] ?? {
      label: formatProductSection(section),
      color: "bg-gray-50 text-gray-600 border-gray-200",
      chartColor: "#9ca3af",
      icon: Package,
    };
    return {
      name: meta.label,
      sales: formatCurrency(entry.revenue ?? 0),
      orders: entry.orders ?? 0,
      products: productCounts[section],
      color: meta.color,
      icon: meta.icon,
    };
  });
}

function buildCategoryDistribution(
  stats: OrdersStatsResponse | null,
  productCounts: Record<string, number>
): CategoryDistributionPoint[] {
  if (stats?.bySection) {
    return Object.entries(stats.bySection).map(([section, entry]) => {
      const meta = SECTION_META[section] ?? {
        label: formatProductSection(section),
        chartColor: "#9ca3af",
      };
      return {
        name: meta.label,
        value: entry.revenue ?? 0,
        color: meta.chartColor,
        label: formatCurrency(entry.revenue ?? 0),
      };
    });
  }

  return Object.entries(productCounts).map(([section, count]) => {
    const meta = SECTION_META[section] ?? {
      label: formatProductSection(section),
      chartColor: "#9ca3af",
    };
    return {
      name: meta.label,
      value: count,
      color: meta.chartColor,
      label: `${count} products`,
    };
  });
}

function buildRevenueBySection(stats: OrdersStatsResponse | null) {
  if (!stats?.bySection) return [];
  return Object.entries(stats.bySection).map(([section, entry]) => ({
    section: SECTION_META[section]?.label ?? formatProductSection(section),
    revenue: entry.revenue ?? 0,
    orders: entry.orders ?? 0,
  }));
}

function buildTopProducts(orders: Order[]): DashboardTopProduct[] {
  const productsMap = new Map<
    string,
    { id: string; name: string; section: string; revenue: number; sales: number }
  >();

  orders.forEach((order) => {
    const sectionLabel = SECTION_META[order.section]?.label ?? formatProductSection(order.section);
    order.items.forEach((item) => {
      const key = item.productId || item.productName;
      const entry = productsMap.get(key) ?? {
        id: key,
        name: item.productName,
        section: sectionLabel,
        revenue: 0,
        sales: 0,
      };
      entry.revenue += item.total ?? item.price * item.quantity;
      entry.sales += item.quantity;
      productsMap.set(key, entry);
    });
  });

  return Array.from(productsMap.values())
    .sort((a, b) => b.revenue - a.revenue)
    .slice(0, 5)
    .map((product) => ({
      id: product.id,
      name: product.name,
      section: product.section,
      revenue: formatCurrency(product.revenue),
      sales: product.sales,
    }));
}

function buildRecentOrders(orders: Order[]): DashboardOrderRow[] {
  return orders.slice(0, 8).map((order) => ({
    id: order.id,
    orderNumber: order.orderNumber || order.id,
    customer: order.customer?.name || "Unknown customer",
    section: SECTION_META[order.section]?.label ?? formatProductSection(order.section),
    amount: order.totalFormatted || formatCurrency(order.total ?? 0),
    status: order.orderStatus || "PENDING",
    time: formatRelativeTime(order.createdAt || order.date),
    href: `/orders/${order.id}`,
  }));
}

function buildInventoryAlerts(products: Product[] = []): InventoryAlertItem[] {
  return products
    .map((product) => {
      const available = product.inventory?.available ?? product.stockQuantity ?? 0;
      if (available > 5) return null;
      return {
        id: product.id,
        name: getProductName(product),
        section: formatProductSection(product.section),
        stock: available,
        status: available <= 0 ? "out" : "low",
      };
    })
    .filter((item): item is InventoryAlertItem => Boolean(item))
    .sort((a, b) => a.stock - b.stock)
    .slice(0, 4);
}

function computeTrendPercentage(points: SalesTrendPoint[]) {
  if (points.length < 2) return 0;
  const mid = Math.floor(points.length / 2);
  if (mid === 0) return 0;
  const sumRevenue = (data: SalesTrendPoint[]) => data.reduce((sum, point) => sum + point.revenue, 0);
  const firstHalf = sumRevenue(points.slice(0, mid));
  const secondHalf = sumRevenue(points.slice(mid));
  if (firstHalf === 0) return 0;
  return ((secondHalf - firstHalf) / firstHalf) * 100;
}

function isSameDay(dateInput?: string, compareDate: Date = new Date()) {
  if (!dateInput) return false;
  const date = new Date(dateInput);
  if (Number.isNaN(date.getTime())) return false;
  return (
    date.getDate() === compareDate.getDate() &&
    date.getMonth() === compareDate.getMonth() &&
    date.getFullYear() === compareDate.getFullYear()
  );
}

const PROCESSING_STATUSES: OrderStatus[] = ["CONFIRMED", "PREPARING", "READY", "OUT_FOR_DELIVERY"];

function calculateStaffStats(stats: OrdersStatsResponse | null, orders: Order[]): StaffStats {
  const pendingOrders = stats?.orderStatus?.PENDING ?? 0;
  const processingOrders = PROCESSING_STATUSES.reduce(
    (total, status) => total + (stats?.orderStatus?.[status] ?? 0),
    0
  );
  const today = new Date();
  const todaysOrders = orders.filter((order) => isSameDay(order.createdAt || order.date, today)).length;
  const completedToday = orders.filter(
    (order) => order.orderStatus === "DELIVERED" && isSameDay(order.updatedAt || order.createdAt || order.date, today)
  ).length;

  return {
    pendingOrders,
    todaysOrders,
    processingOrders,
    completedToday,
  };
}

export default function HomePage() {
  const { role } = usePermissions();
  const [timeRange, setTimeRange] = useState<TimeRange>("7d");
  const [dashboardData, setDashboardData] = useState<DashboardData>(DEFAULT_DASHBOARD_DATA);
  const [staffStats, setStaffStats] = useState<StaffStats>(DEFAULT_STAFF_STATS);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    let isMounted = true;
    const fetchData = async () => {
      setIsLoading(true);
      const range = getDateRange(timeRange);
      try {
        const [statsRes, ordersRes, productsRes, customersRes] = await Promise.allSettled([
          ordersApi.getStats(range),
          ordersApi.getOrders({
            page: 1,
            limit: 50,
            sortBy: "createdAt",
            sortOrder: "desc",
            dateFrom: range.dateFrom,
            dateTo: range.dateTo,
          }),
          productsApi.getProducts({ page: 1, limit: 100, sortBy: "createdAt", sortOrder: "desc" }),
          customersApi.getCustomers({ page: 1, limit: 1 }),
        ]);

        if (!isMounted) return;

        const errors: string[] = [];

        const statsData = statsRes.status === "fulfilled" && statsRes.value.success ? statsRes.value.data ?? null : null;
        if (statsRes.status === "rejected" || !statsRes.value?.success) {
          errors.push("Unable to load order stats.");
        }

        const ordersList =
          ordersRes.status === "fulfilled" && ordersRes.value.success ? ordersRes.value.data?.orders ?? [] : [];
        if (ordersRes.status === "rejected" || !ordersRes.value?.success) {
          errors.push("Unable to load orders.");
        }

        const productItems =
          productsRes.status === "fulfilled" && productsRes.value.success
            ? productsRes.value.data?.items ?? []
            : [];
        if (productsRes.status === "rejected" || !productsRes.value?.success) {
          errors.push("Unable to load products.");
        }

        let productsTotal = productItems.length;
        if (productsRes.status === "fulfilled" && productsRes.value.pagination?.totalItems !== undefined) {
          productsTotal = productsRes.value.pagination.totalItems;
        }

        let customersTotal = 0;
        if (customersRes.status === "fulfilled" && customersRes.value.success) {
          const pagination = customersRes.value.data?.pagination || customersRes.value.pagination;
          if (pagination) {
            customersTotal = ('total' in pagination ? pagination.total : pagination.totalItems) ?? 0;
          } else {
            customersTotal = customersRes.value.data?.customers?.length ?? 0;
          }
        } else {
          errors.push("Unable to load customers.");
        }

        const productCounts = getProductCountsBySection(productItems);
        const sectionCards = buildSectionCards(statsData ?? null, productCounts);
        const salesTrend = buildSalesTrend(ordersList);
        const categoryDistribution = buildCategoryDistribution(statsData ?? null, productCounts);
        const revenueBySection = buildRevenueBySection(statsData ?? null);
        const topProducts = buildTopProducts(ordersList);
        const recentOrders = buildRecentOrders(ordersList);
        const inventoryAlerts = buildInventoryAlerts(productItems);

        setDashboardData({
          metrics: {
            revenue: statsData?.overview.totalRevenue ?? 0,
            orders: statsData?.overview.totalOrders ?? ordersList.length,
            avgOrderValue: statsData?.overview.averageOrderValue ?? 0,
            products: productsTotal,
            customers: customersTotal,
          },
          sectionCards,
          salesTrend,
          categoryDistribution,
          revenueBySection,
          recentOrders,
          topProducts,
          inventoryAlerts,
        });

        setStaffStats(calculateStaffStats(statsData ?? null, ordersList));

        setError(errors.length ? errors.join(" ") : null);
      } catch (err) {
        if (!isMounted) return;
        const message = err instanceof Error ? err.message : "Unable to load dashboard.";
        setError(message);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchData();

    return () => {
      isMounted = false;
    };
  }, [timeRange]);

  const salesGrowth = useMemo(() => computeTrendPercentage(dashboardData.salesTrend), [dashboardData.salesTrend]);

  const statsCards = [
    {
      title: "Total Revenue",
      value: formatCurrency(dashboardData.metrics.revenue),
      subtext: dashboardData.metrics.avgOrderValue
        ? `Avg order ${formatCurrency(dashboardData.metrics.avgOrderValue)}`
        : undefined,
      icon: DollarSign,
    },
    {
      title: "Total Orders",
      value: dashboardData.metrics.orders.toLocaleString(),
      subtext: `${dashboardData.salesTrend.at(-1)?.orders ?? 0} orders in this range`,
      icon: ShoppingCart,
    },
    {
      title: "Products",
      value: dashboardData.metrics.products.toLocaleString(),
      subtext: "Catalog size",
      icon: Package,
    },
    {
      title: "Customers",
      value: dashboardData.metrics.customers.toLocaleString(),
      subtext: "All-time",
      icon: Users,
    },
  ];

  if (role === UserRole.STAFF) {
    return (
      <StaffDashboard
        orders={dashboardData.recentOrders}
        inventoryAlerts={dashboardData.inventoryAlerts}
        stats={staffStats}
        isLoading={isLoading}
      />
    );
  }

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-6 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold text-gray-900 mb-1">Dashboard Overview</h1>
          <p className="text-gray-600">Track your store's performance and analytics</p>
          {error && (
            <div className="mt-3 rounded-md border border-red-100 bg-red-50 px-3 py-2 text-sm text-red-700">
              {error}
            </div>
          )}
        </div>
        <div className="flex flex-wrap items-center gap-2">
          {TIME_RANGE_OPTIONS.map((range) => (
            <button
              key={range}
              onClick={() => setTimeRange(range)}
              className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${
                timeRange === range
                  ? "bg-blue-600 text-white"
                  : "bg-white text-gray-700 hover:bg-gray-100 border border-gray-200"
              }`}
            >
              {TIME_RANGE_LABELS[range]}
            </button>
          ))}
          {isLoading && (
            <div className="flex items-center gap-2 text-sm text-gray-500">
              <Loader2 className="w-4 h-4 animate-spin" />
              Refreshing data...
            </div>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {statsCards.map((stat) => {
          const Icon = stat.icon;
          return (
            <div key={stat.title} className="bg-white rounded-lg border border-gray-200 p-6">
              <div className="flex items-center justify-between mb-4">
                <div className="p-3 rounded-lg bg-gray-50">
                  <Icon className="w-6 h-6 text-gray-500" />
                </div>
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              {stat.subtext && <p className="text-sm text-gray-500 mt-1">{stat.subtext}</p>}
            </div>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Sales Trend</h2>
            <div
              className={`flex items-center gap-2 text-sm font-medium ${
                salesGrowth >= 0 ? "text-green-600" : "text-red-600"
              }`}
            >
              <TrendingUp className="w-4 h-4" />
              {salesGrowth >= 0 ? "+" : ""}
              {salesGrowth.toFixed(1)}%
            </div>
          </div>
          <ResponsiveContainer width="100%" height={300}>
            <AreaChart data={dashboardData.salesTrend}>
              <defs>
                <linearGradient id="colorSales" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="5%" stopColor="#3B82F6" stopOpacity={0.3} />
                  <stop offset="95%" stopColor="#3B82F6" stopOpacity={0} />
                </linearGradient>
              </defs>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
              <Area type="monotone" dataKey="revenue" stroke="#3B82F6" fillOpacity={1} fill="url(#colorSales)" strokeWidth={2} />
            </AreaChart>
          </ResponsiveContainer>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Revenue by Section</h2>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={dashboardData.revenueBySection}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="section" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
              <Bar dataKey="revenue" fill="#3B82F6" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Product Distribution</h2>
          <ResponsiveContainer width="100%" height={250}>
            <PieChart>
              <Pie
                data={dashboardData.categoryDistribution}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent = 0 }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {dashboardData.categoryDistribution.map((entry) => (
                  <Cell key={entry.name} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
          <div className="mt-4 space-y-2">
            {dashboardData.categoryDistribution.map((item) => (
              <div key={item.name} className="flex items-center justify-between text-sm">
                <div className="flex items-center gap-2">
                  <div className="w-3 h-3 rounded-full" style={{ backgroundColor: item.color }} />
                  <span className="text-gray-700">{item.name}</span>
                </div>
                <span className="font-semibold text-gray-900">{item.label}</span>
              </div>
            ))}
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <h2 className="text-lg font-semibold text-gray-900 mb-4">Orders Overview</h2>
          <ResponsiveContainer width="100%" height={250}>
            <LineChart data={dashboardData.salesTrend}>
              <CartesianGrid strokeDasharray="3 3" stroke="#f0f0f0" />
              <XAxis dataKey="label" stroke="#888" fontSize={12} />
              <YAxis stroke="#888" fontSize={12} />
              <Tooltip contentStyle={{ backgroundColor: "#fff", border: "1px solid #e5e7eb", borderRadius: "8px" }} />
              <Line type="monotone" dataKey="orders" stroke="#10B981" strokeWidth={2} dot={{ fill: "#10B981" }} />
            </LineChart>
          </ResponsiveContainer>
        </div>

        <QuickActions />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
        <div className="lg:col-span-2">
          <SectionBreakdown sections={dashboardData.sectionCards} isLoading={isLoading} />
        </div>
        <InventoryAlerts items={dashboardData.inventoryAlerts} isLoading={isLoading} />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <TopProducts products={dashboardData.topProducts} isLoading={isLoading} />
        <RecentOrders orders={dashboardData.recentOrders} isLoading={isLoading} />
      </div>
    </div>
  );
}

interface StaffDashboardProps {
  orders: DashboardOrderRow[];
  inventoryAlerts: InventoryAlertItem[];
  stats: StaffStats;
  isLoading: boolean;
}

function StaffDashboard({ orders, inventoryAlerts, stats, isLoading }: StaffDashboardProps) {
  const quickStats = [
    {
      title: "Pending Orders",
      value: stats.pendingOrders,
      subtitle: "Need attention",
      icon: Clock,
      color: "bg-orange-100 text-orange-600",
      link: "/orders?status=pending",
    },
    {
      title: "Today's Orders",
      value: stats.todaysOrders,
      subtitle: "Placed today",
      icon: ShoppingCart,
      color: "bg-blue-100 text-blue-600",
      link: "/orders",
    },
    {
      title: "Processing",
      value: stats.processingOrders,
      subtitle: "In progress",
      icon: ClipboardList,
      color: "bg-purple-100 text-purple-600",
      link: "/orders?status=processing",
    },
    {
      title: "Completed Today",
      value: stats.completedToday,
      subtitle: "Delivered",
      icon: CheckCircle,
      color: "bg-green-100 text-green-600",
      link: "/orders?status=completed",
    },
  ];

  const statusClasses: Record<string, string> = {
    delivered: "bg-green-100 text-green-800",
    completed: "bg-green-100 text-green-800",
    processing: "bg-blue-100 text-blue-800",
    pending: "bg-yellow-100 text-yellow-800",
    confirmed: "bg-blue-100 text-blue-800",
    preparing: "bg-indigo-100 text-indigo-800",
    ready: "bg-purple-100 text-purple-800",
    out_for_delivery: "bg-teal-100 text-teal-800",
    cancelled: "bg-red-100 text-red-800",
  };

  const formatStatusLabel = (status: string) =>
    status
      .toLowerCase()
      .replace(/_/g, " ")
      .replace(/\b\w/g, (char) => char.toUpperCase());

  const tableOrders = orders.slice(0, 6);

  return (
    <div className="min-h-screen bg-gray-50 p-6">
      <div className="mb-6">
        <h1 className="text-3xl font-bold text-gray-900 mb-1">Welcome Back!</h1>
        <p className="text-gray-600">Here's what's happening with your tasks today</p>
        {isLoading && (
          <div className="flex items-center gap-2 text-sm text-gray-500 mt-2">
            <Loader2 className="w-4 h-4 animate-spin" />
            Loading dashboard...
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6 mb-6">
        {quickStats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Link
              key={stat.title}
              href={stat.link}
              className="bg-white rounded-lg border border-gray-200 p-6 hover:shadow-lg transition-all hover:border-gray-300"
            >
              <div className={`w-12 h-12 rounded-lg flex items-center justify-center mb-4 ${stat.color}`}>
                <Icon className="w-6 h-6" />
              </div>
              <h3 className="text-gray-600 text-sm font-medium mb-1">{stat.title}</h3>
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <p className="text-sm text-gray-500">{stat.subtitle}</p>
            </Link>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Recent Orders</h2>
            <Link href="/orders" className="text-sm text-blue-600 hover:text-blue-700 font-medium">
              View all →
            </Link>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full">
              <thead>
                <tr className="border-b border-gray-200">
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Order</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Customer</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Status</th>
                  <th className="text-left py-3 px-2 text-xs font-semibold text-gray-600 uppercase">Time</th>
                </tr>
              </thead>
              <tbody>
                {isLoading && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-sm text-gray-500">
                      Loading orders...
                    </td>
                  </tr>
                )}
                {!isLoading && tableOrders.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-4 text-center text-sm text-gray-500">
                      No recent orders
                    </td>
                  </tr>
                )}
                {!isLoading &&
                  tableOrders.map((order) => (
                    <tr key={order.id} className="border-b border-gray-100 hover:bg-gray-50">
                      <td className="py-3 px-2">
                        <Link href={order.href} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                          {order.orderNumber}
                        </Link>
                      </td>
                      <td className="py-3 px-2 text-sm text-gray-900">{order.customer}</td>
                      <td className="py-3 px-2">
                        <span
                          className={`px-2 py-1 text-xs font-semibold rounded-full ${
                            statusClasses[(order.status || "").toLowerCase()] ?? "bg-gray-100 text-gray-700"
                          }`}
                        >
                          {formatStatusLabel(order.status)}
                        </span>
                      </td>
                      <td className="py-3 px-2 text-sm text-gray-600">{order.time}</td>
                    </tr>
                  ))}
              </tbody>
            </table>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-lg font-semibold text-gray-900">Stock Alerts</h2>
            <AlertCircle className="w-5 h-5 text-orange-500" />
          </div>
          {isLoading && <p className="text-sm text-gray-500">Checking inventory...</p>}
          {!isLoading && inventoryAlerts.length === 0 && (
            <p className="text-sm text-gray-500">No inventory alerts</p>
          )}
          {!isLoading && inventoryAlerts.length > 0 && (
            <div className="space-y-3">
              {inventoryAlerts.map((alert) => (
                <div key={alert.id} className="p-3 border border-gray-200 rounded-lg hover:bg-gray-50">
                  <div className="flex items-center justify-between mb-1">
                    <p className="font-medium text-gray-900 text-sm">{alert.name}</p>
                    <span
                      className={`px-2 py-0.5 text-xs font-semibold rounded-full ${
                        alert.status === "out" ? "bg-red-100 text-red-800" : "bg-yellow-100 text-yellow-800"
                      }`}
                    >
                      {alert.status === "out" ? "Out" : "Low"}
                    </span>
                  </div>
                  <p className="text-xs text-gray-600">{alert.section}</p>
                  <p className="text-sm font-semibold text-gray-900">{alert.stock} units left</p>
                </div>
              ))}
            </div>
          )}
          <Link
            href="/products"
            className="mt-4 block text-center py-2 px-4 bg-gray-100 hover:bg-gray-200 text-gray-700 rounded-lg text-sm font-medium"
          >
            View All Products
          </Link>
        </div>
      </div>

      <div className="mt-6 bg-white rounded-lg border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h2>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          <Link
            href="/orders?status=pending"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="bg-blue-100 text-blue-600 p-3 rounded-lg">
              <ClipboardList className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">Process Orders</p>
              <p className="text-sm text-gray-600">Update order statuses</p>
            </div>
          </Link>
          <Link
            href="/products"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="bg-purple-100 text-purple-600 p-3 rounded-lg">
              <Package className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">View Products</p>
              <p className="text-sm text-gray-600">Browse inventory</p>
            </div>
          </Link>
          <Link
            href="/settings"
            className="flex items-center gap-3 p-4 border border-gray-200 rounded-lg hover:bg-gray-50"
          >
            <div className="bg-green-100 text-green-600 p-3 rounded-lg">
              <Users className="w-5 h-5" />
            </div>
            <div>
              <p className="font-medium text-gray-900">My Profile</p>
              <p className="text-sm text-gray-600">Update your settings</p>
            </div>
          </Link>
        </div>
      </div>
    </div>
  );
}
