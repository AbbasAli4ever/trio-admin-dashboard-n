"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { ArrowLeft, Plus, X, Search } from "lucide-react";

interface OrderItem {
  product: string;
  quantity: number;
  price: string;
}

export default function NewOrderPage() {
  const router = useRouter();

  const [items, setItems] = useState<OrderItem[]>([{ product: "", quantity: 1, price: "" }]);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  // Shipping address
  const [shippingFirstName, setShippingFirstName] = useState("");
  const [shippingLastName, setShippingLastName] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingZip, setShippingZip] = useState("");

  // Order details
  const [section, setSection] = useState("cafe");
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentStatus, setPaymentStatus] = useState("pending");
  const [fulfillmentStatus, setFulfillmentStatus] = useState("unfulfilled");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");

  // Payment details
  const [subtotal, setSubtotal] = useState("0");
  const [tax, setTax] = useState("0");
  const [shipping, setShipping] = useState("0");

  const [errors, setErrors] = useState<Record<string, string>>({});

  // Calculate total
  const total = useMemo(() => {
    const subtotalNum = parseFloat(subtotal) || 0;
    const taxNum = parseFloat(tax) || 0;
    const shippingNum = parseFloat(shipping) || 0;
    return (subtotalNum + taxNum + shippingNum).toFixed(2);
  }, [subtotal, tax, shipping]);

  const addItem = () => {
    setItems([...items, { product: "", quantity: 1, price: "" }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItem = (index: number, field: keyof OrderItem, value: string | number) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };
    setItems(newItems);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    if (!customerName.trim()) {
      newErrors.customerName = "Customer name is required";
    }

    if (!customerEmail.trim()) {
      newErrors.customerEmail = "Customer email is required";
    } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
      newErrors.customerEmail = "Invalid email address";
    }

    if (items.length === 0) {
      newErrors.items = "At least one product is required";
    }

    if (items.some(item => !item.product.trim())) {
      newErrors.items = "All products must be selected";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = () => {
    if (!validate()) {
      alert("Please fill in all required fields");
      return;
    }

    // Create order object
    const orderData = {
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
      shipping: {
        firstName: shippingFirstName,
        lastName: shippingLastName,
        address: shippingAddress,
        city: shippingCity,
        state: shippingState,
        zip: shippingZip,
      },
      items: items.map(item => ({
        product: item.product,
        quantity: item.quantity,
        price: parseFloat(item.price) || 0,
      })),
      section,
      orderDate,
      paymentStatus,
      fulfillmentStatus,
      subtotal: parseFloat(subtotal) || 0,
      tax: parseFloat(tax) || 0,
      shippingCost: parseFloat(shipping) || 0,
      total: parseFloat(total),
      notes,
      tags: tags.split(",").map(t => t.trim()).filter(Boolean),
      createdAt: new Date().toISOString(),
    };

    // In a real app, this would make an API call
    console.log("Creating order:", orderData);

    // Show success message
    alert("Order created successfully!");

    // Redirect to orders page
    router.push("/orders");
  };

  const handleDiscard = () => {
    if (
      customerName ||
      customerEmail ||
      items.some(item => item.product || item.price) ||
      notes ||
      tags
    ) {
      if (confirm("Are you sure you want to discard this order? All unsaved changes will be lost.")) {
        router.push("/orders");
      }
    } else {
      router.push("/orders");
    }
  };

  const sectionOptions = [
    { value: "cafe", label: "Cafe" },
    { value: "flowers", label: "Flowers" },
    { value: "books", label: "Books" },
  ];

  const paymentOptions = [
    { value: "pending", label: "Pending" },
    { value: "paid", label: "Paid" },
    { value: "refunded", label: "Refunded" },
    { value: "failed", label: "Failed" },
  ];

  const fulfillmentOptions = [
    { value: "unfulfilled", label: "Unfulfilled" },
    { value: "fulfilled", label: "Fulfilled" },
    { value: "partial", label: "Partial" },
    { value: "scheduled", label: "Scheduled" },
  ];

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Bar */}
      <div className="bg-[#1a1a1a] border-b border-gray-800 px-4 py-3">
        <div className="flex items-center justify-between max-w-7xl mx-auto">
          <div className="flex items-center gap-3">
            <Link
              href="/orders"
              className="p-1.5 hover:bg-[#303030] rounded transition-colors"
            >
              <ArrowLeft className="w-5 h-5 text-gray-300" />
            </Link>
            <span className="text-white text-sm">Create order</span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleDiscard}
              className="bg-transparent text-white border-gray-600 hover:bg-[#303030]"
            >
              Discard
            </Button>
            <Button onClick={handleSave}>Save</Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Information */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Customer</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Customer name <span className="text-red-500">*</span>
                  </label>
                  <div className="relative">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                    <Input
                      placeholder="Search or create customer"
                      className={`pl-10 ${errors.customerName ? "border-red-500" : ""}`}
                      value={customerName}
                      onChange={(e) => {
                        setCustomerName(e.target.value);
                        if (errors.customerName) {
                          setErrors(prev => ({ ...prev, customerName: "" }));
                        }
                      }}
                    />
                  </div>
                  {errors.customerName && (
                    <p className="text-xs text-red-500 mt-1">{errors.customerName}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Email <span className="text-red-500">*</span>
                  </label>
                  <Input
                    type="email"
                    placeholder="customer@example.com"
                    className={errors.customerEmail ? "border-red-500" : ""}
                    value={customerEmail}
                    onChange={(e) => {
                      setCustomerEmail(e.target.value);
                      if (errors.customerEmail) {
                        setErrors(prev => ({ ...prev, customerEmail: "" }));
                      }
                    }}
                  />
                  {errors.customerEmail && (
                    <p className="text-xs text-red-500 mt-1">{errors.customerEmail}</p>
                  )}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Phone
                  </label>
                  <Input
                    type="tel"
                    placeholder="+92 300 0000000"
                    value={customerPhone}
                    onChange={(e) => setCustomerPhone(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Products</h2>
              </div>
              <div className="p-5 space-y-3">
                {items.map((item, index) => (
                  <div key={index} className="flex gap-3 items-start">
                    <div className="flex-1">
                      <Input
                        placeholder="Search products"
                        value={item.product}
                        onChange={(e) => updateItem(index, "product", e.target.value)}
                      />
                    </div>
                    <div className="w-24">
                      <Input
                        type="number"
                        value={item.quantity}
                        onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                        min="1"
                      />
                    </div>
                    <div className="w-32">
                      <Input
                        type="text"
                        placeholder="Rs 0"
                        value={item.price}
                        onChange={(e) => updateItem(index, "price", e.target.value)}
                      />
                    </div>
                    {items.length > 1 && (
                      <button
                        onClick={() => removeItem(index)}
                        className="p-2 hover:bg-gray-100 rounded transition-colors"
                      >
                        <X className="w-4 h-4 text-gray-600" />
                      </button>
                    )}
                  </div>
                ))}
                {errors.items && (
                  <p className="text-xs text-red-500">{errors.items}</p>
                )}
                <Button
                  variant="outline"
                  onClick={addItem}
                  className="w-full"
                >
                  <Plus className="w-4 h-4 mr-2" />
                  Add product
                </Button>
              </div>
            </div>

            {/* Payment */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Payment</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Subtotal
                  </label>
                  <Input
                    type="text"
                    placeholder="Rs 0"
                    value={subtotal}
                    onChange={(e) => setSubtotal(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tax
                  </label>
                  <Input
                    type="text"
                    placeholder="Rs 0"
                    value={tax}
                    onChange={(e) => setTax(e.target.value)}
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Shipping
                  </label>
                  <Input
                    type="text"
                    placeholder="Rs 0"
                    value={shipping}
                    onChange={(e) => setShipping(e.target.value)}
                  />
                </div>
                <div className="pt-3 border-t border-gray-200">
                  <div className="flex items-center justify-between">
                    <span className="text-base font-semibold text-gray-900">Total</span>
                    <span className="text-xl font-bold text-gray-900">Rs {total}</span>
                  </div>
                </div>
              </div>
            </div>

            {/* Shipping Address */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Shipping address</h2>
              </div>
              <div className="p-5 space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      First name
                    </label>
                    <Input
                      placeholder="First name"
                      value={shippingFirstName}
                      onChange={(e) => setShippingFirstName(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Last name
                    </label>
                    <Input
                      placeholder="Last name"
                      value={shippingLastName}
                      onChange={(e) => setShippingLastName(e.target.value)}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Address
                  </label>
                  <Input
                    placeholder="Street address"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      City
                    </label>
                    <Input
                      placeholder="City"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      State
                    </label>
                    <Input
                      placeholder="State"
                      value={shippingState}
                      onChange={(e) => setShippingState(e.target.value)}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      ZIP code
                    </label>
                    <Input
                      placeholder="ZIP"
                      value={shippingZip}
                      onChange={(e) => setShippingZip(e.target.value)}
                    />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Order Details */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Order details</h2>
              </div>
              <div className="p-5 space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Section
                  </label>
                  <select
                    value={section}
                    onChange={(e) => setSection(e.target.value)}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                  >
                    {sectionOptions.map(option => (
                      <option key={option.value} value={option.value}>{option.label}</option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Order date
                  </label>
                  <Input
                    type="date"
                    value={orderDate}
                    onChange={(e) => setOrderDate(e.target.value)}
                  />
                </div>
              </div>
            </div>

            {/* Payment Status */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Payment status</h2>
              </div>
              <div className="p-5">
                <select
                  value={paymentStatus}
                  onChange={(e) => setPaymentStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {paymentOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Fulfillment Status */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Fulfillment status</h2>
              </div>
              <div className="p-5">
                <select
                  value={fulfillmentStatus}
                  onChange={(e) => setFulfillmentStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {fulfillmentOptions.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Notes */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Notes</h2>
              </div>
              <div className="p-5">
                <textarea
                  className="w-full min-h-[100px] px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent resize-none"
                  placeholder="Add notes about this order..."
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                />
              </div>
            </div>

            {/* Tags */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Tags</h2>
              </div>
              <div className="p-5">
                <Input
                  placeholder="Add tags separated by commas"
                  value={tags}
                  onChange={(e) => setTags(e.target.value)}
                />
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
