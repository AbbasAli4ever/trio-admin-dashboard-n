"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Customer } from "@/lib/data";
import { CustomersTable } from "@/components/customers/customers-table";
import { AddCustomerModal } from "@/components/customers/add-customer-modal";
import { CustomerDetailModal } from "@/components/customers/customer-detail-modal";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast";
import {
  Users,
  Search,
  Plus,
  Download,
  UserCheck,
  UserX,
  DollarSign,
  ShoppingCart,
  ChevronDown,
  X,
  Loader2,
} from "lucide-react";
import { API_BASE_URL } from "@/lib/config";
import { formatCurrency } from "@/lib/utils";
import { useAuth } from "@/context/auth-context";
import { usePermissions } from "@/lib/rbac/hooks";
import { Permission } from "@/lib/rbac/types";
import { useRouter } from "next/navigation";

type CustomerStatusFilter = "all" | Customer["status"];

const STATUS_OPTIONS: { label: string; value: CustomerStatusFilter }[] = [
  { label: "All Status", value: "all" },
  { label: "Active", value: "active" },
  { label: "Inactive", value: "inactive" },
  { label: "Suspended", value: "suspended" },
];

const DEFAULT_LIMIT = 20;

interface AdminCustomerResponse {
  id: string;
  email: string;
  emailVerified?: boolean;
  name?: string | null;
  firstName?: string | null;
  lastName?: string | null;
  phone?: string | null;
  location?: string | null;
  totalOrders?: number;
  totalSpent?: string;
  status?: string;
  tags?: string[];
  customerType?: string | null;
  notes?: string | null;
  createdAt?: string;
  lastOrderDate?: string | null;
}

export default function CustomersPage() {
  const { tokens, logout } = useAuth();
  const { hasPermission } = usePermissions();
  const router = useRouter();
  const toast = useToast();

  // Check if user has permission to access customers page
  const canAccessCustomers = hasPermission(Permission.VIEW_CUSTOMERS);

  // Redirect if user doesn't have permission
  useEffect(() => {
    if (!canAccessCustomers) {
      console.warn("[RBAC] User does not have permission to access Customers page");
      router.replace("/");
    }
  }, [canAccessCustomers, router]);

  // Don't render page content if user doesn't have permission
  if (!canAccessCustomers) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <Users className="w-16 h-16 text-gray-400 mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
        <p className="text-gray-600 mb-4">You don't have permission to access the Customers page.</p>
        <Button onClick={() => router.push("/")}>Go to Dashboard</Button>
      </div>
    );
  }

  const [customers, setCustomers] = useState<Customer[]>([]);
  const [page, setPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [totalItems, setTotalItems] = useState(0);
  const [stats, setStats] = useState({
    total: 0,
    active: 0,
    inactive: 0,
    suspended: 0,
    totalOrders: 0,
    totalRevenue: formatCurrency(0),
  });
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedStatus, setSelectedStatus] = useState<CustomerStatusFilter>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [selectedCustomer, setSelectedCustomer] = useState<Customer | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isFetching, setIsFetching] = useState(false);
  const [fetchError, setFetchError] = useState<string | null>(null);

  // Debounce search input
  useEffect(() => {
    const timeout = setTimeout(() => {
      setDebouncedSearch(searchQuery.trim());
    }, 400);
    return () => clearTimeout(timeout);
  }, [searchQuery]);

  const fetchCustomers = useCallback(async () => {
    if (!tokens?.accessToken) return;

    setIsFetching(true);
    setFetchError(null);

    const params = new URLSearchParams({
      page: page.toString(),
      limit: DEFAULT_LIMIT.toString(),
      sortBy: "createdAt",
      sortOrder: "desc",
    });

    if (debouncedSearch) {
      params.set("search", debouncedSearch);
    }
    if (selectedStatus !== "all") {
      params.set("status", selectedStatus.toUpperCase());
    }

    try {
      const response = await fetch(
        `${API_BASE_URL}/admin/customers?${params.toString()}`,
        {
          headers: {
            Authorization: `Bearer ${tokens.accessToken}`,
            Accept: "application/json",
          },
        }
      );

      const payload = await response.json().catch(() => null);
      if (response.status === 401) {
        logout();
        return;
      }

      if (!response.ok || !payload?.success) {
        throw new Error(
          payload?.error?.message || "Unable to fetch customers. Please try again."
        );
      }

      const serverCustomers: AdminCustomerResponse[] =
        payload.data?.customers ?? [];
      const mappedCustomers = serverCustomers.map(mapApiCustomer);

      setCustomers(mappedCustomers);
      setPage(Number(payload.data?.page ?? page));
      setTotalPages(Number(payload.data?.totalPages ?? 1));
      setTotalItems(Number(payload.data?.totalItems ?? mappedCustomers.length));

      const statistics = payload.data?.statistics ?? {};
      setStats({
        total: statistics.totalCustomers ?? mappedCustomers.length,
        active: statistics.activeCustomers ?? 0,
        inactive: statistics.inactiveCustomers ?? 0,
        suspended: statistics.suspendedCustomers ?? 0,
        totalOrders: statistics.totalOrders ?? 0,
        totalRevenue: formatCurrency(statistics.totalRevenue ?? 0),
      });
    } catch (error) {
      console.error("[customers] Failed to fetch customers", error);
      setFetchError(
        error instanceof Error ? error.message : "Failed to load customers"
      );
    } finally {
      setIsFetching(false);
    }
  }, [debouncedSearch, logout, page, selectedStatus, tokens?.accessToken]);

  useEffect(() => {
    fetchCustomers();
  }, [fetchCustomers]);

  const handleCustomerClick = (customer: Customer) => {
    setSelectedCustomer(customer);
    setIsDetailModalOpen(true);
  };

  const handleAddCustomer = (
    customerData: Omit<Customer, "id" | "orders" | "totalSpent" | "createdAt" | "lastOrder">
  ) => {
    const newCustomer: Customer = {
      ...customerData,
      id: `cust-${Date.now()}`,
      orders: 0,
      totalSpent: formatCurrency(0),
      createdAt: new Date(),
    };
    setCustomers((prevCustomers) => [newCustomer, ...prevCustomers]);
  };

  const handleExport = () => {
    if (!customers.length) {
      toast.warning("No customers available to export.");
      return;
    }

    const headers = [
      "Name",
      "Email",
      "Phone",
      "Location",
      "Orders",
      "Total Spent",
      "Status",
      "Created At",
      "Last Order",
      "Tags",
      "Notes",
    ];
    const csvRows = [headers.join(",")];

    customers.forEach((customer) => {
      const row = [
        `"${customer.name}"`,
        customer.email,
        customer.phone || "",
        `"${customer.location || "-"}"`,
        customer.orders,
        customer.totalSpent.replace(/[^0-9.]/g, ""),
        customer.status,
        customer.createdAt.toISOString().split("T")[0],
        customer.lastOrder ? customer.lastOrder.toISOString().split("T")[0] : "",
        customer.tags ? `"${customer.tags.join("; ")}"` : "",
        customer.notes ? `"${customer.notes.replace(/"/g, '""')}"` : "",
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `customers-export-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    toast.success(`Exported ${customers.length} customers successfully!`);
  };

  const activeFiltersCount = useMemo(() => {
    let count = 0;
    if (selectedStatus !== "all") count += 1;
    if (debouncedSearch) count += 1;
    return count;
  }, [debouncedSearch, selectedStatus]);

  const startItem = totalItems === 0 ? 0 : (page - 1) * DEFAULT_LIMIT + 1;
  const endItem =
    totalItems === 0 ? 0 : Math.min(page * DEFAULT_LIMIT, totalItems);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Customers</h1>
            <p className="text-sm text-gray-600 mt-1">
              Manage your customer relationships
            </p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => setIsAddModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Customer
            </Button>
          </div>
        </div>

        {/* Stats */}
        <div className="grid grid-cols-5 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Users className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Total Customers</span>
            </div>
            <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <UserCheck className="w-4 h-4 text-green-600" />
              <span className="text-xs text-green-700">Active</span>
            </div>
            <p className="text-2xl font-semibold text-green-900">{stats.active}</p>
          </div>
          <div className="bg-gray-100 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <UserX className="w-4 h-4 text-gray-600" />
              <span className="text-xs text-gray-700">Inactive</span>
            </div>
            <p className="text-2xl font-semibold text-gray-900">{stats.inactive}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <ShoppingCart className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-blue-700">Total Orders</span>
            </div>
            <p className="text-2xl font-semibold text-blue-900">
              {stats.totalOrders}
            </p>
          </div>
          <div className="bg-purple-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <DollarSign className="w-4 h-4 text-purple-600" />
              <span className="text-xs text-purple-700">Total Revenue</span>
            </div>
            <p className="text-2xl font-semibold text-purple-900">
              {stats.totalRevenue}
            </p>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex flex-wrap items-center gap-3">
          {/* Search */}
          <div className="flex-1 min-w-[200px] relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by name, email, or phone..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(1);
              }}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) => {
                setSelectedStatus(e.target.value as CustomerStatusFilter);
                setPage(1);
              }}
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer"
            >
              {STATUS_OPTIONS.map((option) => (
                <option key={option.value} value={option.value}>
                  {option.label}
                </option>
              ))}
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedStatus("all");
                setSearchQuery("");
                setPage(1);
              }}
            >
              <X className="w-4 h-4 mr-2" />
              Clear Filters ({activeFiltersCount})
            </Button>
          )}
        </div>

        {fetchError && (
          <div className="mt-4 rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700 flex items-center justify-between gap-4">
            <span>{fetchError}</span>
            <Button size="sm" variant="outline" onClick={fetchCustomers}>
              Retry
            </Button>
          </div>
        )}
      </div>

      {/* Table */}
      <div className="flex-1 overflow-hidden p-6 flex flex-col gap-4">
        <div className="relative flex-1 overflow-auto">
          {isFetching && (
            <div className="absolute inset-0 z-10 flex items-center justify-center bg-white/70 backdrop-blur-sm">
              <Loader2 className="h-8 w-8 animate-spin text-shopify-green" />
            </div>
          )}
          <CustomersTable customers={customers} onCustomerClick={handleCustomerClick} />
        </div>

        <div className="flex flex-wrap items-center justify-between gap-3">
          <p className="text-sm text-gray-600">
            Showing {startItem}-{endItem} of {totalItems} customers
          </p>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1 || isFetching}
              onClick={() => setPage((prev) => Math.max(1, prev - 1))}
            >
              Previous
            </Button>
            <span className="text-sm text-gray-600">
              Page {page} of {Math.max(totalPages, 1)}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages || isFetching}
              onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
            >
              Next
            </Button>
          </div>
        </div>
      </div>

      {/* Modals */}
      <AddCustomerModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddCustomer}
      />

      <CustomerDetailModal
        customer={selectedCustomer}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedCustomer(null);
        }}
      />
    </div>
  );
}

function mapApiCustomer(customer: AdminCustomerResponse): Customer {
  const fullName =
    customer.name ||
    [customer.firstName, customer.lastName]
      .filter((value) => value && value.trim().length > 0)
      .join(" ") ||
    "Unnamed Customer";

  const status = normalizeStatus(customer.status);

  return {
    id: customer.id,
    name: fullName,
    email: customer.email,
    phone: customer.phone ?? undefined,
    location: customer.location ?? "-",
    orders: customer.totalOrders ?? 0,
    totalSpent: formatCurrency(customer.totalSpent ?? 0),
    status,
    createdAt: customer.createdAt ? new Date(customer.createdAt) : new Date(),
    lastOrder: customer.lastOrderDate ? new Date(customer.lastOrderDate) : undefined,
    tags: customer.tags && customer.tags.length ? customer.tags : undefined,
    notes: customer.notes ?? undefined,
  };
}

function normalizeStatus(status?: string | null): Customer["status"] {
  if (!status) return "inactive";
  const normalized = status.toLowerCase();
  if (normalized === "active") return "active";
  if (normalized === "suspended") return "suspended";
  return "inactive";
}
