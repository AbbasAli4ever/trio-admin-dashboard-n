"use client";

import { useState } from "react";
import { X, Gift, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GiftCard } from "@/lib/data";

interface IssueGiftCardModalProps {
  isOpen: boolean;
  onClose: () => void;
  onIssue: (giftCard: Omit<GiftCard, "id" | "code" | "usageHistory">) => void;
}

export function IssueGiftCardModal({ isOpen, onClose, onIssue }: IssueGiftCardModalProps) {
  const [formData, setFormData] = useState({
    issuedTo: "",
    email: "",
    phone: "",
    initialValue: "",
    design: "cafe" as "cafe" | "flowers" | "books" | "custom",
    message: "",
    expiryMonths: "12",
    createdBy: "Admin User",
  });

  const [errors, setErrors] = useState<Record<string, string>>({});

  if (!isOpen) return null;

  const handleChange = (field: string, value: string) => {
    setFormData(prev => ({ ...prev, [field]: value }));
    if (errors[field]) {
      setErrors(prev => ({ ...prev, [field]: "" }));
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!formData.issuedTo.trim()) {
      newErrors.issuedTo = "Recipient name is required";
    }
    if (!formData.email.trim()) {
      newErrors.email = "Email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) {
      newErrors.email = "Invalid email address";
    }
    if (!formData.initialValue || parseFloat(formData.initialValue) <= 0) {
      newErrors.initialValue = "Valid amount is required";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = () => {
    if (!validate()) return;

    const value = parseFloat(formData.initialValue);
    const expiryDate = new Date();
    expiryDate.setMonth(expiryDate.getMonth() + parseInt(formData.expiryMonths));

    const newGiftCard: Omit<GiftCard, "id" | "code" | "usageHistory"> = {
      balance: value,
      initialValue: value,
      status: "active",
      issuedTo: formData.issuedTo.trim(),
      email: formData.email.trim(),
      phone: formData.phone.trim() || undefined,
      issuedDate: new Date(),
      expiryDate,
      design: formData.design,
      message: formData.message.trim() || undefined,
      createdBy: formData.createdBy,
    };

    onIssue(newGiftCard);
    handleClose();
  };

  const handleClose = () => {
    setFormData({
      issuedTo: "",
      email: "",
      phone: "",
      initialValue: "",
      design: "cafe",
      message: "",
      expiryMonths: "12",
      createdBy: "Admin User",
    });
    setErrors({});
    onClose();
  };

  const designOptions = [
    {
      value: "cafe",
      label: "Cafe",
      gradient: "from-amber-500 via-orange-500 to-red-500",
      description: "Perfect for coffee lovers",
    },
    {
      value: "flowers",
      label: "Flowers",
      gradient: "from-pink-500 via-rose-500 to-fuchsia-500",
      description: "For special occasions",
    },
    {
      value: "books",
      label: "Books",
      gradient: "from-blue-500 via-indigo-500 to-purple-500",
      description: "For book enthusiasts",
    },
    {
      value: "custom",
      label: "Custom",
      gradient: "from-gray-400 to-gray-600",
      description: "Generic gift card",
    },
  ];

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
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0 bg-gradient-to-r from-purple-50 to-pink-50">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <Gift className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Issue Gift Card</h2>
                <p className="text-sm text-gray-500 mt-0.5">Create a new gift card for your customer</p>
              </div>
            </div>
            <button
              onClick={handleClose}
              className="p-2 hover:bg-white/50 rounded transition-colors"
            >
              <X className="w-5 h-5 text-gray-500" />
            </button>
          </div>

          {/* Content */}
          <div className="flex-1 overflow-y-auto p-6">
            <div className="space-y-6">
              {/* Recipient Information */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Recipient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Recipient Name <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={formData.issuedTo}
                      onChange={(e) => handleChange("issuedTo", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                        errors.issuedTo ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., John Doe"
                    />
                    {errors.issuedTo && (
                      <p className="text-xs text-red-500 mt-1">{errors.issuedTo}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Email Address <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="email"
                      value={formData.email}
                      onChange={(e) => handleChange("email", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                        errors.email ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., john@example.com"
                    />
                    {errors.email && (
                      <p className="text-xs text-red-500 mt-1">{errors.email}</p>
                    )}
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Phone Number (Optional)
                    </label>
                    <input
                      type="tel"
                      value={formData.phone}
                      onChange={(e) => handleChange("phone", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="e.g., +92 300 1234567"
                    />
                  </div>
                </div>
              </div>

              {/* Gift Card Details */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Gift Card Details</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Amount (Rs) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="100"
                      value={formData.initialValue}
                      onChange={(e) => handleChange("initialValue", e.target.value)}
                      className={`w-full px-3 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500 ${
                        errors.initialValue ? "border-red-500" : "border-gray-300"
                      }`}
                      placeholder="e.g., 5000"
                    />
                    {errors.initialValue && (
                      <p className="text-xs text-red-500 mt-1">{errors.initialValue}</p>
                    )}
                  </div>

                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Expiry Period
                    </label>
                    <select
                      value={formData.expiryMonths}
                      onChange={(e) => handleChange("expiryMonths", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                    >
                      <option value="6">6 Months</option>
                      <option value="12">12 Months</option>
                      <option value="24">24 Months</option>
                      <option value="36">36 Months</option>
                    </select>
                  </div>

                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Personal Message (Optional)
                    </label>
                    <textarea
                      value={formData.message}
                      onChange={(e) => handleChange("message", e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-purple-500"
                      placeholder="Add a personalized message for the recipient"
                      rows={3}
                    />
                  </div>
                </div>
              </div>

              {/* Design Selection */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Choose Design</h3>
                <div className="grid grid-cols-2 gap-4">
                  {designOptions.map((option) => (
                    <button
                      key={option.value}
                      onClick={() => handleChange("design", option.value)}
                      className={`relative p-4 rounded-lg border-2 transition-all ${
                        formData.design === option.value
                          ? "border-purple-500 ring-2 ring-purple-200"
                          : "border-gray-200 hover:border-gray-300"
                      }`}
                    >
                      <div className={`h-24 rounded-lg bg-gradient-to-br ${option.gradient} mb-3 flex items-center justify-center`}>
                        <Sparkles className="w-8 h-8 text-white/80" />
                      </div>
                      <div className="text-left">
                        <p className="font-medium text-gray-900">{option.label}</p>
                        <p className="text-xs text-gray-500">{option.description}</p>
                      </div>
                      {formData.design === option.value && (
                        <div className="absolute top-2 right-2 w-6 h-6 bg-purple-500 rounded-full flex items-center justify-center">
                          <svg className="w-4 h-4 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
                          </svg>
                        </div>
                      )}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-end gap-3 px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <Button variant="outline" onClick={handleClose}>
              Cancel
            </Button>
            <Button
              onClick={handleSubmit}
              className="bg-gradient-to-r from-purple-600 to-pink-600 hover:from-purple-700 hover:to-pink-700"
            >
              <Gift className="w-4 h-4 mr-2" />
              Issue Gift Card
            </Button>
          </div>
        </div>
      </div>
    </>
  );
}
