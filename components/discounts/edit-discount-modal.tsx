"use client";

import { useState, useEffect } from "react";
import { X, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Discount } from "@/lib/discount-data";

interface EditDiscountModalProps {
  isOpen: boolean;
  onClose: () => void;
  onUpdate: (id: string, discount: Omit<Discount, "id" | "usageCount">) => void;
  discount: Discount | null;
}

export function EditDiscountModal({ isOpen, onClose, onUpdate, discount }: EditDiscountModalProps) {
  const [formData, setFormData] = useState({
    code: "",
    type: "percentage" as Discount["type"],
    value: "",
    status: "active" as Discount["status"],
    usageLimit: "",
    minimumPurchase: "",
    startDate: "",
    endDate: "",
    appliesTo: "all" as Discount["appliesTo"],
    customerEligibility: "everyone" as Discount["customerEligibility"],
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (discount) {
      // Parse the value back to number
      let numericValue = "";
      if (discount.type === "percentage") {
        numericValue = discount.value.replace("%", "");
      } else if (discount.type === "fixed") {
        numericValue = discount.value.replace("Rs ", "");
      }

      // Parse minimum purchase
      const minPurchase = discount.minimumPurchase
        ? discount.minimumPurchase.replace("Rs ", "")
        : "";

      setFormData({
        code: discount.code,
        type: discount.type,
        value: numericValue,
        status: discount.status,
        usageLimit: discount.usageLimit?.toString() || "",
        minimumPurchase: minPurchase,
        startDate: discount.startDate.toISOString().split("T")[0],
        endDate: discount.endDate ? discount.endDate.toISOString().split("T")[0] : "",
        appliesTo: discount.appliesTo,
        customerEligibility: discount.customerEligibility,
      });
    }
  }, [discount]);

  if (!isOpen || !discount) return null;

  const handleChange = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors((prev) => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.code.trim()) {
      newErrors.code = "Discount code is required";
    }
    if ((formData.type === "percentage" || formData.type === "fixed") && !formData.value.trim()) {
      newErrors.value = "Discount value is required";
    }
    if (!formData.startDate) {
      newErrors.startDate = "Start date is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    let displayValue = "";
    switch (formData.type) {
      case "percentage":
        displayValue = `${formData.value}%`;
        break;
      case "fixed":
        displayValue = `Rs ${formData.value}`;
        break;
      case "free_shipping":
        displayValue = "Free Shipping";
        break;
      case "bogo":
        displayValue = "Buy 1 Get 1";
        break;
    }

    const updatedDiscount: Omit<Discount, "id" | "usageCount"> = {
      code: formData.code.trim().toUpperCase(),
      type: formData.type,
      value: displayValue,
      status: formData.status,
      usageLimit: formData.usageLimit ? parseInt(formData.usageLimit) : undefined,
      minimumPurchase: formData.minimumPurchase ? `Rs ${formData.minimumPurchase}` : undefined,
      startDate: new Date(formData.startDate),
      endDate: formData.endDate ? new Date(formData.endDate) : undefined,
      appliesTo: formData.appliesTo,
      customerEligibility: formData.customerEligibility,
    };

    onUpdate(discount.id, updatedDiscount);
    handleClose();
  };

  const handleClose = () => {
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
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-2xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-blue-50 rounded-lg">
                <Tag className="w-5 h-5 text-blue-600" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Edit Discount</h2>
                <p className="text-sm text-gray-500 mt-0.5">Update discount code settings</p>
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
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Discount Code <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.code}
                      onChange={(e) => handleChange("code", e.target.value.toUpperCase())}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.code ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., WELCOME10"
                    />
                    {errors.code && <p className="text-xs text-red-500 mt-1">{errors.code}</p>}
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Discount Type
                      </label>
                      <select
                        value={formData.type}
                        onChange={(e) => handleChange("type", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      >
                        <option value="percentage">Percentage</option>
                        <option value="fixed">Fixed Amount</option>
                        <option value="free_shipping">Free Shipping</option>
                        <option value="bogo">Buy One Get One</option>
                      </select>
                    </div>

                    {(formData.type === "percentage" || formData.type === "fixed") && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Value <span className="text-red-500">*</span>
                        </label>
                        <div className="relative">
                          <input
                            type="number"
                            value={formData.value}
                            onChange={(e) => handleChange("value", e.target.value)}
                            className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                              errors.value ? "border-red-500" : "border-gray-300"
                            }`}
                            placeholder={formData.type === "percentage" ? "10" : "500"}
                          />
                          {formData.type === "percentage" && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                              %
                            </span>
                          )}
                          {formData.type === "fixed" && (
                            <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                              Rs
                            </span>
                          )}
                        </div>
                        {errors.value && <p className="text-xs text-red-500 mt-1">{errors.value}</p>}
                      </div>
                    )}

                    {(formData.type === "free_shipping" || formData.type === "bogo") && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1">
                          Value
                        </label>
                        <input
                          type="text"
                          value={
                            formData.type === "free_shipping" ? "Free Shipping" : "Buy 1 Get 1"
                          }
                          disabled
                          className="w-full px-3 py-2 border border-gray-300 rounded-lg bg-gray-50 text-gray-600"
                        />
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Usage Settings */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Usage Settings</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Usage Limit (Optional)
                    </label>
                    <input
                      type="number"
                      value={formData.usageLimit}
                      onChange={(e) => handleChange("usageLimit", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      placeholder="Unlimited"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Minimum Purchase (Optional)
                    </label>
                    <div className="relative">
                      <input
                        type="number"
                        value={formData.minimumPurchase}
                        onChange={(e) => handleChange("minimumPurchase", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                        placeholder="No minimum"
                      />
                      <span className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-500">
                        Rs
                      </span>
                    </div>
                  </div>
                </div>
              </div>

              {/* Schedule */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Schedule</h3>
                <div className="space-y-4">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        Start Date <span className="text-red-500">*</span>
                      </label>
                      <input
                        type="date"
                        value={formData.startDate}
                        onChange={(e) => handleChange("startDate", e.target.value)}
                        className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                          errors.startDate ? "border-red-500" : "border-gray-300"
                        }`}
                      />
                      {errors.startDate && (
                        <p className="text-xs text-red-500 mt-1">{errors.startDate}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">
                        End Date (Optional)
                      </label>
                      <input
                        type="date"
                        value={formData.endDate}
                        onChange={(e) => handleChange("endDate", e.target.value)}
                        className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Status</label>
                    <select
                      value={formData.status}
                      onChange={(e) => handleChange("status", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="active">Active</option>
                      <option value="scheduled">Scheduled</option>
                      <option value="expired">Expired</option>
                    </select>
                  </div>
                </div>
              </div>

              {/* Applies To */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Applies To</h3>
                <div className="space-y-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Products
                    </label>
                    <select
                      value={formData.appliesTo}
                      onChange={(e) => handleChange("appliesTo", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="all">All Products</option>
                      <option value="specific_products">Specific Products</option>
                      <option value="specific_collections">Specific Collections</option>
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Customer Eligibility
                    </label>
                    <select
                      value={formData.customerEligibility}
                      onChange={(e) => handleChange("customerEligibility", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
                    >
                      <option value="everyone">Everyone</option>
                      <option value="specific_customers">Specific Customers</option>
                      <option value="customer_groups">Customer Groups</option>
                    </select>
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
              <Tag className="w-4 h-4 mr-2" />
              Update Discount
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
