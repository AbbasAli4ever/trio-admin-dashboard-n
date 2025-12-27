// Customers API Service

import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type {
  Customer,
  CustomerListResponse,
  CustomerQueryParams,
  CreateCustomerRequest,
  UpdateCustomerRequest,
} from "../types/customer";

export class CustomersApi {
  private basePath = "/admin/customers";

  /**
   * Get list of customers with filters and pagination
   */
  async getCustomers(params?: CustomerQueryParams): Promise<ApiResponse<CustomerListResponse>> {
    const queryString = params ? this.buildQueryString(params) : "";
    const endpoint = `${this.basePath}${queryString ? `?${queryString}` : ""}`;
    return apiClient.get<ApiResponse<CustomerListResponse>>(endpoint);
  }

  /**
   * Get a single customer by ID
   */
  async getCustomer(id: string): Promise<ApiResponse<{ customer: Customer }>> {
    return apiClient.get<ApiResponse<{ customer: Customer }>>(`${this.basePath}/${id}`);
  }

  /**
   * Create a new customer
   */
  async createCustomer(data: CreateCustomerRequest): Promise<ApiResponse<{ customer: Customer }>> {
    return apiClient.post<ApiResponse<{ customer: Customer }>>(this.basePath, data);
  }

  /**
   * Update an existing customer
   */
  async updateCustomer(
    id: string,
    data: UpdateCustomerRequest
  ): Promise<ApiResponse<{ customer: Customer }>> {
    return apiClient.put<ApiResponse<{ customer: Customer }>>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete a customer
   */
  async deleteCustomer(id: string): Promise<ApiResponse<any>> {
    return apiClient.delete<ApiResponse<any>>(`${this.basePath}/${id}`);
  }

  /**
   * Helper to build query string from params object
   */
  private buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();

    Object.entries(params).forEach(([key, value]) => {
      if (value !== undefined && value !== null && value !== "") {
        searchParams.append(key, String(value));
      }
    });

    return searchParams.toString();
  }
}

// Singleton instance
export const customersApi = new CustomersApi();
