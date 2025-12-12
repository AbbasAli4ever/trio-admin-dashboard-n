"use client";

import { PurchaseOrder } from "@/lib/data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Coffee, Flower2, BookOpen, FileText, Clock, CheckCircle2, XCircle, AlertTriangle } from "lucide-react";
import { cn } from "@/lib/utils";
import Link from "next/link";

interface PurchaseOrdersTableProps {
  orders: PurchaseOrder[];
  selectedOrders: string[];
  onSelectionChange: (orderIds: string[]) => void;
  onOrderClick: (order: PurchaseOrder) => void;
}

const sectionIcons = {
  cafe: { icon: Coffee, color: "text-green-600" },
  flowers: { icon: Flower2, color: "text-pink-600" },
  books: { icon: BookOpen, color: "text-blue-600" },
};

const statusConfig = {
  draft: {
    label: "Draft",
    icon: FileText,
    bgColor: "bg-gray-50",
    textColor: "text-gray-700",
    iconColor: "text-gray-600",
  },
  pending: {
    label: "Pending",
    icon: Clock,
    bgColor: "bg-yellow-50",
    textColor: "text-yellow-700",
    iconColor: "text-yellow-600",
  },
  ordered: {
    label: "Ordered",
    icon: CheckCircle2,
    bgColor: "bg-blue-50",
    textColor: "text-blue-700",
    iconColor: "text-blue-600",
  },
  receiving: {
    label: "Receiving",
    icon: AlertTriangle,
    bgColor: "bg-orange-50",
    textColor: "text-orange-700",
    iconColor: "text-orange-600",
  },
  received: {
    label: "Received",
    icon: CheckCircle2,
    bgColor: "bg-green-50",
    textColor: "text-green-700",
    iconColor: "text-green-600",
  },
  cancelled: {
    label: "Cancelled",
    icon: XCircle,
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    iconColor: "text-red-600",
  },
};

function formatDate(date: Date): string {
  return date.toLocaleDateString("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  });
}

export function PurchaseOrdersTable({
  orders,
  selectedOrders,
  onSelectionChange,
  onOrderClick,
}: PurchaseOrdersTableProps) {
  const isAllSelected = orders.length > 0 && selectedOrders.length === orders.length;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange(orders.map((order) => order.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectOrder = (orderId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange([...selectedOrders, orderId]);
    } else {
      onSelectionChange(selectedOrders.filter((id) => id !== orderId));
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-12">
              <Checkbox checked={isAllSelected} onChange={handleSelectAll} />
            </TableHead>
            <TableHead>PO Number</TableHead>
            <TableHead>Supplier</TableHead>
            <TableHead>Section</TableHead>
            <TableHead>Order Date</TableHead>
            <TableHead>Expected</TableHead>
            <TableHead>Items</TableHead>
            <TableHead>Status</TableHead>
            <TableHead className="text-right">Total</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {orders.length === 0 ? (
            <TableRow>
              <TableCell colSpan={9} className="text-center py-12 text-gray-500">
                <div className="flex flex-col items-center gap-3">
                  <FileText className="w-12 h-12 text-gray-300" />
                  <p>No purchase orders found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            orders.map((order) => {
              const SectionIcon = sectionIcons[order.section].icon;
              const sectionColor = sectionIcons[order.section].color;
              const status = statusConfig[order.status];
              const StatusIcon = status.icon;

              return (
                <TableRow
                  key={order.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => onOrderClick(order)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedOrders.includes(order.id)}
                      onChange={handleSelectOrder(order.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <Link
                      href={`/purchase-orders/${order.id}`}
                      className="font-medium text-blue-600 hover:text-blue-700 hover:underline"
                      onClick={(e) => e.stopPropagation()}
                    >
                      {order.poNumber}
                    </Link>
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{order.supplier}</p>
                      <p className="text-xs text-gray-500">{order.destination}</p>
                    </div>
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <SectionIcon className={`w-4 h-4 ${sectionColor}`} strokeWidth={1.5} />
                      <span className="text-sm text-gray-700 capitalize">{order.section}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {formatDate(order.orderDate)}
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {order.expectedDate ? formatDate(order.expectedDate) : "—"}
                  </TableCell>
                  <TableCell className="text-gray-600">
                    {order.items.length} item{order.items.length > 1 ? "s" : ""}
                  </TableCell>
                  <TableCell>
                    <div
                      className={cn(
                        "inline-flex items-center gap-1.5 px-2 py-1 rounded-md text-xs font-medium",
                        status.bgColor,
                        status.textColor
                      )}
                    >
                      <StatusIcon className={cn("w-3.5 h-3.5", status.iconColor)} />
                      {status.label}
                    </div>
                  </TableCell>
                  <TableCell className="text-right font-medium text-gray-900">
                    {order.total}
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
