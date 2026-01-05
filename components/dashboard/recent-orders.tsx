"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

interface RecentOrder {
  id: string;
  orderNumber: string;
  customer: string;
  section?: string;
  amount: string;
  status: string;
  time: string;
  href?: string;
}

const DEFAULT_RECENT_ORDERS: RecentOrder[] = [
  {
    id: "#1034",
    orderNumber: "#1034",
    customer: "Sarah Johnson",
    section: "Cafe",
    amount: "Rs 4,500",
    status: "Completed",
    time: "2 min ago",
  },
  {
    id: "#1033",
    orderNumber: "#1033",
    customer: "Mike Chen",
    section: "Flowers",
    amount: "Rs 12,800",
    status: "Processing",
    time: "15 min ago",
  },
  {
    id: "#1032",
    orderNumber: "#1032",
    customer: "Emma Davis",
    section: "Books",
    amount: "Rs 6,750",
    status: "Completed",
    time: "1 hour ago",
  },
  {
    id: "#1031",
    orderNumber: "#1031",
    customer: "John Smith",
    section: "Cafe",
    amount: "Rs 3,200",
    status: "Pending",
    time: "2 hours ago",
  },
  {
    id: "#1030",
    orderNumber: "#1030",
    customer: "Lisa Anderson",
    section: "Flowers",
    amount: "Rs 9,500",
    status: "Completed",
    time: "3 hours ago",
  },
];

interface RecentOrdersProps {
  orders?: RecentOrder[];
  isLoading?: boolean;
  title?: string;
  actionHref?: string;
}

const statusColors: Record<string, string> = {
  completed: "bg-green-50 text-green-700 border-green-200",
  delivered: "bg-green-50 text-green-700 border-green-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  confirmed: "bg-blue-50 text-blue-700 border-blue-200",
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
  preparing: "bg-indigo-50 text-indigo-700 border-indigo-200",
  ready: "bg-purple-50 text-purple-700 border-purple-200",
  out_for_delivery: "bg-teal-50 text-teal-700 border-teal-200",
  cancelled: "bg-red-50 text-red-700 border-red-200",
};

const formatStatus = (status: string) =>
  status
    .toLowerCase()
    .replace(/_/g, " ")
    .replace(/\b\w/g, (char) => char.toUpperCase());

export function RecentOrders({
  orders = DEFAULT_RECENT_ORDERS,
  isLoading = false,
  title = "Recent Orders",
  actionHref = "/orders",
}: RecentOrdersProps) {
  const renderSkeleton = () => (
    <div className="divide-y divide-gray-200 animate-pulse">
      {[0, 1, 2].map((idx) => (
        <div key={idx} className="p-4">
          <div className="flex items-center justify-between">
            <div className="flex-1 space-y-2">
              <div className="h-4 w-24 bg-gray-100 rounded" />
              <div className="h-3 w-32 bg-gray-100 rounded" />
            </div>
            <div className="h-4 w-16 bg-gray-100 rounded" />
          </div>
        </div>
      ))}
    </div>
  );

  const renderStatusTag = (status: string) => {
    const normalized = status.toLowerCase();
    const styles = statusColors[normalized] || "bg-gray-50 text-gray-600 border-gray-200";
    return (
      <span className={`px-2 py-0.5 text-xs font-medium rounded-full border ${styles}`}>
        {formatStatus(status)}
      </span>
    );
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">{title}</h3>
        <Link href={actionHref} className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1">
          View all
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
      {isLoading && renderSkeleton()}
      {!isLoading && orders.length === 0 && (
        <p className="text-sm text-gray-500 text-center py-6">No recent orders found</p>
      )}
      {!isLoading && orders.length > 0 && (
        <div className="divide-y divide-gray-200">
          {orders.map((order) => (
            <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-2 mb-1">
                    {order.href ? (
                      <Link href={order.href} className="text-sm font-medium text-blue-600 hover:text-blue-700">
                        {order.orderNumber}
                      </Link>
                    ) : (
                      <span className="text-sm font-medium text-gray-900">{order.orderNumber}</span>
                    )}
                    {renderStatusTag(order.status)}
                  </div>
                  <p className="text-sm text-gray-600">{order.customer}</p>
                  <p className="text-xs text-gray-500 mt-0.5">
                    {order.section ? `${order.section} • ${order.time}` : order.time}
                  </p>
                </div>
                <div className="text-right">
                  <p className="text-sm font-semibold text-gray-900">{order.amount}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
