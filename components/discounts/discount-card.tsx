"use client";

import { Discount } from "@/lib/discount-data";
import { Tag, Calendar, Users, TrendingUp, MoreVertical } from "lucide-react";

interface DiscountCardProps {
  discount: Discount;
  onEdit: (discount: Discount) => void;
  onDelete: (id: string) => void;
}

export function DiscountCard({ discount, onEdit, onDelete }: DiscountCardProps) {
  const getStatusColor = (status: Discount["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700 border-green-200";
      case "scheduled":
        return "bg-blue-50 text-blue-700 border-blue-200";
      case "expired":
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const getTypeLabel = (type: Discount["type"]) => {
    switch (type) {
      case "percentage":
        return "Percentage";
      case "fixed":
        return "Fixed Amount";
      case "free_shipping":
        return "Free Shipping";
      case "bogo":
        return "BOGO";
    }
  };

  const formatDate = (date: Date) => {
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 p-5 hover:shadow-md transition-shadow">
      {/* Header */}
      <div className="flex items-start justify-between mb-4">
        <div className="flex items-start gap-3">
          <div className="p-2 bg-blue-50 rounded-lg">
            <Tag className="w-5 h-5 text-blue-600" />
          </div>
          <div>
            <h3 className="text-base font-semibold text-gray-900">{discount.code}</h3>
            <p className="text-sm text-gray-500 mt-0.5">{getTypeLabel(discount.type)}</p>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <span
            className={`inline-flex px-3 py-1 rounded-full text-xs font-medium border capitalize ${getStatusColor(
              discount.status
            )}`}
          >
            {discount.status}
          </span>
          <button className="p-1 hover:bg-gray-100 rounded transition-colors">
            <MoreVertical className="w-4 h-4 text-gray-500" />
          </button>
        </div>
      </div>

      {/* Value */}
      <div className="mb-4">
        <p className="text-2xl font-bold text-gray-900">{discount.value}</p>
        {discount.minimumPurchase && (
          <p className="text-xs text-gray-500 mt-1">
            Minimum purchase: {discount.minimumPurchase}
          </p>
        )}
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-4">
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <TrendingUp className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-500">Usage</span>
          </div>
          <p className="text-sm font-semibold text-gray-900">
            {discount.usageCount}
            {discount.usageLimit && ` / ${discount.usageLimit}`}
          </p>
        </div>
        <div className="bg-gray-50 rounded-lg p-3">
          <div className="flex items-center gap-2 mb-1">
            <Users className="w-4 h-4 text-gray-500" />
            <span className="text-xs text-gray-500">Eligibility</span>
          </div>
          <p className="text-sm font-semibold text-gray-900 capitalize">
            {discount.customerEligibility.replace("_", " ")}
          </p>
        </div>
      </div>

      {/* Dates */}
      <div className="pt-3 border-t border-gray-100">
        <div className="flex items-center gap-2 text-xs text-gray-500">
          <Calendar className="w-3.5 h-3.5" />
          <span>
            {formatDate(discount.startDate)}
            {discount.endDate && ` - ${formatDate(discount.endDate)}`}
          </span>
        </div>
      </div>

      {/* Actions */}
      <div className="flex items-center gap-2 mt-4">
        <button
          onClick={() => onEdit(discount)}
          className="flex-1 px-3 py-2 text-sm font-medium text-blue-600 bg-blue-50 rounded-lg hover:bg-blue-100 transition-colors"
        >
          Edit
        </button>
        <button
          onClick={() => onDelete(discount.id)}
          className="flex-1 px-3 py-2 text-sm font-medium text-red-600 bg-red-50 rounded-lg hover:bg-red-100 transition-colors"
        >
          Delete
        </button>
      </div>
    </div>
  );
}
