"use client";

import Link from "next/link";
import { Package, ShoppingCart, Users, Tag } from "lucide-react";

const actions = [
  {
    title: "Add Product",
    description: "Create a new product",
    href: "/products/new",
    icon: Package,
    color: "bg-green-50 text-green-600 hover:bg-green-100",
  },
  {
    title: "New Order",
    description: "Create manual order",
    href: "/orders/new",
    icon: ShoppingCart,
    color: "bg-blue-50 text-blue-600 hover:bg-blue-100",
  },
  {
    title: "Add Customer",
    description: "Register new customer",
    href: "/customers/new",
    icon: Users,
    color: "bg-purple-50 text-purple-600 hover:bg-purple-100",
  },
  {
    title: "Create Discount",
    description: "Add promotion code",
    href: "/discounts",
    icon: Tag,
    color: "bg-orange-50 text-orange-600 hover:bg-orange-100",
  },
];

export function QuickActions() {
  return (
    <div className="bg-white rounded-lg border border-gray-200">
      <div className="p-5 border-b border-gray-200">
        <h3 className="text-base font-semibold text-gray-900">Quick Actions</h3>
      </div>
      <div className="p-5">
        <div className="grid grid-cols-2 gap-3">
          {actions.map((action) => {
            const Icon = action.icon;
            return (
              <Link
                key={action.title}
                href={action.href}
                className="flex flex-col items-center p-4 border border-gray-200 rounded-lg hover:border-gray-300 hover:shadow-sm transition-all group"
              >
                <div
                  className={`w-12 h-12 rounded-lg flex items-center justify-center mb-2 transition-colors ${action.color}`}
                >
                  <Icon className="w-6 h-6" strokeWidth={1.5} />
                </div>
                <p className="text-sm font-medium text-gray-900 text-center mb-0.5">
                  {action.title}
                </p>
                <p className="text-xs text-gray-500 text-center">{action.description}</p>
              </Link>
            );
          })}
        </div>
      </div>
    </div>
  );
}
