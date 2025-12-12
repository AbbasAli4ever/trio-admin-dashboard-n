"use client";

import { useState, useMemo } from "react";
import { mockPurchaseOrders, PurchaseOrder } from "@/lib/data";
import { PurchaseOrdersTable } from "@/components/purchase-orders/purchase-orders-table";
import { PurchaseOrderDetailModal } from "@/components/purchase-orders/purchase-order-detail-modal";
import { ReceiveStockModal } from "@/components/purchase-orders/receive-stock-modal";
import { CreatePOModal } from "@/components/purchase-orders/create-po-modal";
import { Button } from "@/components/ui/button";
import {
  FileText,
  Search,
  Plus,
  Download,
  ChevronDown,
  X,
  CheckCircle2,
  AlertTriangle,
} from "lucide-react";

type PurchaseOrderSectionFilter = "all" | PurchaseOrder["section"];
type PurchaseOrderStatusFilter = "all" | PurchaseOrder["status"];

export default function PurchaseOrdersPage() {
  const [orders, setOrders] = useState<PurchaseOrder[]>(mockPurchaseOrders);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<PurchaseOrderSectionFilter>("all");
  const [selectedStatus, setSelectedStatus] = useState<PurchaseOrderStatusFilter>("all");
  const [selectedOrders, setSelectedOrders] = useState<string[]>([]);
  const [selectedOrder, setSelectedOrder] = useState<PurchaseOrder | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isReceiveModalOpen, setIsReceiveModalOpen] = useState(false);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [receivingOrder, setReceivingOrder] = useState<PurchaseOrder | null>(null);

  // Filter orders
  const filteredOrders = useMemo(() => {
    return orders.filter((order) => {
      const matchesSearch =
        order.poNumber.toLowerCase().includes(searchQuery.toLowerCase()) ||
        order.supplier.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSection = selectedSection === "all" || order.section === selectedSection;
      const matchesStatus = selectedStatus === "all" || order.status === selectedStatus;
      return matchesSearch && matchesSection && matchesStatus;
    });
  }, [orders, searchQuery, selectedSection, selectedStatus]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: orders.length,
      draft: orders.filter((o) => o.status === "draft").length,
      ordered: orders.filter((o) => o.status === "ordered").length,
      receiving: orders.filter((o) => o.status === "receiving").length,
    };
  }, [orders]);

  const handleOrderClick = (order: PurchaseOrder) => {
    setSelectedOrder(order);
    setIsDetailModalOpen(true);
  };

  const handleReceiveStock = (order: PurchaseOrder) => {
    setReceivingOrder(order);
    setIsDetailModalOpen(false);
    setIsReceiveModalOpen(true);
  };

  const handleSaveReceipt = (orderId: string, receivedQuantities: Record<string, number>) => {
    setOrders(prevOrders =>
      prevOrders.map(order => {
        if (order.id === orderId) {
          const updatedItems = order.items.map(item => ({
            ...item,
            received: item.received + (receivedQuantities[item.id] || 0),
          }));

          const allReceived = updatedItems.every(item => item.received === item.quantity);
          const someReceived = updatedItems.some(item => item.received > 0);

          let newStatus: PurchaseOrder["status"] = order.status;
          if (allReceived) {
            newStatus = "received";
          } else if (someReceived) {
            newStatus = "receiving";
          }

          return {
            ...order,
            items: updatedItems,
            status: newStatus,
            receivedDate: allReceived ? new Date() : order.receivedDate,
          };
        }
        return order;
      })
    );
  };

  const handleCreatePO = (po: Omit<PurchaseOrder, "id" | "poNumber">) => {
    const newPO: PurchaseOrder = {
      ...po,
      id: `PO-${Date.now()}`,
      poNumber: `PO-${1000 + orders.length + 1}`,
    };
    setOrders(prevOrders => [newPO, ...prevOrders]);
  };

  const activeFiltersCount =
    (selectedSection !== "all" ? 1 : 0) + (selectedStatus !== "all" ? 1 : 0);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Purchase Orders</h1>
            <p className="text-sm text-gray-600 mt-1">Manage supplier orders and inventory restocking</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline">
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => setIsCreateModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Create PO
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Total POs</span>
            </div>
            <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <FileText className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Draft</span>
            </div>
            <p className="text-2xl font-semibold text-gray-900">{stats.draft}</p>
          </div>
          <div className="bg-blue-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-blue-600" />
              <span className="text-xs text-blue-700">Ordered</span>
            </div>
            <p className="text-2xl font-semibold text-blue-900">{stats.ordered}</p>
          </div>
          <div className="bg-orange-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-orange-600" />
              <span className="text-xs text-orange-700">Receiving</span>
            </div>
            <p className="text-2xl font-semibold text-orange-900">{stats.receiving}</p>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by PO number or supplier..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>

          {/* Section Filter */}
          <div className="relative">
            <select
              value={selectedSection}
              onChange={(e) =>
                setSelectedSection(e.target.value as PurchaseOrderSectionFilter)
              }
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer"
            >
              <option value="all">All Sections</option>
              <option value="cafe">Cafe</option>
              <option value="flowers">Flowers</option>
              <option value="books">Books</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Status Filter */}
          <div className="relative">
            <select
              value={selectedStatus}
              onChange={(e) =>
                setSelectedStatus(e.target.value as PurchaseOrderStatusFilter)
              }
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="draft">Draft</option>
              <option value="pending">Pending</option>
              <option value="ordered">Ordered</option>
              <option value="receiving">Receiving</option>
              <option value="received">Received</option>
              <option value="cancelled">Cancelled</option>
            </select>
            <ChevronDown className="absolute right-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
          </div>

          {/* Clear Filters */}
          {activeFiltersCount > 0 && (
            <Button
              variant="outline"
              onClick={() => {
                setSelectedSection("all");
                setSelectedStatus("all");
              }}
            >
              <X className="w-4 h-4 mr-2" />
              Clear Filters ({activeFiltersCount})
            </Button>
          )}
        </div>
      </div>

      {/* Bulk Actions Bar */}
      {selectedOrders.length > 0 && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <p className="text-sm text-blue-700 font-medium">
              {selectedOrders.length} order{selectedOrders.length > 1 ? "s" : ""} selected
            </p>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm">
                <Download className="w-4 h-4 mr-2" />
                Export Selected
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedOrders([])}
              >
                Clear Selection
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <PurchaseOrdersTable
          orders={filteredOrders}
          selectedOrders={selectedOrders}
          onSelectionChange={setSelectedOrders}
          onOrderClick={handleOrderClick}
        />
      </div>

      {/* Modals */}
      <PurchaseOrderDetailModal
        order={selectedOrder}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedOrder(null);
        }}
        onReceiveStock={handleReceiveStock}
      />

      <ReceiveStockModal
        order={receivingOrder}
        isOpen={isReceiveModalOpen}
        onClose={() => {
          setIsReceiveModalOpen(false);
          setReceivingOrder(null);
        }}
        onSave={handleSaveReceipt}
      />

      <CreatePOModal
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        onCreate={handleCreatePO}
      />
    </div>
  );
}
