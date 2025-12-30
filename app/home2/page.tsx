import { DollarSign, ShoppingCart, Package, Users, Calendar } from "lucide-react";
import { StatsCard } from "@/components/dashboard/stats-card";
import { SectionBreakdown } from "@/components/dashboard/section-breakdown";
import { RecentOrders } from "@/components/dashboard/recent-orders";
import { QuickActions } from "@/components/dashboard/quick-actions";
import { InventoryAlerts } from "@/components/dashboard/inventory-alerts";
import { TopProducts } from "@/components/dashboard/top-products";

export default function Home() {
  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Dashboard</h1>
          <p className="text-sm text-gray-600 mt-1">
            Welcome back! Here&rsquo;s what&rsquo;s happening with your store today.
          </p>
        </div>
        <div className="flex items-center gap-2 px-3 py-2 bg-white border border-gray-200 rounded-lg text-sm text-gray-700">
          <Calendar className="w-4 h-4" strokeWidth={1.5} />
          <span>Last 7 days</span>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatsCard
          title="Total Revenue"
          value="Rs 525,000"
          change={{ value: "12.5%", isPositive: true }}
          icon={DollarSign}
        />
        <StatsCard
          title="Orders"
          value="98"
          change={{ value: "8.2%", isPositive: true }}
          icon={ShoppingCart}
        />
        <StatsCard
          title="Products"
          value="88"
          change={{ value: "2.4%", isPositive: false }}
          icon={Package}
        />
        <StatsCard
          title="Customers"
          value="234"
          change={{ value: "15.3%", isPositive: true }}
          icon={Users}
        />
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column - 2/3 width */}
        <div className="lg:col-span-2 space-y-6">
          {/* Section Performance */}
          <SectionBreakdown />

          {/* Recent Orders */}
          <RecentOrders />
        </div>

        {/* Right Column - 1/3 width */}
        <div className="space-y-6">
          {/* Quick Actions */}
          <QuickActions />

          {/* Inventory Alerts */}
          <InventoryAlerts />

          {/* Top Products */}
          <TopProducts />
        </div>
      </div>
    </div>
  );
}
