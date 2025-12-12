"use client";

import { InventoryItem } from "@/lib/data";
import { X, Package, MapPin, TrendingUp, AlertCircle, Calendar, Barcode } from "lucide-react";
import { Button } from "@/components/ui/button";

interface InventoryDetailModalProps {
  item: InventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onAdjustStock: (item: InventoryItem) => void;
}

export function InventoryDetailModal({
  item,
  isOpen,
  onClose,
  onAdjustStock,
}: InventoryDetailModalProps) {
  if (!isOpen || !item) return null;

  const formatDate = (date?: Date) => {
    if (!date) return "N/A";
    return date.toLocaleDateString("en-US", {
      month: "short",
      day: "numeric",
      year: "numeric",
    });
  };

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
            <div>
              <h2 className="text-lg font-semibold text-gray-900">{item.productName}</h2>
              <p className="text-sm text-gray-500 mt-0.5">
                {item.variant && `${item.variant} • `}SKU: {item.sku}
              </p>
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
              {/* Stock Overview */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Stock Overview</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="bg-blue-50 rounded-lg p-4">
                    <p className="text-xs text-blue-600 font-medium mb-1">Available</p>
                    <p className="text-2xl font-semibold text-blue-900">
                      {item.available}
                      <span className="text-sm font-normal text-blue-600 ml-1">{item.unit}</span>
                    </p>
                  </div>
                  <div className="bg-gray-50 rounded-lg p-4">
                    <p className="text-xs text-gray-600 font-medium mb-1">On Hand</p>
                    <p className="text-2xl font-semibold text-gray-900">
                      {item.onHand}
                      <span className="text-sm font-normal text-gray-600 ml-1">{item.unit}</span>
                    </p>
                  </div>
                  <div className="bg-orange-50 rounded-lg p-4">
                    <p className="text-xs text-orange-600 font-medium mb-1">Committed</p>
                    <p className="text-2xl font-semibold text-orange-900">
                      {item.committed}
                      <span className="text-sm font-normal text-orange-600 ml-1">{item.unit}</span>
                    </p>
                  </div>
                  <div className="bg-green-50 rounded-lg p-4">
                    <p className="text-xs text-green-600 font-medium mb-1">Incoming</p>
                    <p className="text-2xl font-semibold text-green-900">
                      {item.incoming}
                      <span className="text-sm font-normal text-green-600 ml-1">{item.unit}</span>
                    </p>
                  </div>
                </div>
              </div>

              {/* Location & Details */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Details</h3>
                <div className="space-y-3">
                  <div className="flex items-start gap-3">
                    <MapPin className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-xs text-gray-500">Location</p>
                      <p className="text-sm font-medium text-gray-900">{item.location}</p>
                    </div>
                  </div>

                  {item.supplier && (
                    <div className="flex items-start gap-3">
                      <Package className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Supplier</p>
                        <p className="text-sm font-medium text-gray-900">{item.supplier}</p>
                      </div>
                    </div>
                  )}

                  {item.barcode && (
                    <div className="flex items-start gap-3">
                      <Barcode className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Barcode</p>
                        <p className="text-sm font-medium text-gray-900 font-mono">{item.barcode}</p>
                      </div>
                    </div>
                  )}

                  {item.lastRestocked && (
                    <div className="flex items-start gap-3">
                      <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-xs text-gray-500">Last Restocked</p>
                        <p className="text-sm font-medium text-gray-900">
                          {formatDate(item.lastRestocked)}
                        </p>
                      </div>
                    </div>
                  )}
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Pricing</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">Cost Price</p>
                    <p className="text-lg font-semibold text-gray-900">{item.costPrice}</p>
                  </div>
                  <div className="border border-gray-200 rounded-lg p-4">
                    <p className="text-xs text-gray-500 mb-1">Selling Price</p>
                    <p className="text-lg font-semibold text-gray-900">{item.sellingPrice}</p>
                  </div>
                </div>
              </div>

              {/* Reorder Settings */}
              <div>
                <h3 className="text-sm font-semibold text-gray-900 mb-4">Reorder Settings</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <AlertCircle className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">Reorder Point</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {item.reorderPoint} {item.unit}
                    </span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <TrendingUp className="w-4 h-4 text-gray-500" />
                      <span className="text-sm text-gray-700">Reorder Quantity</span>
                    </div>
                    <span className="text-sm font-medium text-gray-900">
                      {item.reorderQuantity} {item.unit}
                    </span>
                  </div>
                  {item.available <= item.reorderPoint && (
                    <div className="flex items-start gap-2 mt-3 pt-3 border-t border-gray-200">
                      <AlertCircle className="w-4 h-4 text-orange-500 mt-0.5" />
                      <p className="text-sm text-orange-700">
                        Stock is at or below reorder point. Consider restocking soon.
                      </p>
                    </div>
                  )}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={onClose}>
              Close
            </Button>
            <Button onClick={() => onAdjustStock(item)}>Adjust Stock</Button>
          </div>
        </div>
      </div>
    </>
  );
}
