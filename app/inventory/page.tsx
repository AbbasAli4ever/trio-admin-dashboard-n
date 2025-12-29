// "use client";

// import { useState, useMemo } from "react";
// import { mockInventoryItems, InventoryItem } from "@/lib/data";
// import { InventoryTable } from "@/components/inventory/inventory-table";
// import { InventoryDetailModal } from "@/components/inventory/inventory-detail-modal";
// import { StockAdjustmentModal } from "@/components/inventory/stock-adjustment-modal";
// import { AddProductModal } from "@/components/inventory/add-product-modal";
// import { Button } from "@/components/ui/button";
// import {
//   Package,
//   Search,
//   Download,
//   Upload,
//   Plus,
//   ChevronDown,
//   AlertTriangle,
//   CheckCircle2,
//   X,
// } from "lucide-react";

// type InventorySectionFilter = "all" | InventoryItem["section"];
// type InventoryStatusFilter =
//   | "all"
//   | "in_stock"
//   | "low_stock"
//   | "out_of_stock"
//   | "discontinued";

// const isInventorySection = (value: string): value is InventoryItem["section"] => {
//   return value === "cafe" || value === "flowers" || value === "books";
// };

// const isInventoryStatus = (value: string): value is InventoryItem["status"] => {
//   return value === "in_stock" || value === "low_stock" || value === "out_of_stock" || value === "discontinued";
// };

// const parseInventorySection = (value: string): InventoryItem["section"] => {
//   const normalized = value.toLowerCase();
//   return isInventorySection(normalized) ? normalized : "cafe";
// };

// const parseInventoryStatus = (value: string): InventoryItem["status"] => {
//   const normalized = value.toLowerCase();
//   return isInventoryStatus(normalized) ? normalized : "in_stock";
// };

export default function InventoryPage() {
  return <div>Inventory page is currently disabled</div>;
}

/*
export default function InventoryPage() {
  const [items, setItems] = useState<InventoryItem[]>(mockInventoryItems);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedSection, setSelectedSection] = useState<InventorySectionFilter>("all");
  const [selectedStatus, setSelectedStatus] = useState<InventoryStatusFilter>("all");
  const [selectedItems, setSelectedItems] = useState<string[]>([]);
  const [selectedItem, setSelectedItem] = useState<InventoryItem | null>(null);
  const [isDetailModalOpen, setIsDetailModalOpen] = useState(false);
  const [isAdjustmentModalOpen, setIsAdjustmentModalOpen] = useState(false);
  const [isAddProductModalOpen, setIsAddProductModalOpen] = useState(false);
  const [adjustmentItem, setAdjustmentItem] = useState<InventoryItem | null>(null);

  // Filter items
  const filteredItems = useMemo(() => {
    return items.filter((item) => {
      const matchesSearch =
        item.productName.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.sku.toLowerCase().includes(searchQuery.toLowerCase());
      const matchesSection = selectedSection === "all" || item.section === selectedSection;
      const matchesStatus = selectedStatus === "all" || item.status === selectedStatus;
      return matchesSearch && matchesSection && matchesStatus;
    });
  }, [items, searchQuery, selectedSection, selectedStatus]);

  // Stats
  const stats = useMemo(() => {
    return {
      total: items.length,
      inStock: items.filter((i) => i.status === "in_stock").length,
      lowStock: items.filter((i) => i.status === "low_stock").length,
      outOfStock: items.filter((i) => i.status === "out_of_stock").length,
    };
  }, [items]);

  const handleItemClick = (item: InventoryItem) => {
    setSelectedItem(item);
    setIsDetailModalOpen(true);
  };

  const handleAdjustStock = (item: InventoryItem) => {
    setAdjustmentItem(item);
    setIsDetailModalOpen(false);
    setIsAdjustmentModalOpen(true);
  };

  const handleSaveAdjustment = (itemId: string, newQuantity: number, reason: string, notes: string) => {
    setItems((prevItems) =>
      prevItems.map((item) => {
        if (item.id === itemId) {
          const available = newQuantity - item.committed;
          let status: InventoryItem["status"] = "in_stock";
          if (available <= 0) status = "out_of_stock";
          else if (available <= item.reorderPoint) status = "low_stock";

          return {
            ...item,
            onHand: newQuantity,
            available,
            status,
            lastRestocked: new Date(),
          };
        }
        return item;
      })
    );
    console.log(`Stock adjusted: ${itemId}, New Qty: ${newQuantity}, Reason: ${reason}, Notes: ${notes}`);
  };

  const handleAddProduct = (product: Omit<InventoryItem, "id">) => {
    const newProduct: InventoryItem = {
      ...product,
      id: `INV-${Date.now()}`,
    };
    setItems((prevItems) => [newProduct, ...prevItems]);
  };

  const handleBulkExport = () => {
    const itemsToExport =
      selectedItems.length > 0
        ? items.filter((item) => selectedItems.includes(item.id))
        : items;

    // Create CSV content
    const headers = [
      "SKU",
      "Product Name",
      "Section",
      "Available",
      "Price",
      "Status",
      "Reorder Point",
      "Reorder Quantity",
    ];
    const csvRows = [headers.join(",")];

    itemsToExport.forEach((item) => {
      const row = [
        item.sku,
        `"${item.productName}"`,
        item.section,
        item.available,
        item.sellingPrice.replace("Rs ", ""),
        item.status,
        item.reorderPoint || 0,
        item.reorderQuantity || 0,
      ];
      csvRows.push(row.join(","));
    });

    const csvContent = csvRows.join("\n");
    const blob = new Blob([csvContent], { type: "text/csv" });
    const url = window.URL.createObjectURL(blob);
    const link = document.createElement("a");
    link.href = url;
    link.download = `inventory-export-${new Date().toISOString().split("T")[0]}.csv`;
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    window.URL.revokeObjectURL(url);

    alert(`Exported ${itemsToExport.length} items successfully!`);
  };

  const handleBulkImport = () => {
    const input = document.createElement("input");
    input.type = "file";
    input.accept = ".csv";
    input.onchange = (event: Event) => {
      const file = (event.target as HTMLInputElement).files?.[0];
      if (!file) return;

      const reader = new FileReader();
      reader.onload = (event) => {
        const csv = event.target?.result as string;
        const lines = csv.split("\n");

        const newItems: InventoryItem[] = [];
        for (let i = 1; i < lines.length; i++) {
          if (!lines[i].trim()) continue;

          const values = lines[i].split(",");
          if (values.length < 8) continue;

          const section = parseInventorySection(values[2]);
          const status = parseInventoryStatus(values[5]);
          const available = parseInt(values[3], 10) || 0;
          const sellingPrice = values[4]?.trim() || "0";

          newItems.push({
            id: `INV-${Date.now()}-${i}`,
            sku: values[0],
            productName: values[1].replace(/"/g, ""),
            section,
            available,
            onHand: available,
            committed: 0,
            incoming: 0,
            location: "Main Store",
            costPrice: "Rs 0",
            sellingPrice: sellingPrice.startsWith("Rs")
              ? sellingPrice
              : `Rs ${sellingPrice}`,
            status,
            reorderPoint: parseInt(values[6], 10) || 0,
            reorderQuantity: parseInt(values[7], 10) || 0,
            lastRestocked: new Date(),
            unit: "units",
          });
        }

        setItems((prev) => [...newItems, ...prev]);
        alert(`Imported ${newItems.length} items successfully!`);
      };
      reader.readAsText(file);
    };
    input.click();
  };

  const activeFiltersCount =
    (selectedSection !== "all" ? 1 : 0) + (selectedStatus !== "all" ? 1 : 0);

  return (
    <div className="h-full flex flex-col">
      {/* Header */}
      <div className="p-6 border-b border-gray-200 bg-white">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h1 className="text-2xl font-semibold text-gray-900">Inventory</h1>
            <p className="text-sm text-gray-600 mt-1">Manage your stock levels and inventory</p>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" onClick={handleBulkImport}>
              <Upload className="w-4 h-4 mr-2" />
              Import
            </Button>
            <Button variant="outline" onClick={handleBulkExport}>
              <Download className="w-4 h-4 mr-2" />
              Export
            </Button>
            <Button onClick={() => setIsAddProductModalOpen(true)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Product
            </Button>
          </div>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-4 gap-4 mb-6">
          <div className="bg-gray-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <Package className="w-4 h-4 text-gray-500" />
              <span className="text-xs text-gray-600">Total Items</span>
            </div>
            <p className="text-2xl font-semibold text-gray-900">{stats.total}</p>
          </div>
          <div className="bg-green-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <CheckCircle2 className="w-4 h-4 text-green-600" />
              <span className="text-xs text-green-700">In Stock</span>
            </div>
            <p className="text-2xl font-semibold text-green-900">{stats.inStock}</p>
          </div>
          <div className="bg-yellow-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-yellow-600" />
              <span className="text-xs text-yellow-700">Low Stock</span>
            </div>
            <p className="text-2xl font-semibold text-yellow-900">{stats.lowStock}</p>
          </div>
          <div className="bg-red-50 rounded-lg p-4">
            <div className="flex items-center gap-2 mb-1">
              <AlertTriangle className="w-4 h-4 text-red-600" />
              <span className="text-xs text-red-700">Out of Stock</span>
            </div>
            <p className="text-2xl font-semibold text-red-900">{stats.outOfStock}</p>
          </div>
        </div>

        {/* Filters Bar */}
        <div className="flex items-center gap-3">
          {/* Search */}
          <div className="flex-1 relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
            <input
              type="text"
              placeholder="Search by product name or SKU..."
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
                setSelectedSection(e.target.value as InventorySectionFilter)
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
                setSelectedStatus(e.target.value as InventoryStatusFilter)
              }
              className="appearance-none pl-4 pr-10 py-2 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent bg-white cursor-pointer"
            >
              <option value="all">All Status</option>
              <option value="in_stock">In Stock</option>
              <option value="low_stock">Low Stock</option>
              <option value="out_of_stock">Out of Stock</option>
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
      {selectedItems.length > 0 && (
        <div className="px-6 py-3 bg-blue-50 border-b border-blue-200">
          <div className="flex items-center justify-between">
            <p className="text-sm text-blue-700 font-medium">
              {selectedItems.length} item{selectedItems.length > 1 ? "s" : ""} selected
            </p>
            <div className="flex items-center gap-3">
              <Button variant="outline" size="sm" onClick={handleBulkExport}>
                <Download className="w-4 h-4 mr-2" />
                Export Selected
              </Button>
              <Button
                variant="outline"
                size="sm"
                onClick={() => setSelectedItems([])}
              >
                Clear Selection
              </Button>
            </div>
          </div>
        </div>
      )}

      {/* Table */}
      <div className="flex-1 overflow-auto p-6">
        <InventoryTable
          items={filteredItems}
          onItemClick={handleItemClick}
          selectedItems={selectedItems}
          onSelectionChange={setSelectedItems}
        />
      </div>

      {/* Modals */}
      <InventoryDetailModal
        item={selectedItem}
        isOpen={isDetailModalOpen}
        onClose={() => {
          setIsDetailModalOpen(false);
          setSelectedItem(null);
        }}
        onAdjustStock={handleAdjustStock}
      />

      <StockAdjustmentModal
        item={adjustmentItem}
        isOpen={isAdjustmentModalOpen}
        onClose={() => {
          setIsAdjustmentModalOpen(false);
          setAdjustmentItem(null);
        }}
        onSave={handleSaveAdjustment}
      />

      <AddProductModal
        isOpen={isAddProductModalOpen}
 
*/       onClose={() => setIsAddProductModalOpen(false)}
        onAdd={handleAddProduct}
      />
    </div>
  );
}
