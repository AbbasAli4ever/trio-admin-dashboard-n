export type OrderSection = "CAFE" | "FLOWERS" | "BOOKS";
export type PaymentStatus = "PENDING" | "PAID" | "FAILED" | "REFUNDED";
export type FulfillmentStatus = "UNFULFILLED" | "FULFILLED" | "PARTIAL" | "SCHEDULED";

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
  fulfillmentStatus: FulfillmentStatus;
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
  fulfillmentStatus: Partial<Record<FulfillmentStatus, number>>;
  bySection: OrdersStatsBySection;
}

export interface OrderQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  section?: OrderSection;
  paymentStatus?: PaymentStatus;
  fulfillmentStatus?: FulfillmentStatus;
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
