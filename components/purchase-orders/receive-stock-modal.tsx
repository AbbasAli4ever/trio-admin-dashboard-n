"use client";

import { useState } from "react";
import { PurchaseOrder } from "@/lib/data";
import { X, Package, CheckCircle2 } from "lucide-react";
import { Button } from "@/components/ui/button";

interface ReceiveStockModalProps {
  order: PurchaseOrder | null;
  isOpen: boolean;
  onClose: () => void;
  onSave: (orderId: string, receivedQuantities: Record<string, number>) => void;
}

export function ReceiveStockModal({
  order,
  isOpen,
  onClose,
  onSave,
}: ReceiveStockModalProps) {
  const [receivedQuantities, setReceivedQuantities] = useState<Record<string, number>>({});

  if (!isOpen || !order) return null;

  const handleQuantityChange = (itemId: string, value: string) => {
    const qty = parseInt(value) || 0;
    setReceivedQuantities(prev => ({ ...prev, [itemId]: qty }));
  };

  const handleReceiveAll = () => {
    const quantities: Record<string, number> = {};
    order.items.forEach(item => {
      quantities[item.id] = item.quantity - item.received;
    });
    setReceivedQuantities(quantities);
  };

  const handleSave = () => {
    onSave(order.id, receivedQuantities);
    setReceivedQuantities({});
    onClose();
  };

  const totalReceiving = Object.values(receivedQuantities).reduce((sum, qty) => sum + qty, 0);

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
              <h2 className="text-lg font-semibold text-gray-900">Receive Stock</h2>
              <p className="text-sm text-gray-500 mt-0.5">{order.poNumber} • {order.supplier}</p>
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
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <p className="text-sm text-gray-600">
                  Enter the quantities received for each item
                </p>
                <Button variant="outline" size="sm" onClick={handleReceiveAll}>
                  <CheckCircle2 className="w-4 h-4 mr-2" />
                  Receive All
                </Button>
              </div>

              <div className="border border-gray-200 rounded-lg overflow-hidden">
                <table className="w-full">
                  <thead className="bg-gray-50">
                    <tr>
                      <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Ordered</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Already Received</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Remaining</th>
                      <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Receiving Now</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-gray-200">
                    {order.items.map((item) => {
                      const remaining = item.quantity - item.received;
                      const receivingNow = receivedQuantities[item.id] || 0;
                      return (
                        <tr key={item.id} className="hover:bg-gray-50">
                          <td className="px-4 py-3">
                            <div>
                              <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                              <p className="text-xs text-gray-500 font-mono">{item.sku}</p>
                            </div>
                          </td>
                          <td className="px-4 py-3 text-center text-sm text-gray-900">{item.quantity}</td>
                          <td className="px-4 py-3 text-center text-sm text-gray-600">{item.received}</td>
                          <td className="px-4 py-3 text-center">
                            <span className={`text-sm font-medium ${remaining === 0 ? 'text-green-600' : 'text-orange-600'}`}>
                              {remaining}
                            </span>
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              max={remaining}
                              value={receivingNow}
                              onChange={(e) => handleQuantityChange(item.id, e.target.value)}
                              className="w-20 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                            />
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>
              </div>

              {totalReceiving > 0 && (
                <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Package className="w-5 h-5 text-blue-600" />
                      <span className="text-sm font-medium text-blue-900">
                        Total items receiving: {totalReceiving}
                      </span>
                    </div>
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={onClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSave}
              disabled={totalReceiving === 0}
            >
              Confirm Receipt
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
