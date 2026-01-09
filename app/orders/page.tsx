"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { OrdersTable } from "@/components/orders/orders-table";
import { ordersApi } from "@/lib/api/orders";
import type {
  Order,
  OrdersPagination,
  OrdersStatsResponse,
  PaymentStatus,
  OrderStatus,
  OrderQueryParams,
} from "@/lib/types/order";
import { PAYMENT_FILTER_OPTIONS, ORDER_FILTER_OPTIONS } from "@/lib/constants/order";
import {
  ShoppingCart,
  Search,
  ArrowUpDown,
  Plus,
  Download,
} from "lucide-react";
import { PermissionGuard } from "@/components/rbac/PermissionGuard";
import { Permission } from "@/lib/rbac/types";

type PaymentFilterValue = "all" | Lowercase<PaymentStatus>;
type OrderFilterValue = "all" | Lowercase<OrderStatus>;
const PAGE_SIZE = 10;

export default function OrdersPage() {
  const toast = useToast();
  const [orders, setOrders] = useState<Order[]>([]);
  const [pagination, setPagination] = useState<OrdersPagination | null>(null);
  const [page, setPage] = useState(1);
  const [searchQuery, setSearchQuery] = useState("");
  const [paymentFilter, setPaymentFilter] = useState<PaymentFilterValue>("all");
  const [orderFilter, setOrderFilter] = useState<OrderFilterValue>("all");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [stats, setStats] = useState<OrdersStatsResponse | null>(null);
  const [statsLoading, setStatsLoading] = useState(false);
  const [statsError, setStatsError] = useState<string | null>(null);
  const [isExporting, setIsExporting] = useState(false);

  const buildQueryParams = (includePagination = true): OrderQueryParams => {
    const params: OrderQueryParams = {};

    if (includePagination) {
      params.page = page;
      params.limit = PAGE_SIZE;
    }

    if (searchQuery.trim()) {
      params.search = searchQuery.trim();
    }

    if (paymentFilter !== "all") {
      params.paymentStatus = paymentFilter.toUpperCase() as PaymentStatus;
    }

    if (orderFilter !== "all") {
      params.orderStatus = orderFilter.toUpperCase() as OrderStatus;
    }

    return params;
  };

  useEffect(() => {
    let isMounted = true;
    const fetchOrders = async () => {
      setIsLoading(true);
      setError(null);
      try {
        const response = await ordersApi.getOrders(buildQueryParams());
        if (!isMounted) return;
        setOrders(response.data?.orders ?? []);
        setPagination(response.data?.pagination ?? null);
      } catch (err) {
        if (!isMounted) return;
        const message = err instanceof Error ? err.message : "Unable to load orders.";
        setError(message);
        setOrders([]);
        setPagination(null);
      } finally {
        if (isMounted) {
          setIsLoading(false);
        }
      }
    };

    fetchOrders();

    return () => {
      isMounted = false;
    };
  }, [page, searchQuery, paymentFilter, orderFilter]);

  useEffect(() => {
    let isMounted = true;
    const fetchStats = async () => {
      setStatsLoading(true);
      setStatsError(null);
      try {
        const response = await ordersApi.getStats();
        if (!isMounted) return;
        setStats(response.data ?? null);
      } catch (err) {
        if (!isMounted) return;
        const message = err instanceof Error ? err.message : "Unable to load order stats.";
        setStatsError(message);
        setStats(null);
      } finally {
        if (isMounted) {
          setStatsLoading(false);
        }
      }
    };

    fetchStats();

    return () => {
      isMounted = false;
    };
  }, []);

  const totalOrders =
    stats?.overview.totalOrders ?? pagination?.totalOrders ?? orders.length;
  const paidOrders =
    stats?.paymentStatus?.PAID ?? orders.filter((o) => o.paymentStatus === "PAID").length;
  const deliveredOrders =
    stats?.orderStatus?.DELIVERED ?? orders.filter((o) => o.orderStatus === "DELIVERED").length;
  const pendingOrders =
    stats?.paymentStatus?.PENDING ?? orders.filter((o) => o.paymentStatus === "PENDING").length;

  const handleExport = async () => {
    try {
      setIsExporting(true);
      const blob = await ordersApi.exportOrders(buildQueryParams(false));
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.href = url;
      link.download = `orders-export-${new Date().toISOString().split("T")[0]}.csv`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (err) {
      const message = err instanceof Error ? err.message : "Failed to export orders.";
      toast.error(message);
    } finally {
      setIsExporting(false);
    }
  };

  const handlePreviousPage = () => {
    if (page > 1 && pagination?.hasPrevious) {
      setPage((prev) => Math.max(prev - 1, 1));
    }
  };

  const handleNextPage = () => {
    if (pagination?.hasNext) {
      setPage((prev) => prev + 1);
    }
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
          <Button variant="outline" onClick={handleExport} disabled={isExporting}>
            <Download className="w-4 h-4 mr-2" />
            {isExporting ? "Exporting..." : "Export"}
          </Button>
          <PermissionGuard permission={Permission.CREATE_ORDER}>
            <Link href="/orders/new">
              <Button>
                <Plus className="w-4 h-4 mr-2" />
                Create order
              </Button>
            </Link>
          </PermissionGuard>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Total Orders</p>
          <p className="text-2xl font-semibold text-gray-900">
            {statsLoading ? "..." : totalOrders}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Paid</p>
          <p className="text-2xl font-semibold text-green-600">
            {statsLoading ? "..." : paidOrders}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Delivered</p>
          <p className="text-2xl font-semibold text-blue-600">
            {statsLoading ? "..." : deliveredOrders}
          </p>
        </div>
        <div className="bg-white rounded-lg border border-gray-200 p-4">
          <p className="text-sm text-gray-600 mb-1">Pending</p>
          <p className="text-2xl font-semibold text-yellow-600">
            {statsLoading ? "..." : pendingOrders}
          </p>
        </div>
      </div>
      {statsError && (
        <div className="mb-4 text-sm text-red-600">
          {statsError}
        </div>
      )}

      {/* Filters and Search */}
      <div className="mb-4 flex items-center justify-end gap-3">
        <div className="flex-1 max-w-md relative">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            placeholder="Search orders..."
            className="pl-10"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
          />
        </div>

        <Select
          options={PAYMENT_FILTER_OPTIONS}
          value={paymentFilter}
          onChange={(e) => {
            setPaymentFilter(e.target.value as PaymentFilterValue);
            setPage(1);
          }}
        />

        <Select
          options={ORDER_FILTER_OPTIONS}
          value={orderFilter}
          onChange={(e) => {
            setOrderFilter(e.target.value as OrderFilterValue);
            setPage(1);
          }}
        />

        <Button variant="outline" size="icon">
          <ArrowUpDown className="w-4 h-4" />
        </Button>
      </div>

      {/* Orders Table */}
      {error && (
        <div className="mb-4 rounded-md bg-red-50 border border-red-200 p-3 text-sm text-red-700">
          {error}
        </div>
      )}
      <OrdersTable orders={orders} loading={isLoading} />

      {/* Pagination Info */}
      {pagination && (
        <div className="mt-4 flex items-center justify-between text-sm text-gray-600">
          <p>
            Showing {orders.length} of {pagination.totalOrders} orders
          </p>
          <div className="flex items-center gap-2">
            <button
              className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50"
              disabled={!pagination.hasPrevious || isLoading}
              onClick={handlePreviousPage}
            >
              Previous
            </button>
            <button
              className="px-3 py-1 border border-gray-200 rounded hover:bg-gray-50 disabled:opacity-50"
              disabled={!pagination.hasNext || isLoading}
              onClick={handleNextPage}
            >
              Next
            </button>
          </div>
        </div>
      )}
    </div>
  );
}
