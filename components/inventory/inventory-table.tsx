"use client";

import { InventoryItem } from "@/lib/data";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Checkbox } from "@/components/ui/checkbox";
import { Coffee, Flower2, BookOpen, Package, AlertTriangle, CheckCircle2 } from "lucide-react";
import { cn } from "@/lib/utils";

interface InventoryTableProps {
  items: InventoryItem[];
  onItemClick: (item: InventoryItem) => void;
  selectedItems: string[];
  onSelectionChange: (itemIds: string[]) => void;
}

const sectionIcons = {
  cafe: { icon: Coffee, color: "text-green-600" },
  flowers: { icon: Flower2, color: "text-pink-600" },
  books: { icon: BookOpen, color: "text-blue-600" },
};

const statusConfig = {
  in_stock: {
    label: "In stock",
    icon: CheckCircle2,
    bgColor: "bg-green-50",
    textColor: "text-green-700",
    iconColor: "text-green-600",
  },
  low_stock: {
    label: "Low stock",
    icon: AlertTriangle,
    bgColor: "bg-yellow-50",
    textColor: "text-yellow-700",
    iconColor: "text-yellow-600",
  },
  out_of_stock: {
    label: "Out of stock",
    icon: AlertTriangle,
    bgColor: "bg-red-50",
    textColor: "text-red-700",
    iconColor: "text-red-600",
  },
  discontinued: {
    label: "Discontinued",
    icon: Package,
    bgColor: "bg-gray-50",
    textColor: "text-gray-700",
    iconColor: "text-gray-600",
  },
};

export function InventoryTable({
  items,
  onItemClick,
  selectedItems,
  onSelectionChange,
}: InventoryTableProps) {
  const isAllSelected = items.length > 0 && selectedItems.length === items.length;

  const handleSelectAll = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange(items.map((item) => item.id));
    } else {
      onSelectionChange([]);
    }
  };

  const handleSelectItem = (itemId: string) => (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.checked) {
      onSelectionChange([...selectedItems, itemId]);
    } else {
      onSelectionChange(selectedItems.filter((id) => id !== itemId));
    }
  };

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <Table>
        <TableHeader>
          <TableRow className="bg-gray-50">
            <TableHead className="w-12">
              <Checkbox
                checked={isAllSelected}
                onChange={handleSelectAll}
              />
            </TableHead>
            <TableHead>Product</TableHead>
            <TableHead>SKU</TableHead>
            <TableHead>Section</TableHead>
            <TableHead>Location</TableHead>
            <TableHead className="text-right">Available</TableHead>
            <TableHead className="text-right">On hand</TableHead>
            <TableHead className="text-right">Committed</TableHead>
            <TableHead className="text-right">Incoming</TableHead>
            <TableHead>Status</TableHead>
          </TableRow>
        </TableHeader>
        <TableBody>
          {items.length === 0 ? (
            <TableRow>
              <TableCell colSpan={10} className="text-center py-12 text-gray-500">
                <div className="flex flex-col items-center gap-3">
                  <Package className="w-12 h-12 text-gray-300" />
                  <p>No inventory items found</p>
                  <p className="text-sm">Try adjusting your search or filters</p>
                </div>
              </TableCell>
            </TableRow>
          ) : (
            items.map((item) => {
              const SectionIcon = sectionIcons[item.section].icon;
              const sectionColor = sectionIcons[item.section].color;
              const status = statusConfig[item.status];
              const StatusIcon = status.icon;

              return (
                <TableRow
                  key={item.id}
                  className="cursor-pointer hover:bg-gray-50"
                  onClick={() => onItemClick(item)}
                >
                  <TableCell onClick={(e) => e.stopPropagation()}>
                    <Checkbox
                      checked={selectedItems.includes(item.id)}
                      onChange={handleSelectItem(item.id)}
                    />
                  </TableCell>
                  <TableCell>
                    <div>
                      <p className="font-medium text-gray-900">{item.productName}</p>
                      {item.variant && (
                        <p className="text-xs text-gray-500">{item.variant}</p>
                      )}
                    </div>
                  </TableCell>
                  <TableCell className="text-gray-600 text-sm font-mono">
                    {item.sku}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <SectionIcon className={`w-4 h-4 ${sectionColor}`} strokeWidth={1.5} />
                      <span className="text-sm text-gray-700 capitalize">{item.section}</span>
                    </div>
                  </TableCell>
                  <TableCell className="text-sm text-gray-600">
                    {item.location}
                  </TableCell>
                  <TableCell className="text-right font-medium text-gray-900">
                    {item.available} {item.unit}
                  </TableCell>
                  <TableCell className="text-right text-gray-600">
                    {item.onHand}
                  </TableCell>
                  <TableCell className="text-right text-gray-600">
                    {item.committed}
                  </TableCell>
                  <TableCell className="text-right text-gray-600">
                    {item.incoming}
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
                </TableRow>
              );
            })
          )}
        </TableBody>
      </Table>
    </div>
  );
}
