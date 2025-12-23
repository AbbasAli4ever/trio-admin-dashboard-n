// Products API Service

import { apiClient } from "./client";
import type { ApiResponse } from "../types/api";
import type {
  Product,
  ProductListResponse,
  ProductQueryParams,
  CreateProductRequest,
  UpdateProductRequest,
} from "../types/product";

export class ProductsApi {
  private basePath = "/products";

  /**
   * Get list of products with filters and pagination
   */
  async getProducts(params?: ProductQueryParams): Promise<ApiResponse<ProductListResponse>> {
    const queryString = params ? this.buildQueryString(params) : "";
    const endpoint = `${this.basePath}${queryString ? `?${queryString}` : ""}`;
    return apiClient.get<ApiResponse<ProductListResponse>>(endpoint);
  }

  /**
   * Get a single product by ID
   */
  async getProduct(id: string): Promise<ApiResponse<{ product: Product }>> {
    return apiClient.get<ApiResponse<{ product: Product }>>(`${this.basePath}/${id}`);
  }

  /**
   * Create a new product
   */
  async createProduct(data: CreateProductRequest): Promise<ApiResponse<{ product: Product }>> {
    return apiClient.post<ApiResponse<{ product: Product }>>(this.basePath, data);
  }

  /**
   * Update an existing product
   */
  async updateProduct(
    id: string,
    data: UpdateProductRequest
  ): Promise<ApiResponse<{ product: Product }>> {
    return apiClient.put<ApiResponse<{ product: Product }>>(`${this.basePath}/${id}`, data);
  }

  /**
   * Delete a product (soft delete by default)
   */
  async deleteProduct(id: string, force?: boolean): Promise<ApiResponse<any>> {
    const queryString = force ? "?force=true" : "";
    return apiClient.delete<ApiResponse<any>>(`${this.basePath}/${id}${queryString}`);
  }

  /**
   * Upload product images
   */
  async uploadImages(productId: string, files: File[]): Promise<ApiResponse<{ images: any[] }>> {
    const formData = new FormData();
    files.forEach((file) => {
      formData.append("images", file);
    });
    return apiClient.upload<ApiResponse<{ images: any[] }>>(`${this.basePath}/${productId}/images`, formData);
  }

  /**
   * Delete a product image
   */
  async deleteImage(productId: string, imageId: string): Promise<ApiResponse<any>> {
    return apiClient.delete<ApiResponse<any>>(`${this.basePath}/${productId}/images/${imageId}`);
  }

  /**
   * Reorder product images
   */
  async reorderImages(productId: string, imageIds: string[]): Promise<ApiResponse<any>> {
    return apiClient.put<ApiResponse<any>>(`${this.basePath}/${productId}/images/reorder`, { imageIds });
  }

  /**
   * Get product variants
   */
  async getVariants(productId: string): Promise<ApiResponse<{ variants: any[] }>> {
    return apiClient.get<ApiResponse<{ variants: any[] }>>(`${this.basePath}/${productId}/variants`);
  }

  /**
   * Create product variant
   */
  async createVariant(productId: string, data: any): Promise<ApiResponse<{ variant: any }>> {
    return apiClient.post<ApiResponse<{ variant: any }>>(`${this.basePath}/${productId}/variants`, data);
  }

  /**
   * Update product variant
   */
  async updateVariant(productId: string, variantId: string, data: any): Promise<ApiResponse<{ variant: any }>> {
    return apiClient.put<ApiResponse<{ variant: any }>>(`${this.basePath}/${productId}/variants/${variantId}`, data);
  }

  /**
   * Delete product variant
   */
  async deleteVariant(productId: string, variantId: string): Promise<ApiResponse<any>> {
    return apiClient.delete<ApiResponse<any>>(`${this.basePath}/${productId}/variants/${variantId}`);
  }

  /**
   * Bulk update products
   */
  async bulkUpdate(productIds: string[], updates: Partial<Product>): Promise<ApiResponse<any>> {
    return apiClient.patch<ApiResponse<any>>(`${this.basePath}/bulk`, { productIds, updates });
  }

  /**
   * Bulk delete products
   */
  async bulkDelete(productIds: string[]): Promise<ApiResponse<any>> {
    return apiClient.delete<ApiResponse<any>>(`${this.basePath}/bulk`, {
      body: JSON.stringify({ productIds }),
    });
  }

  /**
   * Export products
   */
  async exportProducts(format: "csv" | "json" | "xlsx" = "csv", params?: ProductQueryParams): Promise<Blob> {
    const searchParams = { ...params, format };
    const queryString = this.buildQueryString(searchParams);

    // For export, we need to handle blob response differently
    const response = await fetch(`${apiClient["baseUrl"]}${this.basePath}/export?${queryString}`, {
      headers: {
        Authorization: `Bearer ${apiClient.getAuthToken()}`,
      },
    });

    if (!response.ok) {
      throw new Error(`Export failed: ${response.statusText}`);
    }

    return response.blob();
  }

  /**
   * Import products
   */
  async importProducts(file: File): Promise<ApiResponse<any>> {
    const formData = new FormData();
    formData.append("file", file);
    return apiClient.upload<ApiResponse<any>>(`${this.basePath}/import`, formData);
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
export const productsApi = new ProductsApi();
