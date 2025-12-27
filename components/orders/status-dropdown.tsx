"use client";

import { useState } from "react";
import { cn } from "@/lib/utils";
import { PAYMENT_STATUS_STYLES, ORDER_STATUS_STYLES } from "@/lib/constants/order";

interface StatusDropdownProps {
  currentStatus: string;
  type: "payment" | "order";
  orderId: string;
  onStatusChange?: (orderId: string, newStatus: string) => void;
}

export function StatusDropdown({ currentStatus, type, orderId, onStatusChange }: StatusDropdownProps) {
  const [status, setStatus] = useState(currentStatus);

  const statusStyles = type === "payment" ? PAYMENT_STATUS_STYLES : ORDER_STATUS_STYLES;
  const statuses = Object.entries(statusStyles).map(([value, { label, class: className }]) => ({
    value,
    label,
    class: className,
  }));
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
