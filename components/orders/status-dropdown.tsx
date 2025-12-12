"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";

interface StatusDropdownProps {
  currentStatus: string;
  type: "payment" | "fulfillment";
  orderId: string;
  onStatusChange?: (orderId: string, newStatus: string) => void;
}

const paymentStatuses = [
  { value: "paid", label: "Paid", class: "bg-green-50 text-green-700 border-green-200" },
  { value: "pending", label: "Pending", class: "bg-yellow-50 text-yellow-700 border-yellow-200" },
  { value: "refunded", label: "Refunded", class: "bg-gray-50 text-gray-700 border-gray-200" },
  { value: "failed", label: "Failed", class: "bg-red-50 text-red-700 border-red-200" },
];

const fulfillmentStatuses = [
  { value: "fulfilled", label: "Fulfilled", class: "bg-green-50 text-green-700 border-green-200" },
  { value: "unfulfilled", label: "Unfulfilled", class: "bg-gray-50 text-gray-700 border-gray-200" },
  { value: "partial", label: "Partial", class: "bg-blue-50 text-blue-700 border-blue-200" },
  { value: "scheduled", label: "Scheduled", class: "bg-purple-50 text-purple-700 border-purple-200" },
];

export function StatusDropdown({ currentStatus, type, orderId, onStatusChange }: StatusDropdownProps) {
  const [status, setStatus] = useState(currentStatus);

  const statuses = type === "payment" ? paymentStatuses : fulfillmentStatuses;
  const currentStatusData = statuses.find((s) => s.value === status);

  const handleChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
    const newStatus = e.target.value;
    setStatus(newStatus);
    if (onStatusChange) {
      onStatusChange(orderId, newStatus);
    }
  };

  return (
    <select
      value={status}
      onChange={handleChange}
      className={cn(
        "appearance-none px-2 py-1 text-xs font-medium rounded-full border cursor-pointer focus:outline-none focus:ring-2 focus:ring-shopify-green focus:ring-offset-1",
        currentStatusData?.class
      )}
      style={{
        backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='12' viewBox='0 0 12 12'%3E%3Cpath fill='currentColor' d='M6 9L1 4h10z'/%3E%3C/svg%3E")`,
        backgroundRepeat: "no-repeat",
        backgroundPosition: "right 0.3rem center",
        backgroundSize: "0.65rem",
        paddingRight: "1.5rem",
      }}
    >
      {statuses.map((s) => (
        <option key={s.value} value={s.value}>
          {s.label}
        </option>
      ))}
    </select>
  );
}
