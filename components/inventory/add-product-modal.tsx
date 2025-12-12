"use client";

import { useState } from "react";
import { X, Package } from "lucide-react";
import { Button } from "@/components/ui/button";
import { InventoryItem } from "@/lib/data";

interface AddProductModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAdd: (product: Omit<InventoryItem, "id">) => void;
}

export function AddProductModal({ isOpen, onClose, onAdd }: AddProductModalProps) {
  const [formData, setFormData] = useState({
    productName: "",
    sku: "",
    section: "cafe" as "cafe" | "flowers" | "books",
    variant: "",
    onHand: 0,
    committed: 0,
    location: "Main Store",
    supplier: "",
    costPrice: "",
    sellingPrice: "",
    reorderPoint: 0,
    reorderQuantity: 0,
    unit: "units",
    barcode: "",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleChange = (field: string, value: string | number) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    // Clear error when user starts typing
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.productName.trim()) {
      newErrors.productName = "Product name is required";
    }
    if (!formData.sku.trim()) {
      newErrors.sku = "SKU is required";
    }
    if (!formData.costPrice || parseFloat(formData.costPrice) <= 0) {
      newErrors.costPrice = "Valid cost price is required";
    }
    if (!formData.sellingPrice || parseFloat(formData.sellingPrice) <= 0) {
      newErrors.sellingPrice = "Valid selling price is required";
    }
    if (formData.onHand < 0) {
      newErrors.onHand = "On hand quantity cannot be negative";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const available = formData.onHand - formData.committed;
    let status: InventoryItem["status"] = "in_stock";
    if (available <= 0) {
      status = "out_of_stock";
    } else if (available <= formData.reorderPoint) {
      status = "low_stock";
    }

    const newProduct: Omit<InventoryItem, "id"> = {
      productName: formData.productName.trim(),
      sku: formData.sku.trim().toUpperCase(),
      section: formData.section,
      variant: formData.variant.trim() || undefined,
      available,
      onHand: formData.onHand,
      committed: formData.committed,
      incoming: 0,
      location: formData.location,
      supplier: formData.supplier.trim() || undefined,
      costPrice: `Rs ${parseFloat(formData.costPrice).toFixed(2)}`,
      sellingPrice: `Rs ${parseFloat(formData.sellingPrice).toFixed(2)}`,
      status,
      lastRestocked: new Date(),
      reorderPoint: formData.reorderPoint,
      reorderQuantity: formData.reorderQuantity,
      unit: formData.unit,
      barcode: formData.barcode.trim() || undefined,
    };

    onAdd(newProduct);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      productName: "",
      sku: "",
      section: "cafe",
      variant: "",
      onHand: 0,
      committed: 0,
      location: "Main Store",
      supplier: "",
      costPrice: "",
      sellingPrice: "",
      reorderPoint: 0,
      reorderQuantity: 0,
      unit: "units",
      barcode: "",
    });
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
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-3xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Package className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Add New Product</h2>
                <p className="text-sm text-gray-500 mt-0.5">Add a new product to your inventory</p>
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
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Product Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.productName}
                      onChange={(e) => handleChange("productName", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.productName ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., Cappuccino"
                    />
                    {errors.productName && (
                      <p className="text-xs text-red-500 mt-1">{errors.productName}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      SKU <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.sku}
                      onChange={(e) => handleChange("sku", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.sku ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., CAF-CAP-001"
                    />
                    {errors.sku && (
                      <p className="text-xs text-red-500 mt-1">{errors.sku}</p>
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
                      Variant
                    </label>
                    <input
                      type="text"
                      value={formData.variant}
                      onChange={(e) => handleChange("variant", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., Large, Medium"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Barcode
                    </label>
                    <input
                      type="text"
                      value={formData.barcode}
                      onChange={(e) => handleChange("barcode", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., 1234567890123"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Unit
                    </label>
                    <select
                      value={formData.unit}
                      onChange={(e) => handleChange("unit", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="units">Units</option>
                      <option value="kg">Kilograms</option>
                      <option value="lbs">Pounds</option>
                      <option value="liters">Liters</option>
                      <option value="boxes">Boxes</option>
                      <option value="pieces">Pieces</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Inventory */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Inventory</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      On Hand Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.onHand}
                      onChange={(e) => handleChange("onHand", parseInt(e.target.value) || 0)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.onHand ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.onHand && (
                      <p className="text-xs text-red-500 mt-1">{errors.onHand}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Committed
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.committed}
                      onChange={(e) => handleChange("committed", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Location
                    </label>
                    <input
                      type="text"
                      value={formData.location}
                      onChange={(e) => handleChange("location", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                </div>
              </div>

              {/* Pricing */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Pricing</h3>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Cost Price (Rs) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.costPrice}
                      onChange={(e) => handleChange("costPrice", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.costPrice ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="0.00"
                    />
                    {errors.costPrice && (
                      <p className="text-xs text-red-500 mt-1">{errors.costPrice}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Selling Price (Rs) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="0.01"
                      value={formData.sellingPrice}
                      onChange={(e) => handleChange("sellingPrice", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.sellingPrice ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="0.00"
                    />
                    {errors.sellingPrice && (
                      <p className="text-xs text-red-500 mt-1">{errors.sellingPrice}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Supplier
                    </label>
                    <input
                      type="text"
                      value={formData.supplier}
                      onChange={(e) => handleChange("supplier", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="e.g., ABC Suppliers"
                    />
                  </div>
                </div>
              </div>

              {/* Reorder Settings */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Reorder Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reorder Point
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.reorderPoint}
                      onChange={(e) => handleChange("reorderPoint", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Alert when stock falls below this level
                    </p>
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Reorder Quantity
                    </label>
                    <input
                      type="number"
                      min="0"
                      value={formData.reorderQuantity}
                      onChange={(e) => handleChange("reorderQuantity", parseInt(e.target.value) || 0)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Suggested quantity to reorder
                    </p>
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
              Add Product
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
