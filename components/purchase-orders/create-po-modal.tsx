"use client";

import { useState } from "react";
import { X, FileText, Plus, Trash2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { PurchaseOrder, PurchaseOrderItem } from "@/lib/data";

interface CreatePOModalProps {
  isOpen: boolean;
  onClose: () => void;
  onCreate: (po: Omit<PurchaseOrder, "id" | "poNumber">) => void;
}

interface POItemForm {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  unitPrice: string;
  received: number;
}

export function CreatePOModal({ isOpen, onClose, onCreate }: CreatePOModalProps) {
  const [formData, setFormData] = useState({
    supplier: "",
    section: "cafe" as "cafe" | "flowers" | "books",
    destination: "Main Store",
    expectedDate: "",
    notes: "",
    shipping: "0",
    tax: "0",
    createdBy: "Admin User",
  });

  const [items, setItems] = useState<POItemForm[]>([
    {
      id: "1",
      productName: "",
      sku: "",
      quantity: 0,
      unitPrice: "",
      received: 0,
    },
  ]);

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const handleItemChange = (id: string, field: keyof POItemForm, value: string | number) => {
    setItems(prev =>
      prev.map(item =>
        item.id === id ? { ...item, [field]: value } : item
      )
    );
  };

  const handleAddItem = () => {
    setItems(prev => [
      ...prev,
      {
        id: `${Date.now()}`,
        productName: "",
        sku: "",
        quantity: 0,
        unitPrice: "",
        received: 0,
      },
    ]);
  };

  const handleRemoveItem = (id: string) => {
    if (items.length > 1) {
      setItems(prev => prev.filter(item => item.id !== id));
    }
  };

  const calculateSubtotal = () => {
    return items.reduce((sum, item) => {
      const price = parseFloat(item.unitPrice) || 0;
      return sum + (price * item.quantity);
    }, 0);
  };

  const calculateTotal = () => {
    const subtotal = calculateSubtotal();
    const shipping = parseFloat(formData.shipping) || 0;
    const tax = parseFloat(formData.tax) || 0;
    return subtotal + shipping + tax;
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.supplier.trim()) {
      newErrors.supplier = "Supplier is required";
    }
    if (!formData.destination.trim()) {
      newErrors.destination = "Destination is required";
    }

    // Validate items
    const validItems = items.filter(item =>
      item.productName.trim() &&
      item.sku.trim() &&
      item.quantity > 0 &&
      parseFloat(item.unitPrice) > 0
    );

    if (validItems.length === 0) {
      newErrors.items = "At least one valid item is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const validItems: PurchaseOrderItem[] = items
      .filter(item =>
        item.productName.trim() &&
        item.sku.trim() &&
        item.quantity > 0 &&
        parseFloat(item.unitPrice) > 0
      )
      .map(item => {
        const costPrice = parseFloat(item.unitPrice);
        const total = costPrice * item.quantity;
        return {
          id: item.id,
          productName: item.productName.trim(),
          sku: item.sku.trim().toUpperCase(),
          quantity: item.quantity,
          received: 0,
          costPrice: `Rs ${costPrice.toFixed(2)}`,
          total: `Rs ${total.toFixed(2)}`,
        };
      });

    const subtotal = calculateSubtotal();
    const shipping = parseFloat(formData.shipping) || 0;
    const tax = parseFloat(formData.tax) || 0;
    const total = subtotal + shipping + tax;

    const newPO: Omit<PurchaseOrder, "id" | "poNumber"> = {
      supplier: formData.supplier.trim(),
      section: formData.section,
      status: "draft",
      orderDate: new Date(),
      expectedDate: formData.expectedDate ? new Date(formData.expectedDate) : undefined,
      items: validItems,
      subtotal: `Rs ${subtotal.toFixed(2)}`,
      tax: `Rs ${tax.toFixed(2)}`,
      shipping: `Rs ${shipping.toFixed(2)}`,
      total: `Rs ${total.toFixed(2)}`,
      notes: formData.notes.trim() || undefined,
      createdBy: formData.createdBy,
      destination: formData.destination.trim(),
    };

    onCreate(newPO);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      supplier: "",
      section: "cafe",
      destination: "Main Store",
      expectedDate: "",
      notes: "",
      shipping: "0",
      tax: "0",
      createdBy: "Admin User",
    });
    setItems([
      {
        id: "1",
        productName: "",
        sku: "",
        quantity: 0,
        unitPrice: "",
        received: 0,
      },
    ]);
    setErrors({});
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
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-5xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <FileText className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Create Purchase Order</h2>
                <p className="text-sm text-gray-500 mt-0.5">Add a new purchase order for your inventory</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-gray-100 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Basic Information */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Basic Information</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Supplier <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.supplier}
                      onChange={(e) => handleChange("supplier", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.supplier ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., ABC Suppliers"
                    />
                    {errors.supplier && (
                      <p className="text-xs text-red-500 mt-1">{errors.supplier}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Section <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.section}
                      onChange={(e) => handleChange("section", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="cafe">Cafe</option>
                      <option value="flowers">Flowers</option>
                      <option value="books">Books</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Destination <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.destination}
                      onChange={(e) => handleChange("destination", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.destination ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., Main Store"
                    />
                    {errors.destination && (
                      <p className="text-xs text-red-500 mt-1">{errors.destination}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expected Delivery Date
                    </label>
                    <input
                      type="date"
                      value={formData.expectedDate}
                      onChange={(e) => handleChange("expectedDate", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Notes
                    </label>
                    <input
                      type="text"
                      value={formData.notes}
                      onChange={(e) => handleChange("notes", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Additional notes or instructions"
                    />
                  </div>
                </div>
              </div>

              {/* Items */}
              <div>
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-sm font-medium text-gray-900">Items</h3>
                  <Button variant="outline" size="sm" onClick={handleAddItem}>
                    <Plus className="w-4 h-4 mr-2" />
                    Add Item
                  </Button>
                </div>

                {errors.items && (
                  <p className="text-xs text-red-500 mb-2">{errors.items}</p>
                )}

                <div className="border border-gray-200 rounded-lg overflow-hidden">
                  <table className="w-full">
                    <thead className="bg-gray-50">
                      <tr>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Product Name</th>
                        <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">SKU</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Quantity</th>
                        <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Unit Price (Rs)</th>
                        <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total</th>
                        <th className="px-4 py-3 w-12"></th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-gray-200">
                      {items.map((item) => (
                        <tr key={item.id}>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={item.productName}
                              onChange={(e) => handleItemChange(item.id, "productName", e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="Product name"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="text"
                              value={item.sku}
                              onChange={(e) => handleItemChange(item.id, "sku", e.target.value)}
                              className="w-full px-2 py-1 border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500"
                              placeholder="SKU"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              value={item.quantity}
                              onChange={(e) => handleItemChange(item.id, "quantity", parseInt(e.target.value) || 0)}
                              className="w-20 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 mx-auto block"
                            />
                          </td>
                          <td className="px-4 py-3">
                            <input
                              type="number"
                              min="0"
                              step="0.01"
                              value={item.unitPrice}
                              onChange={(e) => handleItemChange(item.id, "unitPrice", e.target.value)}
                              className="w-24 px-2 py-1 text-center border border-gray-300 rounded focus:outline-none focus:ring-2 focus:ring-blue-500 mx-auto block"
                              placeholder="0.00"
                            />
                          </td>
                          <td className="px-4 py-3 text-right font-medium text-gray-900">
                            Rs {((parseFloat(item.unitPrice) || 0) * item.quantity).toFixed(2)}
                          </td>
                          <td className="px-4 py-3 text-center">
                            <button
                              onClick={() => handleRemoveItem(item.id)}
                              disabled={items.length === 1}
                              className={`p-1 rounded transition-colors ${
                                items.length === 1
                                  ? "text-gray-300 cursor-not-allowed"
                                  : "text-red-600 hover:bg-red-50"
                              }`}
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Financial Summary */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Financial Details</h3>
                <div className="bg-gray-50 rounded-lg p-4 space-y-3">
                  <div className="flex justify-between items-center text-sm">
                    <span className="text-gray-600">Subtotal</span>
                    <span className="font-medium text-gray-900">Rs {calculateSubtotal().toFixed(2)}</span>
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Shipping (Rs)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.shipping}
                        onChange={(e) => handleChange("shipping", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                      />
                    </div>
                    <div>
                      <label className="block text-xs font-medium text-gray-700 mb-1">
                        Tax (Rs)
                      </label>
                      <input
                        type="number"
                        min="0"
                        step="0.01"
                        value={formData.tax}
                        onChange={(e) => handleChange("tax", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="0.00"
                      />
                    </div>
                  </div>

                  <div className="flex justify-between items-center pt-3 border-t border-gray-200">
                    <span className="font-medium text-gray-900">Total</span>
                    <span className="text-xl font-bold text-blue-600">Rs {calculateTotal().toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button onClick={handleSubmit}>
              Create Purchase Order
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
