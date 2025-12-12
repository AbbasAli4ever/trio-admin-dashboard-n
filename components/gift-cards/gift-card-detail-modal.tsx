"use client";

import { X, Gift, Mail, Phone, Calendar, User, History, DollarSign, Copy, CheckCircle2, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { GiftCard } from "@/lib/data";
import { useState } from "react";

interface GiftCardDetailModalProps {
  giftCard: GiftCard | null;
  isOpen: boolean;
  onClose: () => void;
}

export function GiftCardDetailModal({ giftCard, isOpen, onClose }: GiftCardDetailModalProps) {
  const [copied, setCopied] = useState(false);

  if (!isOpen || !giftCard) return null;

  const getStatusColor = (status: GiftCard["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700 border-green-200";
      case "used":
        return "bg-gray-50 text-gray-700 border-gray-200";
      case "expired":
        return "bg-red-50 text-red-700 border-red-200";
      case "cancelled":
        return "bg-red-50 text-red-700 border-red-200";
      default:
        return "bg-gray-50 text-gray-700 border-gray-200";
    }
  };

  const designColors = {
    cafe: "from-amber-500 via-orange-500 to-red-500",
    flowers: "from-pink-500 via-rose-500 to-fuchsia-500",
    books: "from-blue-500 via-indigo-500 to-purple-500",
    custom: "from-gray-400 to-gray-600",
  };

  const handleCopyCode = () => {
    navigator.clipboard.writeText(giftCard.code);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const usagePercentage = ((giftCard.initialValue - giftCard.balance) / giftCard.initialValue) * 100;

  return (
    <>
      {/* Backdrop */}
      <div
        className="fixed inset-0 bg-black/50 z-50 animate-in fade-in duration-200"
        onClick={onClose}
      />

      {/* Modal */}
      <div className="fixed inset-x-0 top-20 z-50 mx-auto max-w-4xl px-4 animate-in slide-in-from-top-4 duration-200 max-h-[85vh] flex">
        <div className="bg-white rounded-lg shadow-2xl border border-gray-200 overflow-hidden flex flex-col w-full">
          {/* Header */}
          <div className="flex items-center justify-between px-6 py-4 border-b border-gray-200 flex-shrink-0">
            <div className="flex items-center gap-3">
              <div className="p-2 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg">
                <Gift className="w-5 h-5 text-white" />
              </div>
              <div>
                <h2 className="text-lg font-semibold text-gray-900">Gift Card Details</h2>
                <p className="text-sm text-gray-500 mt-0.5">{giftCard.code}</p>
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
              {/* Card Preview */}
              <div className={`relative h-56 bg-gradient-to-br ${designColors[giftCard.design]} rounded-xl p-6 overflow-hidden`}>
                <div className="absolute inset-0 bg-black/10"></div>
                <div className="absolute top-0 right-0 w-48 h-48 bg-white/10 rounded-full -mr-24 -mt-24"></div>
                <div className="absolute bottom-0 left-0 w-40 h-40 bg-white/10 rounded-full -ml-20 -mb-20"></div>

                <div className="relative h-full flex flex-col justify-between text-white">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <Sparkles className="w-6 h-6" />
                      <span className="text-lg font-semibold">TRIO Gift Card</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-xs font-medium border capitalize ${getStatusColor(giftCard.status)} bg-white/90 backdrop-blur-sm`}>
                      {giftCard.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-sm opacity-75 mb-2">Card Code</p>
                    <div className="flex items-center gap-3">
                      <p className="text-2xl font-bold tracking-wider">{giftCard.code}</p>
                      <button
                        onClick={handleCopyCode}
                        className="p-2 bg-white/20 hover:bg-white/30 rounded transition-colors backdrop-blur-sm"
                      >
                        {copied ? (
                          <CheckCircle2 className="w-5 h-5" />
                        ) : (
                          <Copy className="w-5 h-5" />
                        )}
                      </button>
                    </div>
                  </div>

                  <div className="flex items-end justify-between">
                    <div>
                      <p className="text-sm opacity-75">Current Balance</p>
                      <p className="text-4xl font-bold">Rs {giftCard.balance.toLocaleString()}</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm opacity-75">Initial Value</p>
                      <p className="text-xl font-semibold">Rs {giftCard.initialValue.toLocaleString()}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Usage Bar */}
              <div>
                <div className="flex justify-between text-sm text-gray-600 mb-2">
                  <span>Card Usage</span>
                  <span>{usagePercentage.toFixed(0)}% Used</span>
                </div>
                <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                  <div
                    className={`h-full bg-gradient-to-r ${designColors[giftCard.design]} transition-all duration-300`}
                    style={{ width: `${usagePercentage}%` }}
                  ></div>
                </div>
                <div className="flex justify-between text-xs text-gray-500 mt-1">
                  <span>Rs 0</span>
                  <span>Rs {giftCard.initialValue.toLocaleString()}</span>
                </div>
              </div>

              {/* Recipient Info */}
              <div>
                <h3 className="text-sm font-medium text-gray-900 mb-4">Recipient Information</h3>
                <div className="grid grid-cols-2 gap-4">
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Issued To</p>
                      <p className="font-medium text-gray-900">{giftCard.issuedTo}</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Mail className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Email</p>
                      <p className="font-medium text-gray-900">{giftCard.email}</p>
                    </div>
                  </div>
                  {giftCard.phone && (
                    <div className="flex items-start gap-3">
                      <Phone className="w-5 h-5 text-gray-400 mt-0.5" />
                      <div>
                        <p className="text-sm text-gray-500">Phone</p>
                        <p className="font-medium text-gray-900">{giftCard.phone}</p>
                      </div>
                    </div>
                  )}
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Issued Date</p>
                      <p className="font-medium text-gray-900">
                        {giftCard.issuedDate.toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <Calendar className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Expiry Date</p>
                      <p className="font-medium text-gray-900">
                        {giftCard.expiryDate.toLocaleDateString("en-US", {
                          month: "long",
                          day: "numeric",
                          year: "numeric",
                        })}
                      </p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <User className="w-5 h-5 text-gray-400 mt-0.5" />
                    <div>
                      <p className="text-sm text-gray-500">Created By</p>
                      <p className="font-medium text-gray-900">{giftCard.createdBy}</p>
                    </div>
                  </div>
                </div>
              </div>

              {/* Personal Message */}
              {giftCard.message && (
                <div>
                  <h3 className="text-sm font-medium text-gray-900 mb-2">Personal Message</h3>
                  <div className="bg-gradient-to-br from-purple-50 to-pink-50 rounded-lg p-4 border border-purple-100">
                    <p className="text-sm text-gray-700 italic">
                      &ldquo;{giftCard.message}&rdquo;
                    </p>
                  </div>
                </div>
              )}

              {/* Usage History */}
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <History className="w-5 h-5 text-gray-400" />
                  <h3 className="text-sm font-medium text-gray-900">Usage History ({giftCard.usageHistory.length})</h3>
                </div>
                {giftCard.usageHistory.length > 0 ? (
                  <div className="border border-gray-200 rounded-lg overflow-hidden">
                    <table className="w-full">
                      <thead className="bg-gray-50">
                        <tr>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Date</th>
                          <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Order</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Amount Used</th>
                          <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Remaining</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-gray-200">
                        {giftCard.usageHistory.map((usage) => (
                          <tr key={usage.id}>
                            <td className="px-4 py-3 text-sm text-gray-600">
                              {usage.date.toLocaleDateString("en-US", {
                                month: "short",
                                day: "numeric",
                                year: "numeric",
                              })}
                            </td>
                            <td className="px-4 py-3 text-sm font-medium text-blue-600">{usage.orderNumber}</td>
                            <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">
                              -Rs {usage.amount.toLocaleString()}
                            </td>
                            <td className="px-4 py-3 text-sm text-gray-600 text-right">
                              Rs {usage.remainingBalance.toLocaleString()}
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                ) : (
                  <div className="bg-gray-50 rounded-lg p-8 text-center">
                    <DollarSign className="w-10 h-10 text-gray-400 mx-auto mb-2" />
                    <p className="text-sm text-gray-600">No usage history yet</p>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Footer */}
          <div className="flex items-center justify-between px-6 py-4 bg-gray-50 border-t border-gray-200 flex-shrink-0">
            <div className="text-sm text-gray-600">
              {giftCard.balance > 0 ? (
                <span>Remaining balance: <strong className="text-gray-900">Rs {giftCard.balance.toLocaleString()}</strong></span>
              ) : (
                <span className="text-gray-500">This gift card has been fully used</span>
              )}
            </div>
            <div className="flex items-center gap-3">
              <Button variant="outline" onClick={handleCopyCode}>
                <Copy className="w-4 h-4 mr-2" />
                {copied ? "Copied!" : "Copy Code"}
              </Button>
              <Button variant="outline" onClick={onClose}>
                Close
              </Button>
            </div>
          </div>
        </div>
      </div>
    </>
  );
}
