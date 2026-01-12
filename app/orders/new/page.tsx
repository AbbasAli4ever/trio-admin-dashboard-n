"use client";

import { useState, useMemo } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { useToast } from "@/components/ui/toast";
import { ArrowLeft, Plus, X, Search } from "lucide-react";
import { PAYMENT_STATUS_OPTIONS, ORDER_STATUS_OPTIONS, SECTION_OPTIONS } from "@/lib/constants/order";
import { ProductSearchInput, type SelectedProduct } from "@/components/orders/product-search-input";
import { CustomerSearchInput, type SelectedCustomer } from "@/components/orders/customer-search-input";
import type { CustomerAddress } from "@/lib/types/customer";
import { ordersApi } from "@/lib/api/orders";

interface OrderItem {
  productId: string | null;
  productName: string;
  sku: string;
  variantId?: string;
  quantity: number;
  price: number;
  total: number;
  stockAvailable: number;
  section: string;
  searchQuery: string;
}

export default function NewOrderPage() {
  const router = useRouter();
  const toast = useToast();

  const [items, setItems] = useState<OrderItem[]>([{
    productId: null,
    productName: "",
    sku: "",
    quantity: 1,
    price: 0,
    total: 0,
    stockAvailable: 0,
    section: "",
    searchQuery: "",
  }]);
  const [customerId, setCustomerId] = useState<string | null>(null);
  const [customerSearchQuery, setCustomerSearchQuery] = useState("");
  const [isGuest, setIsGuest] = useState(false);
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");
  const [customerAddresses, setCustomerAddresses] = useState<CustomerAddress[]>([]);
  const [selectedAddressId, setSelectedAddressId] = useState<string>("");

  // Shipping address
  const [shippingFullName, setShippingFullName] = useState("");
  const [shippingPhone, setShippingPhone] = useState("");
  const [shippingEmail, setShippingEmail] = useState("");
  const [shippingAddress, setShippingAddress] = useState("");
  const [shippingCity, setShippingCity] = useState("");
  const [shippingState, setShippingState] = useState("");
  const [shippingZip, setShippingZip] = useState("");

  // Order details
  const [section, setSection] = useState("CAFE");
  const [orderDate, setOrderDate] = useState(new Date().toISOString().split("T")[0]);
  const [paymentStatus, setPaymentStatus] = useState("PENDING");
  const [orderStatus, setOrderStatus] = useState("PENDING");
  const [notes, setNotes] = useState("");
  const [tags, setTags] = useState("");

  // Payment details
  const [tax, setTax] = useState("0");
  const [discount, setDiscount] = useState("0");
  const [shipping, setShipping] = useState("0");

  const [errors, setErrors] = useState<Record<string, string>>({});
  const [isSaving, setIsSaving] = useState(false);

  // Auto-calculate subtotal from items
  const subtotal = useMemo(() => {
    const sum = items.reduce((acc, item) => {
      if (item.productId && item.quantity && item.price) {
        return acc + (item.price * item.quantity);
      }
      return acc;
    }, 0);
    return sum.toFixed(2);
  }, [items]);

  // Calculate total
  const total = useMemo(() => {
    const subtotalNum = parseFloat(subtotal) || 0;
    const taxNum = parseFloat(tax) || 0;
    const discountNum = parseFloat(discount) || 0;
    const shippingNum = parseFloat(shipping) || 0;
    return (subtotalNum + taxNum - discountNum + shippingNum).toFixed(2);
  }, [subtotal, tax, discount, shipping]);

  const addItem = () => {
    setItems([...items, {
      productId: null,
      productName: "",
      sku: "",
      quantity: 1,
      price: 0,
      total: 0,
      stockAvailable: 0,
      section: "",
      searchQuery: "",
    }]);
  };

  const removeItem = (index: number) => {
    setItems(items.filter((_, i) => i !== index));
  };

  const updateItemWithProduct = (index: number, product: SelectedProduct) => {
    const newItems = [...items];
    newItems[index] = {
      ...newItems[index],
      productId: product.productId,
      productName: product.productName,
      sku: product.sku,
      price: product.price,
      stockAvailable: product.stockAvailable,
      section: product.section,
      searchQuery: product.productName,
      total: product.price * newItems[index].quantity,
    };
    setItems(newItems);
  };

  const updateItem = (index: number, field: keyof OrderItem, value: any) => {
    const newItems = [...items];
    newItems[index] = { ...newItems[index], [field]: value };

    // Auto-calculate total when quantity changes
    if (field === "quantity" && newItems[index].price) {
      newItems[index].total = newItems[index].price * value;
    }

    setItems(newItems);
  };

  const handleCustomerSelect = (customer: SelectedCustomer) => {
    setCustomerId(customer.customerId);
    setIsGuest(customer.isGuest);
    setCustomerSearchQuery(customer.customerName || "");
    setCustomerName(customer.customerName || "");
    setCustomerEmail(customer.customerEmail || "");
    setCustomerPhone(customer.customerPhone || "");
    setCustomerAddresses(customer.addresses || []);

    // Auto-select default address if available
    const defaultAddress = customer.addresses?.find(addr => addr.isDefault);
    if (defaultAddress) {
      setSelectedAddressId(defaultAddress.id);
      handleAddressSelect(defaultAddress.id, customer.addresses || []);
    } else if (customer.addresses && customer.addresses.length > 0) {
      setSelectedAddressId(customer.addresses[0].id);
      handleAddressSelect(customer.addresses[0].id, customer.addresses);
    } else {
      // Clear shipping fields if no addresses
      setShippingFullName("");
      setShippingPhone("");
      setShippingEmail("");
      setShippingAddress("");
      setShippingCity("");
      setShippingState("");
      setShippingZip("");
    }
  };

  const handleAddressSelect = (addressId: string, addresses: CustomerAddress[]) => {
    const address = addresses.find(addr => addr.id === addressId);
    if (address) {
      const fullName = `${address.firstName} ${address.lastName}`.trim();
      const fullAddress = address.addressLine2
        ? `${address.addressLine1}, ${address.addressLine2}`
        : address.addressLine1;

      setShippingFullName(fullName || "");
      setShippingPhone(address.phone || "");
      setShippingEmail(""); // Address doesn't have email, keep it empty
      setShippingAddress(fullAddress || "");
      setShippingCity(address.city || "");
      setShippingState(address.state || "");
      setShippingZip(address.postalCode || "");
    }
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Customer validation
    if (!customerId && !isGuest) {
      newErrors.customer = "Please select a customer or choose guest checkout";
    }

    if (isGuest || customerId) {
      if (!customerEmail.trim()) {
        newErrors.customerEmail = "Customer email is required";
      } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(customerEmail)) {
        newErrors.customerEmail = "Invalid email address";
      }

      if (isGuest && !customerPhone.trim()) {
        newErrors.customerPhone = "Phone is required for guest checkout";
      }
    }

    if (items.length === 0) {
      newErrors.items = "At least one product is required";
    }

    if (items.some(item => !item.productId)) {
      newErrors.items = "All products must be selected from search";
    }

    if (items.some(item => item.productId && item.quantity > item.stockAvailable)) {
      newErrors.items = "Quantity exceeds available stock for some items";
    }

    // Shipping address validation
    if (!shippingFullName.trim()) {
      newErrors.shippingFullName = "Full name is required";
    } else if (shippingFullName.trim().length < 2 || shippingFullName.trim().length > 100) {
      newErrors.shippingFullName = "Full name must be between 2 and 100 characters";
    }

    if (!shippingPhone.trim()) {
      newErrors.shippingPhone = "Phone is required";
    } else if (!/^\+?[0-9\s\-()]+$/.test(shippingPhone)) {
      newErrors.shippingPhone = "Invalid phone number format";
    }

    if (!shippingAddress.trim()) {
      newErrors.shippingAddress = "Address is required";
    } else if (shippingAddress.trim().length < 5 || shippingAddress.trim().length > 200) {
      newErrors.shippingAddress = "Address must be between 5 and 200 characters";
    }

    if (!shippingCity.trim()) {
      newErrors.shippingCity = "City is required";
    } else if (shippingCity.trim().length < 2 || shippingCity.trim().length > 100) {
      newErrors.shippingCity = "City must be between 2 and 100 characters";
    }

    if (!shippingState.trim()) {
      newErrors.shippingState = "State is required";
    } else if (shippingState.trim().length < 2 || shippingState.trim().length > 100) {
      newErrors.shippingState = "State must be between 2 and 100 characters";
    }

    if (!shippingZip.trim()) {
      newErrors.shippingZip = "Postal code is required";
    } else if (shippingZip.trim().length < 3 || shippingZip.trim().length > 20) {
      newErrors.shippingZip = "Postal code must be between 3 and 20 characters";
    } else if (!/^[a-zA-Z0-9\s\-]+$/.test(shippingZip)) {
      newErrors.shippingZip = "Invalid postal code format";
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      toast.error("Please fill in all required fields");
      return;
    }

    setIsSaving(true);

    // Create order object matching the API format
    const orderData = {
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone,
      },
      items: items.map(item => ({
        productId: item.productId!,
        quantity: item.quantity,
      })),
      shippingAddress: {
        fullName: shippingFullName,
        phone: shippingPhone,
        address: shippingAddress,
        city: shippingCity,
        state: shippingState,
        postalCode: shippingZip,
        country: "Pakistan",
      },
      notes,
      paymentMethod: "card",
    };

    try {
      const response = await ordersApi.createOrder(orderData);

      if (response.success) {
        toast.success("Order created successfully!");
        router.push("/orders");
      } else {
        const errorMessage = typeof response.error === 'string'
          ? response.error
          : response.error?.message || "Failed to create order";
        toast.error(errorMessage);
      }
    } catch (err) {
      console.error("Error creating order:", err);
      toast.error(err instanceof Error ? err.message : "Failed to create order");
    } finally {
      setIsSaving(false);
    }
  };

  const handleDiscard = () => {
    if (
      customerId ||
      isGuest ||
      customerSearchQuery ||
      customerEmail ||
      items.some(item => item.productId || item.searchQuery) ||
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
            <Button onClick={handleSave} disabled={isSaving}>
              {isSaving ? "Saving..." : "Save"}
            </Button>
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
                    Search Customer <span className="text-red-500">*</span>
                  </label>
                  <CustomerSearchInput
                    value={customerSearchQuery}
                    customerId={customerId}
                    isGuest={isGuest}
                    onCustomerSelect={handleCustomerSelect}
                    onSearchQueryChange={(query) => {
                      setCustomerSearchQuery(query);
                      if (errors.customer) {
                        setErrors(prev => ({ ...prev, customer: "" }));
                      }
                    }}
                  />
                  {errors.customer && (
                    <p className="text-xs text-red-500 mt-1">{errors.customer}</p>
                  )}
                </div>
                {(customerId || isGuest) && (
                  <>
                    {isGuest && (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Name
                        </label>
                        <Input
                          type="text"
                          placeholder="Guest customer name"
                          value={customerName}
                          onChange={(e) => setCustomerName(e.target.value)}
                        />
                      </div>
                    )}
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
                        disabled={!isGuest}
                      />
                      {errors.customerEmail && (
                        <p className="text-xs text-red-500 mt-1">{errors.customerEmail}</p>
                      )}
                    </div>
                    <div>
                      <label className="block text-sm font-medium text-gray-700 mb-1.5">
                        Phone {isGuest && <span className="text-red-500">*</span>}
                      </label>
                      <Input
                        type="tel"
                        placeholder="+92 300 0000000"
                        className={errors.customerPhone ? "border-red-500" : ""}
                        value={customerPhone}
                        onChange={(e) => {
                          setCustomerPhone(e.target.value);
                          if (errors.customerPhone) {
                            setErrors(prev => ({ ...prev, customerPhone: "" }));
                          }
                        }}
                        disabled={!isGuest}
                      />
                      {errors.customerPhone && (
                        <p className="text-xs text-red-500 mt-1">{errors.customerPhone}</p>
                      )}
                    </div>
                  </>
                )}
              </div>
            </div>

            {/* Order Items */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Products</h2>
              </div>
              <div className="p-5 space-y-3">
                {items.map((item, index) => (
                  <div key={index}>
                    <div className="flex gap-3 items-start">
                      <ProductSearchInput
                        value={item.searchQuery}
                        productId={item.productId}
                        onProductSelect={(product) => updateItemWithProduct(index, product)}
                        onSearchQueryChange={(query) => updateItem(index, "searchQuery", query)}
                      />
                      <div className="w-24">
                        <Input
                          type="number"
                          value={item.quantity}
                          onChange={(e) => updateItem(index, "quantity", parseInt(e.target.value) || 1)}
                          min="1"
                          disabled={!item.productId}
                          placeholder="Qty"
                        />
                      </div>
                      <div className="w-32">
                        <Input
                          type="text"
                          value={item.price ? `Rs ${item.price.toLocaleString()}` : ""}
                          disabled={true}
                          className="bg-gray-50"
                          placeholder="Rs 0"
                        />
                      </div>
                      {items.length > 1 && (
                        <button
                          onClick={() => removeItem(index)}
                          className="p-2 hover:bg-gray-100 rounded transition-colors flex-shrink-0"
                        >
                          <X className="w-4 h-4 text-gray-600" />
                        </button>
                      )}
                    </div>
                    {item.productId && item.stockAvailable > 0 && (
                      <div className="flex gap-3 mt-1 ml-1">
                        <p className="text-xs text-gray-600">
                          SKU: {item.sku}
                        </p>
                        <p className="text-xs text-gray-400">•</p>
                        <p className="text-xs text-gray-600">
                          Stock: {item.stockAvailable} available
                        </p>
                        <p className="text-xs text-gray-400">•</p>
                        <p className="text-xs text-gray-600 capitalize">
                          {item.section.toLowerCase()}
                        </p>
                      </div>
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
                    value={`Rs ${parseFloat(subtotal).toLocaleString()}`}
                    disabled
                    className="bg-gray-50"
                  />
                  <p className="text-xs text-gray-500 mt-1">Auto-calculated from products</p>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Tax
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={tax}
                    onChange={(e) => setTax(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Discount
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={discount}
                    onChange={(e) => setDiscount(e.target.value)}
                    min="0"
                    step="0.01"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Shipping
                  </label>
                  <Input
                    type="number"
                    placeholder="0"
                    value={shipping}
                    onChange={(e) => setShipping(e.target.value)}
                    min="0"
                    step="0.01"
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
                {customerId && (
                  <>
                    {customerAddresses.length > 0 ? (
                      <div>
                        <label className="block text-sm font-medium text-gray-700 mb-1.5">
                          Select Address
                        </label>
                        <select
                          value={selectedAddressId}
                          onChange={(e) => {
                            setSelectedAddressId(e.target.value);
                            handleAddressSelect(e.target.value, customerAddresses);
                          }}
                          className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                        >
                          {customerAddresses.map(address => {
                            const fullName = `${address.firstName} ${address.lastName}`.trim();
                            const addressLine = address.addressLine2
                              ? `${address.addressLine1}, ${address.addressLine2}`
                              : address.addressLine1;
                            return (
                              <option key={address.id} value={address.id}>
                                {fullName} - {addressLine}, {address.city}
                                {address.isDefault ? " (Default)" : ""}
                              </option>
                            );
                          })}
                        </select>
                        <p className="text-xs text-gray-500 mt-1">
                          Customer has {customerAddresses.length} saved address{customerAddresses.length !== 1 ? "es" : ""}
                        </p>
                      </div>
                    ) : (
                      <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
                        <p className="text-sm text-blue-800">
                          This customer has no saved addresses. Enter the shipping address below.
                        </p>
                      </div>
                    )}
                  </>
                )}
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Full Name <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Full name"
                    value={shippingFullName}
                    onChange={(e) => setShippingFullName(e.target.value)}
                    disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                  />
                  {errors.shippingFullName && (
                    <p className="text-red-500 text-xs mt-1">{errors.shippingFullName}</p>
                  )}
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Phone <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="Phone"
                      value={shippingPhone}
                      onChange={(e) => setShippingPhone(e.target.value)}
                      disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                    />
                    {errors.shippingPhone && (
                      <p className="text-red-500 text-xs mt-1">{errors.shippingPhone}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Email
                    </label>
                    <Input
                      placeholder="Email (optional)"
                      value={shippingEmail}
                      onChange={(e) => setShippingEmail(e.target.value)}
                      disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                    />
                  </div>
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1.5">
                    Address <span className="text-red-500">*</span>
                  </label>
                  <Input
                    placeholder="Street address"
                    value={shippingAddress}
                    onChange={(e) => setShippingAddress(e.target.value)}
                    disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                  />
                  {errors.shippingAddress && (
                    <p className="text-red-500 text-xs mt-1">{errors.shippingAddress}</p>
                  )}
                </div>
                <div className="grid grid-cols-3 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      City <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="City"
                      value={shippingCity}
                      onChange={(e) => setShippingCity(e.target.value)}
                      disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                    />
                    {errors.shippingCity && (
                      <p className="text-red-500 text-xs mt-1">{errors.shippingCity}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      State <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="State"
                      value={shippingState}
                      onChange={(e) => setShippingState(e.target.value)}
                      disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                    />
                    {errors.shippingState && (
                      <p className="text-red-500 text-xs mt-1">{errors.shippingState}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1.5">
                      Postal Code <span className="text-red-500">*</span>
                    </label>
                    <Input
                      placeholder="Postal Code"
                      value={shippingZip}
                      onChange={(e) => setShippingZip(e.target.value)}
                      disabled={!isGuest && customerId !== null && customerAddresses.length > 0}
                    />
                    {errors.shippingZip && (
                      <p className="text-red-500 text-xs mt-1">{errors.shippingZip}</p>
                    )}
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
                    {SECTION_OPTIONS.map(option => (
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
                  {PAYMENT_STATUS_OPTIONS.map(option => (
                    <option key={option.value} value={option.value}>{option.label}</option>
                  ))}
                </select>
              </div>
            </div>

            {/* Order Status */}
            <div className="bg-white rounded-lg border border-gray-200">
              <div className="p-5 border-b border-gray-200">
                <h2 className="text-base font-semibold text-gray-900">Order status</h2>
              </div>
              <div className="p-5">
                <select
                  value={orderStatus}
                  onChange={(e) => setOrderStatus(e.target.value)}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                >
                  {ORDER_STATUS_OPTIONS.map(option => (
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
