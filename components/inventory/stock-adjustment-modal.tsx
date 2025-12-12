"use client";

import { useState } from "react";
import { InventoryItem } from "@/lib/data";
import { X, Plus, Minus, Package } from "lucide-react";
import { Button } from "@/components/ui/button";

interface StockAdjustmentModalProps {
  item: InventoryItem | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (itemId: string, newQuantity: number, reason: string, notes: string) => void;
}

const adjustmentReasons = [
  { value: "restock", label: "Restock" },
  { value: "sale", label: "Sale" },
  { value: "damage", label: "Damage" },
  { value: "theft", label: "Theft" },
  { value: "return", label: "Return" },
  { value: "correction", label: "Correction" },
  { value: "transfer", label: "Transfer" },
  { value: "other", label: "Other" },
];

export function StockAdjustmentModal({
  item,
  isOpen,
  onClose,
  onSave,
}: StockAdjustmentModalProps) {
  const [adjustmentType, setAdjustmentType] = useState<"set" | "increase" | "decrease">("increase");
  const [quantity, setQuantity] = useState<string>("");
  const [reason, setReason] = useState<string>("restock");
  const [notes, setNotes] = useState<string>("");

  if (!isOpen || !item) return null;

  const currentStock = item.onHand;

  const calculateNewStock = () => {
    const qty = parseInt(quantity) || 0;
    if (adjustmentType === "set") return qty;
    if (adjustmentType === "increase") return currentStock + qty;
    if (adjustmentType === "decrease") return Math.max(0, currentStock - qty);
    return currentStock;
  };

  const newStock = calculateNewStock();
  const difference = newStock - currentStock;

  const handleSave = () => {
    if (!quantity || parseInt(quantity) <= 0) return;
    onSave(item.id, newStock, reason, notes);
    handleClose();
  };

  const handleClose = () => {
    setAdjustmentType("increase");
    setQuantity("");
    setReason("restock");
    setNotes("");
    onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={handleClose}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-2xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">Adjust Stock</h2>
              <p className="text-sm text-gray-500 mt-0.5">{item.productName}</p>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="p-6 space-y-6 overflow-y-auto flex-1">
            {/* Current Stock Display */}
            <div className="bg-gray-50 rounded-lg p-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Package className="w-5 h-5 text-gray-500" />
                  <span className="text-sm text-gray-700">Current Stock</span>
                </div>
                <span className="text-lg font-semibold text-gray-900">
                  {currentStock} {item.unit}
                </span>
              </div>
            </div>

            {/* Adjustment Type */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-3">
                Adjustment Type
              </label>
              <div className="grid grid-cols-3 gap-3">
                <button
                  onClick={() => setAdjustmentType("increase")}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    adjustmentType === "increase"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <Plus className="w-4 h-4" />
                  <span className="text-sm font-medium">Increase</span>
                </button>
                <button
                  onClick={() => setAdjustmentType("decrease")}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    adjustmentType === "decrease"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <Minus className="w-4 h-4" />
                  <span className="text-sm font-medium">Decrease</span>
                </button>
                <button
                  onClick={() => setAdjustmentType("set")}
                  className={`flex items-center justify-center gap-2 px-4 py-3 rounded-lg border-2 transition-colors ${
                    adjustmentType === "set"
                      ? "border-blue-600 bg-blue-50 text-blue-700"
                      : "border-gray-200 hover:border-gray-300 text-gray-700"
                  }`}
                >
                  <Package className="w-4 h-4" />
                  <span className="text-sm font-medium">Set to</span>
                </button>
              </div>
            </div>

            {/* Quantity Input */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                {adjustmentType === "set" ? "New Quantity" : "Quantity"}
              </label>
              <div className="relative">
                <input
                  type="number"
                  min="0"
                  value={quantity}
                  onChange={(e) => setQuantity(e.target.value)}
                  placeholder={adjustmentType === "set" ? "Enter new quantity" : "Enter quantity"}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500">
                  {item.unit}
                </span>
              </div>
            </div>

            {/* Reason */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Reason
              </label>
              <select
                value={reason}
                onChange={(e) => setReason(e.target.value)}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              >
                {adjustmentReasons.map((r) => (
                  <option key={r.value} value={r.value}>
                    {r.label}
                  </option>
                ))}
              </select>
            </div>

            {/* Notes */}
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Notes (Optional)
              </label>
              <textarea
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                placeholder="Add any additional notes about this adjustment..."
                rows={3}
                className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
              />
            </div>

            {/* Preview */}
            {quantity && parseInt(quantity) > 0 && (
              <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm text-blue-700 font-medium">New Stock Level</p>
                    <p className="text-xs text-blue-600 mt-0.5">
                      {difference > 0 ? "+" : ""}{difference} {item.unit}
                    </p>
                  </div>
                  <span className="text-2xl font-semibold text-blue-900">
                    {newStock} {item.unit}
                  </span>
                </div>
              </div>
            )}
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={!quantity || parseInt(quantity) <= 0}
            >
              Save Adjustment
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
