"use client";

import { useState, useMemo } from "react";
import { Search, Plus, Tag, TrendingUp, Users, Calendar } from "lucide-react";
import { Button } from "@/components/ui/button";
import { mockDiscounts, Discount } from "@/lib/discount-data";
import { DiscountCard } from "@/components/discounts/discount-card";
import { AddDiscountModal } from "@/components/discounts/add-discount-modal";
import { EditDiscountModal } from "@/components/discounts/edit-discount-modal";

export default function DiscountsPage() {
  const [discounts, setDiscounts] = useState<Discount[]>(mockDiscounts);
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState<"all" | Discount["status"]>("all");
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [discountToEdit, setDiscountToEdit] = useState<Discount | null>(null);

  // Filter discounts
  const filteredDiscounts = useMemo(() => {
    return discounts.filter((discount) => {
      const matchesSearch =
        discount.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
        discount.type.toLowerCase().includes(searchQuery.toLowerCase());

      const matchesStatus = statusFilter === "all" || discount.status === statusFilter;

      return matchesSearch && matchesStatus;
    });
  }, [discounts, searchQuery, statusFilter]);

  // Calculate stats
  const stats = useMemo(() => {
    const active = discounts.filter((d) => d.status === "active").length;
    const scheduled = discounts.filter((d) => d.status === "scheduled").length;
    const totalUsage = discounts.reduce((sum, d) => sum + d.usageCount, 0);
    const avgUsage = discounts.length > 0 ? Math.round(totalUsage / discounts.length) : 0;

    return {
      total: discounts.length,
      active,
      scheduled,
      totalUsage,
      avgUsage,
    };
  }, [discounts]);

  const handleAddDiscount = (discount: Omit<Discount, "id" | "usageCount">) => {
    const newDiscount: Discount = {
      ...discount,
      id: `disc-${Date.now()}`,
      usageCount: 0,
    };
    setDiscounts((prev) => [newDiscount, ...prev]);
  };

  const handleEditDiscount = (discount: Discount) => {
    setDiscountToEdit(discount);
    setIsEditModalOpen(true);
  };

  const handleUpdateDiscount = (id: string, updatedDiscount: Omit<Discount, "id" | "usageCount">) => {
    setDiscounts((prev) =>
      prev.map((d) =>
        d.id === id
          ? { ...d, ...updatedDiscount }
          : d
      )
    );
  };

  const handleDeleteDiscount = (id: string) => {
    if (confirm("Are you sure you want to delete this discount?")) {
      setDiscounts((prev) => prev.filter((d) => d.id !== id));
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-semibold text-gray-900">Discounts</h1>
          <p className="text-sm text-gray-600 mt-1">
            Create and manage discount codes for your store
          </p>
        </div>
        <Button onClick={() => setIsAddModalOpen(true)}>
          <Plus className="w-4 h-4 mr-2" />
          Create Discount
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Discounts</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.total}</p>
            </div>
            <div className="p-3 bg-blue-50 rounded-lg">
              <Tag className="w-6 h-6 text-blue-600" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Active</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.active}</p>
            </div>
            <div className="p-3 bg-green-50 rounded-lg">
              <Calendar className="w-6 h-6 text-green-600" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Total Usage</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.totalUsage}</p>
            </div>
            <div className="p-3 bg-purple-50 rounded-lg">
              <TrendingUp className="w-6 h-6 text-purple-600" strokeWidth={1.5} />
            </div>
          </div>
        </div>

        <div className="bg-white rounded-lg border border-gray-200 p-5">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm text-gray-600">Avg. Usage</p>
              <p className="text-2xl font-semibold text-gray-900 mt-1">{stats.avgUsage}</p>
            </div>
            <div className="p-3 bg-orange-50 rounded-lg">
              <Users className="w-6 h-6 text-orange-600" strokeWidth={1.5} />
            </div>
          </div>
        </div>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-lg border border-gray-200 p-4">
        <div className="flex flex-col sm:flex-row gap-4">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search discounts..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            />
          </div>

          {/* Status Filter */}
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value as typeof statusFilter)}
            className="px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          >
            <option value="all">All Status</option>
            <option value="active">Active</option>
            <option value="scheduled">Scheduled</option>
            <option value="expired">Expired</option>
          </select>
        </div>
      </div>

      {/* Discounts Grid */}
      {filteredDiscounts.length === 0 ? (
        <div className="bg-white rounded-lg border border-gray-200 p-12">
          <div className="text-center">
            <Tag className="w-12 h-12 text-gray-400 mx-auto mb-4" />
            <h3 className="text-lg font-medium text-gray-900 mb-2">No discounts found</h3>
            <p className="text-sm text-gray-600 mb-4">
              {searchQuery || statusFilter !== "all"
                ? "Try adjusting your filters"
                : "Create your first discount to get started"}
            </p>
            {!searchQuery && statusFilter === "all" && (
              <Button onClick={() => setIsAddModalOpen(true)}>
                <Plus className="w-4 h-4 mr-2" />
                Create Discount
              </Button>
            )}
          </div>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {filteredDiscounts.map((discount) => (
            <DiscountCard
              key={discount.id}
              discount={discount}
              onEdit={handleEditDiscount}
              onDelete={handleDeleteDiscount}
            />
          ))}
        </div>
      )}

      {/* Add Discount Modal */}
      <AddDiscountModal
        isOpen={isAddModalOpen}
        onClose={() => setIsAddModalOpen(false)}
        onAdd={handleAddDiscount}
      />

      {/* Edit Discount Modal */}
      <EditDiscountModal
        isOpen={isEditModalOpen}
        onClose={() => setIsEditModalOpen(false)}
        onUpdate={handleUpdateDiscount}
        discount={discountToEdit}
      />
    </div>
  );
}
