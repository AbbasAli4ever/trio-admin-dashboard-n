"use client";

import { X, User, Mail, Phone, MapPin, Calendar, ShoppingCart, DollarSign, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Customer } from "@/lib/data";

interface CustomerDetailModalProps {
  customer: Customer | null;
  isOpen: boolean;
  onClose: () => void;
}

export function CustomerDetailModal({ customer, isOpen, onClose }: CustomerDetailModalProps) {
  if (!isOpen || !customer) return null;

  const getStatusColor = (status: Customer["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700 border-green-200";
      case "suspended":
        return "bg-yellow-50 text-yellow-700 border-yellow-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const daysSinceCreated = Math.floor(
    (Date.now() - customer.createdAt.getTime()) / (1000 * 60 * 60 * 24)
  );

  const daysSinceLastOrder = customer.lastOrder
    ? Math.floor((Date.now() - customer.lastOrder.getTime()) / (1000 * 60 * 60 * 24))
    : null;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-3xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <User className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">{customer.name}</h2>
                <p className="text-sm text-gray-500 mt-0.5">Customer Details</p>
              </div>
            </div>
            <button
              onClick={onClose}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Status Badge */}
              <div className="flex items-center gap-3">
                <span className={`inline-flex px-3 py-1 rounded-full text-sm font-medium border capitalize ${getStatusColor(customer.status)}`}>
                  {customer.status}
                </span>
                {customer.tags && customer.tags.length > 0 && (
                  <div className="flex items-center gap-2 flex-wrap">
                    {customer.tags.map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-2 py-1 bg-blue-50 text-blue-700 rounded text-xs font-medium"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                  </div>
                )}
              </div>

              {/* Contact Information */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Contact Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{customer.email}</p>
                    </div>
                  </div>
                  {customer.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{customer.phone}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3 col-span-2">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Location</p>
                      <p className="font-medium text-gray-900">
                        {customer.location || "—"}
                      </p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Order Statistics */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Order Statistics</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-gradient-to-br from-blue-50 to-cyan-50 rounded-lg p-4 border border-blue-100">
                    <div className="flex items-center gap-2 mb-2">
                      <ShoppingCart className="w-5 h-5 text-blue-600" />
                      <span className="text-sm text-blue-700 font-medium">Total Orders</span>
                    </div>
                    <p className="text-3xl font-bold text-blue-900">{customer.orders}</p>
                  </div>
                  <div className="bg-gradient-to-br from-green-50 to-emerald-50 rounded-lg p-4 border border-green-100">
                    <div className="flex items-center gap-2 mb-2">
                      <DollarSign className="w-5 h-5 text-green-600" />
                      <span className="text-sm text-green-700 font-medium">Total Spent</span>
                    </div>
                    <p className="text-3xl font-bold text-green-900">{customer.totalSpent}</p>
                  </div>
                </div>
              </div>

              {/* Timeline */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Timeline</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Customer Since</p>
                      <p className="font-medium text-gray-900">
                        {customer.createdAt.toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                        {" "}
                        <span className="text-sm text-gray-500">
                          ({daysSinceCreated} days ago)
                        </span>
                      </p>
                    </div>
                  </div>
                  {customer.lastOrder && (
                    <div className="flex items-start gap-3 bg-gray-50 rounded-lg p-3">
                      <ShoppingCart className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Last Order</p>
                        <p className="font-medium text-gray-900">
                          {customer.lastOrder.toLocaleDateString("en-US", {
                            month: "long",
                            day: "numeric",
                            year: "numeric",
                          })}
                          {" "}
                          <span className="text-sm text-gray-500">
                            ({daysSinceLastOrder} days ago)
                          </span>
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Notes */}
              {customer.notes && (
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Notes</h3>
                  <div className="bg-yellow-50 border border-yellow-200 rounded-lg p-4">
                    <p className="text-sm text-gray-700">{customer.notes}</p>
                  </div>
                </div>
              )}

              {/* Average Order Value */}
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-purple-700 font-medium mb-1">Average Order Value</p>
                    <p className="text-2xl font-bold text-purple-900">
                      Rs {customer.orders > 0
                        ? Math.round(parseFloat(customer.totalSpent.replace(/[^0-9]/g, "")) / customer.orders).toLocaleString()
                        : "0"}
                    </p>
                  </div>
                  <DollarSign className="w-10 h-10 text-purple-300" />
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
