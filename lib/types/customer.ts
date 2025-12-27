import type { ApiResponse } from "./api";

// Customer Address Type
export interface CustomerAddress {
  id: string;
  customerId: string;
  firstName: string;
  lastName: string;
  company?: string | null;
  addressLine1: string;
  addressLine2?: string | null;
  city: string;
  state: string;
  postalCode: string;
  country: string;
  phone: string;
  isDefault: boolean;
  isDefaultBilling: boolean;
  label?: string | null;
  createdAt: string;
  updatedAt: string;
}

// Customer Types
export interface Customer {
  id: string;
  name: string;
  email: string;
  emailVerified: boolean;
  phone?: string;
  totalOrders?: number;
  totalSpent?: number;
  status?: string;
  customerType?: string;
  addresses?: CustomerAddress[];
  createdAt: string;
  updatedAt: string;
}

// API Response Types
export interface CustomerListResponse {
  customers: Customer[];
  pagination?: {
    page: number;
    limit: number;
    total: number;
    totalPages: number;
  };
}

// Query Parameters for Customer List
export interface CustomerQueryParams {
  page?: number;
  limit?: number;
  search?: string;
  status?: string;
  customerType?: string;
  sortBy?: "name" | "email" | "createdAt" | "updatedAt";
  sortOrder?: "asc" | "desc";
}

// Create Customer Request
export interface CreateCustomerRequest {
  name: string;
  email: string;
  phone?: string;
  address?: string;
  city?: string;
  state?: string;
  postalCode?: string;
  country?: string;
}

// Update Customer Request
export type UpdateCustomerRequest = Partial<CreateCustomerRequest>;
