export type OrderSection = "CAFE" | "FLOWERS" | "BOOKS";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type OrderStatus = "PENDING" | "CONFIRMED" | "PREPARING" | "READY" | "OUT_FOR_DELIVERY" | "DELIVERED" | "CANCELLED";

export interface OrderCustomer {
  id?: string;
  name: string;
  email: string;
  phone?: string;
}

export interface ShippingAddress {
  fullName: string;
  phone: string;
  email?: string;
  address: string;
  city: string;
  state: string;
  postalCode: string;
  country?: string;
}

export interface OrderItem {
  id: string;
  productId: string;
  productName: string;
  sku: string;
  variantId?: string;
  quantity: number;
  price: number;
  total: number;
}

export interface Order {
  id: string;
  orderNumber: string;
  customer: OrderCustomer;
  customerId?: string;
  date: string;
  section: OrderSection;
  paymentStatus: PaymentStatus;
  orderStatus: OrderStatus;
  paymentMethod?: string;
  items: OrderItem[];
  itemsCount: number;
  subtotal: number;
  tax: number;
  discount: number;
  shippingCost: number;
  total: number;
  totalFormatted: string;
  currency: string;
  shippingAddress?: ShippingAddress;
  notes?: string;
  tags: string[];
  createdAt: string;
  updatedAt: string;
  createdBy?: string;
  guestOrder: boolean;
}

export interface OrdersPagination {
  page: number;
  limit: number;
  totalPages: number;
  totalOrders: number;
  hasNext: boolean;
  hasPrevious: boolean;
}

export interface OrdersListResponse {
  orders: Order[];
  pagination: OrdersPagination;
}

export interface OrdersStatsBySection {
  [key: string]: {
    orders: number;
    revenue: number;
  };
}

export interface OrdersStatsResponse {
  overview: {
    totalOrders: number;
    totalRevenue: number;
    averageOrderValue: number;
  };
  paymentStatus: Partial<Record<PaymentStatus, number>>;
  orderStatus: Partial<Record<OrderStatus, number>>;
  bySection: OrdersStatsBySection;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  section?: OrderSection;
  paymentStatus?: PaymentStatus;
  orderStatus?: OrderStatus;
  customerId?: string;
  sortBy?: "orderDate" | "total" | "orderNumber" | "createdAt";
  sortOrder?: "asc" | "desc";
  dateFrom?: string;
  dateTo?: string;
}

export interface OrdersStatsQueryParams {
  dateFrom?: string;
  dateTo?: string;
  section?: OrderSection;
}

export type OrdersExportParams = OrderQueryParams;

export interface CreateOrderRequest {
  customer: {
    name: string;
    email: string;
    phone: string;
  };
  items: {
    productId: string;
    quantity: number;
  }[];
  shippingAddress: {
    fullName: string;
    phone: string;
    address: string;
    city: string;
    state: string;
    postalCode: string;
    country: string;
  };
  notes?: string;
  paymentMethod: string;
}
