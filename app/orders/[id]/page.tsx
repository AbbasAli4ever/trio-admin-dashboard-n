"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, Trash2, Save, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Select } from "@/components/ui/select";
import { useToast } from "@/components/ui/toast";
import { ordersApi } from "@/lib/api/orders";
import type { Order, PaymentStatus, OrderStatus } from "@/lib/types/order";
import { PAYMENT_STATUS_OPTIONS, ORDER_STATUS_OPTIONS, SECTION_OPTIONS } from "@/lib/constants/order";
import { PermissionGuard } from "@/components/rbac/PermissionGuard";
import { Permission } from "@/lib/rbac/types";

export default function OrderDetailPage() {
  const params = useParams();
  const router = useRouter();
  const orderId = params.id as string;
  const toast = useToast();

  const [order, setOrder] = useState<Order | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const [isDeleting, setIsDeleting] = useState(false);

  // View/Edit mode state - default to View mode
  const [isEditMode, setIsEditMode] = useState(false);

  const [paymentStatus, setPaymentStatus] = useState<PaymentStatus>("PENDING");
  const [orderStatus, setOrderStatus] = useState<OrderStatus>("PENDING");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");

  // Track original values for change detection
  const [originalValues, setOriginalValues] = useState({
    paymentStatus: "PENDING" as PaymentStatus,
    orderStatus: "PENDING" as OrderStatus,
    notes: "",
    tags: "",
  });

  // Fetch order data on mount
  useEffect(() => {
    const fetchOrder = async () => {
      try {
        setIsLoading(true);
        setError(null);
        const response = await ordersApi.getOrder(orderId);

        if (response.success && response.data) {
          const orderData = response.data;
          setOrder(orderData);
          setPaymentStatus(orderData.paymentStatus);
          setOrderStatus(orderData.orderStatus);
          setNotes(orderData.notes || "");
          setTags(orderData.tags.join(", "));

          // Set original values for change detection
          setOriginalValues({
            paymentStatus: orderData.paymentStatus,
            orderStatus: orderData.orderStatus,
            notes: orderData.notes || "",
            tags: orderData.tags.join(", "),
          });
        } else {
          setError("Failed to load order");
        }
      } catch (err) {
        console.error("Error fetching order:", err);
        setError(err instanceof Error ? err.message : "Failed to load order");
      } finally {
        setIsLoading(false);
      }
    };

    fetchOrder();
  }, [orderId]);

  const getChangedFields = () => {
    const changes: Partial<Order> = {};

    if (paymentStatus !== originalValues.paymentStatus) {
      changes.paymentStatus = paymentStatus;
    }

    if (orderStatus !== originalValues.orderStatus) {
      changes.orderStatus = orderStatus;
    }

    if (notes !== originalValues.notes) {
      changes.notes = notes;
    }

    const currentTagsString = tags;
    if (currentTagsString !== originalValues.tags) {
      changes.tags = tags.split(",").map(t => t.trim()).filter(Boolean);
    }

    return changes;
  };

  const handleSave = async () => {
    if (!order) return;

    const changedFields = getChangedFields();

    // Check if there are any changes
    if (Object.keys(changedFields).length === 0) {
      toast.info("No changes to save");
      return;
    }

    try {
      setIsSaving(true);
      const response = await ordersApi.updateOrder(orderId, changedFields);

      if (response.success && response.data) {
        setOrder(response.data);

        // Update original values after successful save
        setOriginalValues({
          paymentStatus,
          orderStatus,
          notes,
          tags,
        });

        // Return to view mode on success
        setIsEditMode(false);
        toast.success("Order updated successfully!");
      } else {
        throw new Error("Failed to update order");
      }
    } catch (err) {
      console.error("Error saving order:", err);
      toast.error(err instanceof Error ? err.message : "Failed to save order");
    } finally {
      setIsSaving(false);
    }
  };

  const handleCancel = () => {
    // Revert form values to original
    setPaymentStatus(originalValues.paymentStatus);
    setOrderStatus(originalValues.orderStatus);
    setNotes(originalValues.notes);
    setTags(originalValues.tags);
    // Return to view mode
    setIsEditMode(false);
  };

  const handleDelete = async () => {
    if (!order) return;

    const confirmed = confirm(
      `Are you sure you want to delete order ${order.orderNumber}? This action cannot be undone.`
    );

    if (!confirmed) return;

    try {
      setIsDeleting(true);
      await ordersApi.deleteOrder(orderId);

      toast.success("Order deleted successfully!");
      router.push("/orders");
    } catch (err) {
      console.error("Error deleting order:", err);
      toast.error(err instanceof Error ? err.message : "Failed to delete order");
    } finally {
      setIsDeleting(false);
    }
  };


  if (isLoading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-gray-900 mx-auto"></div>
          <p className="mt-4 text-gray-600">Loading order...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-red-600 mb-4">{error || "Order not found"}</p>
          <Link href="/orders">
            <Button>Back to Orders</Button>
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Action Bar */}
      <div className="bg-[#1a1a1a] border-b border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/orders">
              <button className="p-1.5 hover:bg-[#303030] rounded transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-300" />
              </button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">{order.orderNumber}</span>
              <span className="px-2 py-0.5 bg-green-600 text-white text-xs font-medium rounded">
                Active
              </span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            {isEditMode ? (
              <>
                <Button
                  onClick={handleCancel}
                  variant="outline"
                  className="bg-transparent border-gray-600 text-gray-300 hover:bg-[#303030]"
                >
                  Cancel
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={isSaving}
                  className="bg-blue-600 text-white hover:bg-blue-700 border-0"
                >
                  <Save className="w-4 h-4 mr-2" />
                  {isSaving ? "Updating..." : "Update"}
                </Button>
              </>
            ) : (
              <Button
                onClick={() => setIsEditMode(true)}
                className="bg-blue-600 text-white hover:bg-blue-700 border-0"
              >
                <Pencil className="w-4 h-4 mr-2" />
                Edit
              </Button>
            )}
            <PermissionGuard permission={Permission.DELETE_ORDER}>
              <Button
                onClick={handleDelete}
                disabled={isDeleting}
                variant="outline"
                className="bg-transparent border-red-600 text-red-400 hover:bg-red-600 hover:text-white"
              >
                <Trash2 className="w-4 h-4 mr-2" />
                {isDeleting ? "Deleting..." : "Delete"}
              </Button>
            </PermissionGuard>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Customer Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Customer Name</label>
                  <input
                    type="text"
                    value={order.customer.name}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                  <input
                    type="email"
                    value={order.customer.email}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                  <input
                    type="tel"
                    value="+92 300 1234567"
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
              </div>
            </div>

            {/* Products */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Products</h2>
              <div className="space-y-3">
                {order.items.map((item) => (
                  <div key={item.id} className="flex items-center gap-3 p-3 bg-gray-50 rounded-md">
                    <div className="w-12 h-12 bg-gray-200 rounded"></div>
                    <div className="flex-1">
                      <p className="text-sm font-medium text-gray-900">{item.productName}</p>
                      <p className="text-xs text-gray-500">SKU: {item.sku} • Quantity: {item.quantity}</p>
                    </div>
                    <div className="text-sm font-medium text-gray-900">
                      {order.currency} {item.total.toLocaleString()}
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* Payment Calculation */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Payment</h2>
              <div className="space-y-3">
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Subtotal</span>
                  <span className="text-gray-900">{order.currency} {order.subtotal.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Tax</span>
                  <span className="text-gray-900">{order.currency} {order.tax.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Discount</span>
                  <span className="text-gray-900">-{order.currency} {order.discount.toLocaleString()}</span>
                </div>
                <div className="flex justify-between text-sm">
                  <span className="text-gray-600">Shipping</span>
                  <span className="text-gray-900">{order.currency} {order.shippingCost.toLocaleString()}</span>
                </div>
                <div className="border-t border-gray-200 pt-3 flex justify-between text-base font-semibold">
                  <span className="text-gray-900">Total</span>
                  <span className="text-gray-900">{order.currency} {order.total.toLocaleString()}</span>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            {order.shippingAddress && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Shipping Address</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Full Name</label>
                    <input
                      type="text"
                      value={order.shippingAddress.fullName}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Phone</label>
                    <input
                      type="text"
                      value={order.shippingAddress.phone}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  {order.shippingAddress.email && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Email</label>
                      <input
                        type="text"
                        value={order.shippingAddress.email}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                      />
                    </div>
                  )}
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Address</label>
                    <input
                      type="text"
                      value={order.shippingAddress.address}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">City</label>
                    <input
                      type="text"
                      value={order.shippingAddress.city}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">State/Province</label>
                    <input
                      type="text"
                      value={order.shippingAddress.state}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Postal Code</label>
                    <input
                      type="text"
                      value={order.shippingAddress.postalCode}
                      readOnly
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                    />
                  </div>
                  {order.shippingAddress.country && (
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1">Country</label>
                      <input
                        type="text"
                        value={order.shippingAddress.country}
                        readOnly
                        className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                      />
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Order Details */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Order Details</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                  <Select
                    options={[...SECTION_OPTIONS]}
                    value={order.section}
                    disabled
                    className="w-full bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Order Date</label>
                  <input
                    type="text"
                    value={new Date(order.date).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric'
                    })}
                    readOnly
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
              </div>
            </div>

            {/* Payment Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Payment Status</h2>
              <Select
                options={[...PAYMENT_STATUS_OPTIONS]}
                value={paymentStatus}
                onChange={(e) => setPaymentStatus(e.target.value as PaymentStatus)}
                disabled={!isEditMode}
                className={`w-full ${!isEditMode ? 'bg-gray-50' : ''}`}
              />
            </div>

            {/* Order Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Order Status</h2>
              <Select
                options={[...ORDER_STATUS_OPTIONS]}
                value={orderStatus}
                onChange={(e) => setOrderStatus(e.target.value as OrderStatus)}
                disabled={!isEditMode}
                className={`w-full ${!isEditMode ? 'bg-gray-50' : ''}`}
              />
            </div>

            {/* Notes */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Notes</h2>
              <textarea
                rows={4}
                placeholder="Add notes about this order..."
                className={`w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100  ${!isEditMode ? 'bg-gray-50' : ''}`}
                value={notes}
                onChange={(e) => setNotes(e.target.value)}
                disabled={!isEditMode}
              />
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Tags</h2>
              <input
                type="text"
                placeholder="Add tags (comma separated)..."
                className={`w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100  ${!isEditMode ? 'bg-gray-50' : ''}`}
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                disabled={!isEditMode}
              />
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
