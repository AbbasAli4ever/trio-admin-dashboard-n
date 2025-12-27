"use client";

import { useState, useEffect } from "react";
import type { Order, PaymentStatus, FulfillmentStatus } from "@/lib/types/order";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { StatusDropdown } from "@/components/orders/status-dropdown";
import { ShoppingCart, Coffee, Flower2, BookOpen } from "lucide-react";
import Link from "next/link";

interface OrdersTableProps {
  orders: Order[];
  loading?: boolean;
}

const sectionIcons = {
  cafe: { icon: Coffee, color: "text-green-600" },
  flowers: { icon: Flower2, color: "text-pink-600" },
  books: { icon: BookOpen, color: "text-blue-600" },
};

function formatDate(dateInput: string | Date): string {
  const date = typeof dateInput === "string" ? new Date(dateInput) : dateInput;
  if (Number.isNaN(date.getTime())) {
    return "—";
  }
  const now = new Date();
  const diffMs = now.getTime() - date.getTime();
  const diffMins = Math.floor(diffMs / 60000);
  const diffHours = Math.floor(diffMs / 3600000);
  const diffDays = Math.floor(diffMs / 86400000);

  if (diffMins < 60) {
    return `${diffMins} min ago`;
  } else if (diffHours < 24) {
    return `${diffHours} hour${diffHours > 1 ? "s" : ""} ago`;
  } else if (diffDays < 7) {
    return `${diffDays} day${diffDays > 1 ? "s" : ""} ago`;
  }

  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

function formatCurrency(amount: number, currency: string): string {
  try {
    return new Intl.NumberFormat("en-US", {
      style: "currency",
      currency,
    }).format(amount);
  } catch {
    return `${currency} ${amount.toFixed(2)}`;
  }
}

type SectionKey = keyof typeof sectionIcons;

const normalizeSection = (section: Order["section"]): SectionKey => {
  const lowercase = section.toLowerCase() as SectionKey;
  if (sectionIcons[lowercase]) {
    return lowercase;
  }
  return "cafe";
};

const toLowerPaymentStatus = (status: PaymentStatus): string => String(status).toLowerCase();
const toLowerFulfillmentStatus = (status: FulfillmentStatus): string => String(status).toLowerCase();

export function OrdersTable({ orders, loading }: OrdersTableProps) {
  const [localOrders, setLocalOrders] = useState(orders);

  const handleStatusChange = (orderId: string, type: "payment" | "fulfillment", newStatus: string) => {
    const statusKey = type === "payment" ? "paymentStatus" : "fulfillmentStatus";
    setLocalOrders((prevOrders) =>
      prevOrders.map((order) =>
        order.id === orderId
          ? {
              ...order,
              [statusKey]: newStatus.toUpperCase(),
            } as Order
          : order
      )
    );
    console.log(`Order ${orderId} ${type} status changed to: ${newStatus}`);
  };

  useEffect(() => {
    setLocalOrders(orders);
  }, [orders]);

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-12">
              <Checkbox />
            </TableHead>
            <TableHead>Order</TableHead>
            <TableHead>Date</TableHead>
            <TableHead>Customer</TableHead>
            <TableHead>Section</TableHead>
            <TableHead>Payment</TableHead>
            <TableHead>Fulfillment</TableHead>
            <TableHead>Items</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {loading ? (
            <TableRow>
              <TableCell colSpan={9} className="py-12 text-center text-gray-500">
                Loading orders...
              </TableCell>
            </TableRow>
          ) : localOrders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-12 text-gray-500">
                <div className="flex flex-col items-center gap-3">
                  <ShoppingCart className="w-12 h-12 text-gray-300" />
                  <p>No orders found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            localOrders.map((order) => {
              const sectionKey = normalizeSection(order.section);
              const SectionIcon = sectionIcons[sectionKey].icon;
              const sectionColor = sectionIcons[sectionKey].color;
              const paymentStatus = toLowerPaymentStatus(order.paymentStatus);
              const fulfillmentStatus = toLowerFulfillmentStatus(order.fulfillmentStatus);
              const itemsCount = order.itemsCount ?? order.items?.length ?? 0;
              const total =
                typeof order.total === "number"
                  ? formatCurrency(order.total, order.currency)
                  : order.totalFormatted ?? order.total;
              const sectionLabel = sectionKey.charAt(0).toUpperCase() + sectionKey.slice(1);

              return (
                <TableRow key={order.id} className="cursor-pointer hover:bg-gray-50">
                  <TableCell>
                    <Checkbox />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/orders/${order.id}`}
                      className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                    >
                      {order.orderNumber}
                    </Link>
                  </TableCell>
                  <TableCell className="text-gray-600 text-sm">
                    {formatDate(order.date)}
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{order.customer.name}</p>
                      <p className="text-xs text-gray-500">{order.customer.email}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <SectionIcon className={`w-4 h-4 ${sectionColor}`} strokeWidth={1.5} />
                      <span className="text-sm text-gray-700 capitalize">{sectionLabel}</span>
                    </div>
                  </TableCell>
                  <TableCell>
                    <StatusDropdown
                      currentStatus={paymentStatus}
                      type="payment"
                      orderId={order.id}
                      onStatusChange={(id, status) => handleStatusChange(id, "payment", status)}
                    />
                  </TableCell>
                  <TableCell>
                    <StatusDropdown
                      currentStatus={fulfillmentStatus}
                      type="fulfillment"
                      orderId={order.id}
                      onStatusChange={(id, status) => handleStatusChange(id, "fulfillment", status)}
                    />
                  </TableCell>
                  <TableCell className="text-gray-600">{itemsCount}</TableCell>
                  <TableCell className="text-right font-medium text-gray-900">
                    {order.totalFormatted || total}
                  </TableCell>
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
