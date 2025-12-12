"use client";

import { useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { OrdersTable } from "@/components/orders/orders-table";
import { mockOrders } from "@/lib/data";
import {
  ShoppingCart,
  Search,
  ArrowUpDown,
  Plus,
  Download,
} from "lucide-react";

export default function OrdersPage() {
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState("all");
  const [fulfillmentFilter, setFulfillmentFilter] = useState("all");

  // Filter orders based on search and filters
  const filteredOrders = mockOrders.filter((order) => {
    const matchesSearch =
      order.orderNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      order.customer.email.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesPayment =
      paymentFilter === "all" || order.paymentStatus === paymentFilter;

    const matchesFulfillment =
      fulfillmentFilter === "all" || order.fulfillmentStatus === fulfillmentFilter;

    return matchesSearch && matchesPayment && matchesFulfillment;
  });

  // Calculate stats
  const totalOrders = mockOrders.length;
  const paidOrders = mockOrders.filter((o) => o.paymentStatus === "paid").length;
  const fulfilledOrders = mockOrders.filter((o) => o.fulfillmentStatus === "fulfilled").length;
  const pendingOrders = mockOrders.filter((o) => o.paymentStatus === "pending").length;

  const paymentOptions = [
    { value: "all", label: "All Payments" },
    { value: "paid", label: "Paid" },
    { value: "pending", label: "Pending" },
    { value: "refunded", label: "Refunded" },
    { value: "failed", label: "Failed" },
  ];

  const fulfillmentOptions = [
    { value: "all", label: "All Fulfillments" },
    { value: "fulfilled", label: "Fulfilled" },
    { value: "unfulfilled", label: "Unfulfilled" },
    { value: "partial", label: "Partial" },
    { value: "scheduled", label: "Scheduled" },
  ];

  const handleExport = () => {
    // Export filtered orders to CSV
    const ordersToExport = filteredOrders.length > 0 ? filteredOrders : mockOrders;

    const headers = [
      "Order Number",
      "Customer Name",
      "Customer Email",
      "Date",
      "Section",
      "Payment Status",
      "Fulfillment Status",
      "Items",
      "Total"
    ];
    const csvRows = [headers.join(",")];

    ordersToExport.forEach(order => {
      const row = [
        order.orderNumber,
        `"${order.customer.name}"`,
        order.customer.email,
        order.date.toISOString().split("T")[0],
        order.section,
        order.paymentStatus,
        order.fulfillmentStatus,
        order.items,
        order.total.replace("Rs ", "")
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `orders-export-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    alert(`Exported ${ordersToExport.length} orders successfully!`);
  };

  return (
    <div className="p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-3">
          <ShoppingCart className="w-6 h-6" />
          <div>
            <h1 className="text-2xl font-semibold">Orders</h1>
            <p className="text-sm text-gray-600 mt-0.5">
              Manage and track all your customer orders
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Button variant="outline" onClick={handleExport}>
            <Download className="w-4 h-4 mr-2" />
            Export
          </Button>
          <Link href="/orders/new">
            <Button>
              <Plus className="w-4 h-4 mr-2" />
              Create order
            </Button>
          </Link>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Orders</p>
          <p className="text-2xl font-semibold text-gray-900">{totalOrders}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Paid</p>
          <p className="text-2xl font-semibold text-green-600">{paidOrders}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Fulfilled</p>
          <p className="text-2xl font-semibold text-blue-600">{fulfilledOrders}</p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-2xl font-semibold text-yellow-600">{pendingOrders}</p>
        </div>
      </div>

      {/* Filters and Search */}
      <div className="mb-4 flex items-center justify-end gap-3">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search orders..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>

        <Select
          options={paymentOptions}
          value={paymentFilter}
          onChange={(e) => setPaymentFilter(e.target.value)}
        />

        <Select
          options={fulfillmentOptions}
          value={fulfillmentFilter}
          onChange={(e) => setFulfillmentFilter(e.target.value)}
        />

        <Button variant="outline" size="icon">
          <ArrowUpDown className="w-4 h-4" />
        </Button>
      </div>

      {/* Orders Table */}
      <OrdersTable orders={filteredOrders} />

      {/* Pagination Info */}
      {filteredOrders.length > 0 && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <p>
            Showing {filteredOrders.length} of {mockOrders.length} orders
          </p>
          <div className="flex items-center gap-2">
            <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50 disabled:cursor-not-allowed" disabled>
              Previous
            </button>
            <button className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50">
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
