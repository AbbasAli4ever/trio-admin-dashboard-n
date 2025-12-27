import type { PaymentStatus, OrderStatus, OrderSection } from "@/lib/types/order";

/**
 * Payment Status Options
 * Used for dropdowns and filters across the application
 */
export const PAYMENT_STATUS_OPTIONS = [
  { value: "PAID", label: "Paid" },
  { value: "PENDING", label: "Pending" },
  { value: "REFUNDED", label: "Refunded" },
  { value: "FAILED", label: "Failed" },
] as const;

export const PAYMENT_FILTER_OPTIONS = [
  { value: "all", label: "All Payments" },
  { value: "paid", label: "Paid" },
  { value: "pending", label: "Pending" },
  { value: "refunded", label: "Refunded" },
  { value: "failed", label: "Failed" },
];

/**
 * Order Status Options
 * Represents the lifecycle of an order from creation to completion
 */
export const ORDER_STATUS_OPTIONS = [
  { value: "PENDING", label: "Pending" },
  { value: "CONFIRMED", label: "Confirmed" },
  { value: "PREPARING", label: "Preparing" },
  { value: "READY", label: "Ready" },
  { value: "OUT_FOR_DELIVERY", label: "Out for Delivery" },
  { value: "DELIVERED", label: "Delivered" },
  { value: "CANCELLED", label: "Cancelled" },
] as const;

export const ORDER_FILTER_OPTIONS = [
  { value: "all", label: "All Orders" },
  { value: "pending", label: "Pending" },
  { value: "confirmed", label: "Confirmed" },
  { value: "preparing", label: "Preparing" },
  { value: "ready", label: "Ready" },
  { value: "out_for_delivery", label: "Out for Delivery" },
  { value: "delivered", label: "Delivered" },
  { value: "cancelled", label: "Cancelled" },
];

/**
 * Order Section Options
 */
export const SECTION_OPTIONS = [
  { value: "CAFE", label: "Cafe" },
  { value: "FLOWERS", label: "Flowers" },
  { value: "BOOKS", label: "Books" },
] as const;

/**
 * Status Badge Styles
 * Color-coded classes for displaying status badges
 */
export const PAYMENT_STATUS_STYLES: Record<Lowercase<PaymentStatus>, { class: string; label: string }> = {
  paid: { class: "bg-green-50 text-green-700 border-green-200", label: "Paid" },
  pending: { class: "bg-yellow-50 text-yellow-700 border-yellow-200", label: "Pending" },
  refunded: { class: "bg-gray-50 text-gray-700 border-gray-200", label: "Refunded" },
  failed: { class: "bg-red-50 text-red-700 border-red-200", label: "Failed" },
};

export const ORDER_STATUS_STYLES: Record<Lowercase<OrderStatus>, { class: string; label: string }> = {
  pending: { class: "bg-yellow-50 text-yellow-700 border-yellow-200", label: "Pending" },
  confirmed: { class: "bg-blue-50 text-blue-700 border-blue-200", label: "Confirmed" },
  preparing: { class: "bg-orange-50 text-orange-700 border-orange-200", label: "Preparing" },
  ready: { class: "bg-purple-50 text-purple-700 border-purple-200", label: "Ready" },
  out_for_delivery: { class: "bg-indigo-50 text-indigo-700 border-indigo-200", label: "Out for Delivery" },
  delivered: { class: "bg-green-50 text-green-700 border-green-200", label: "Delivered" },
  cancelled: { class: "bg-red-50 text-red-700 border-red-200", label: "Cancelled" },
};
