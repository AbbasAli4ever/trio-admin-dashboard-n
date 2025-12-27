import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type {
  Order,
  OrdersListResponse,
  OrderQueryParams,
  OrdersStatsResponse,
  OrdersStatsQueryParams,
  OrdersExportParams,
  CreateOrderRequest,
} from "../types/order";

export class OrdersApi {
  private basePath = "/orders";

  async getOrders(params?: OrderQueryParams): Promise<ApiResponse<OrdersListResponse>> {
    const queryString = params ? this.buildQueryString(params) : "";
    const endpoint = `${this.basePath}${queryString ? `?${queryString}` : ""}`;
    return apiClient.get<ApiResponse<OrdersListResponse>>(endpoint);
  }

  async getOrder(id: string): Promise<ApiResponse<Order>> {
    return apiClient.get<ApiResponse<Order>>(`${this.basePath}/${id}`);
  }

  async createOrder(data: CreateOrderRequest): Promise<ApiResponse<Order>> {
    return apiClient.post<ApiResponse<Order>>(this.basePath, data);
  }

  async updateOrder(id: string, data: Partial<Order>): Promise<ApiResponse<Order>> {
    return apiClient.patch<ApiResponse<Order>>(`${this.basePath}/${id}`, data);
  }

  async deleteOrder(id: string): Promise<ApiResponse<void>> {
    return apiClient.delete<ApiResponse<void>>(`${this.basePath}/${id}`);
  }

  async getStats(params?: OrdersStatsQueryParams): Promise<ApiResponse<OrdersStatsResponse>> {
    const queryString = params ? this.buildQueryString(params) : "";
    const endpoint = `${this.basePath}/stats${queryString ? `?${queryString}` : ""}`;
    return apiClient.get<ApiResponse<OrdersStatsResponse>>(endpoint);
  }

  async exportOrders(params?: OrdersExportParams): Promise<Blob> {
    const queryString = params ? this.buildQueryString(params) : "";
    const endpoint = `${apiClient["baseUrl"]}${this.basePath}/export${queryString ? `?${queryString}` : ""}`;
    const response = await fetch(endpoint, {
      headers: {
        Authorization: `Bearer ${apiClient.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.status} ${response.statusText}`);
    }

    return response.blob();
  }

  private buildQueryString(params: Record<string, any>): string {
    const searchParams = new URLSearchParams();
    Object.entries(params).forEach(([key, value]) => {
      if (value === undefined || value === null || value === "") {
        return;
      }
      searchParams.append(key, String(value));
    });
    return searchParams.toString();
  }
}

export const ordersApi = new OrdersApi();
