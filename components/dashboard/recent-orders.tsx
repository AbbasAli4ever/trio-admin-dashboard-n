"use client";

import Link from "next/link";
import { ExternalLink } from "lucide-react";

interface Order {
  id: string;
  customer: string;
  section: "Cafe" | "Flowers" | "Books";
  amount: string;
  status: "pending" | "completed" | "processing";
  time: string;
}

const recentOrders: Order[] = [
  {
    id: "#1034",
    customer: "Sarah Johnson",
    section: "Cafe",
    amount: "Rs 4,500",
    status: "completed",
    time: "2 min ago",
  },
  {
    id: "#1033",
    customer: "Mike Chen",
    section: "Flowers",
    amount: "Rs 12,800",
    status: "processing",
    time: "15 min ago",
  },
  {
    id: "#1032",
    customer: "Emma Davis",
    section: "Books",
    amount: "Rs 6,750",
    status: "completed",
    time: "1 hour ago",
  },
  {
    id: "#1031",
    customer: "John Smith",
    section: "Cafe",
    amount: "Rs 3,200",
    status: "pending",
    time: "2 hours ago",
  },
  {
    id: "#1030",
    customer: "Lisa Anderson",
    section: "Flowers",
    amount: "Rs 9,500",
    status: "completed",
    time: "3 hours ago",
  },
];

const statusColors = {
  completed: "bg-green-50 text-green-700 border-green-200",
  processing: "bg-blue-50 text-blue-700 border-blue-200",
  pending: "bg-yellow-50 text-yellow-700 border-yellow-200",
};

export function RecentOrders() {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200 flex items-center justify-between">
        <h3 className="text-base font-semibold text-gray-900">Recent Orders</h3>
        <Link
          href="/orders"
          className="text-sm text-blue-600 hover:text-blue-700 flex items-center gap-1"
        >
          View all
          <ExternalLink className="w-3 h-3" />
        </Link>
      </div>
      <div className="divide-y divide-gray-200">
        {recentOrders.map((order) => (
          <div key={order.id} className="p-4 hover:bg-gray-50 transition-colors">
            <div className="flex items-center justify-between">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <span className="text-sm font-medium text-gray-900">{order.id}</span>
                  <span
                    className={`px-2 py-0.5 text-xs font-medium rounded-full border ${
                      statusColors[order.status]
                    }`}
                  >
                    {order.status}
                  </span>
                </div>
                <p className="text-sm text-gray-600">{order.customer}</p>
                <p className="text-xs text-gray-500 mt-0.5">
                  {order.section} • {order.time}
                </p>
              </div>
              <div className="text-right">
                <p className="text-sm font-semibold text-gray-900">{order.amount}</p>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
