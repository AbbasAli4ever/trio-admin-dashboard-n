"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useParams, useRouter } from "next/navigation";
import { ArrowLeft, MoreHorizontal, ChevronDown, Loader2, Upload, X, Save, ExternalLink, Pencil } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/multi-select";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { useToast } from "@/components/ui/toast";
import { productsApi } from "@/lib/api/products";
import type { Product, CafeProduct, FlowersProduct, BooksProduct } from "@/lib/types/product";
import {
  getProductName,
  getProductDescription,
  getProductImageUrl,
  formatPrice,
  toUiSection,
} from "@/lib/utils/product-helpers";
import { validateProductImage } from "@/lib/utils/image-validation";
import { usePermissions } from "@/lib/rbac/hooks";
import { Permission } from "@/lib/rbac/types";
import { PermissionGuard } from "@/components/rbac/PermissionGuard";
import {
  ARRANGEMENT_TYPES,
  OCCASIONS,
  FLOWER_COLORS,
  FLOWER_TYPES,
  FLOWER_SIZES,
  SEASONALITY_OPTIONS,
  FLOWER_CATEGORY_ITEMS,
} from "@/lib/constants/flower-options";
import { CAFE_CATEGORY_ITEMS } from "@/lib/constants/cafe-options";
import { BOOK_COLLECTIONS, BOOK_CATEGORY_ITEMS } from "@/lib/constants/book-options";

const MAX_IMAGE_COUNT = 10;

export default function ProductDetailPage() {
  const params = useParams();
  const router = useRouter();
  const productId = params.id as string;
  const { hasPermission } = usePermissions();
  const toast = useToast();

  // Check if user can edit products
  const canEdit = hasPermission(Permission.UPDATE_PRODUCT);
  const canDelete = hasPermission(Permission.DELETE_PRODUCT);

  const [product, setProduct] = useState<Product | null>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  
  // View/Edit mode state - default to View mode
  const [isEditMode, setIsEditMode] = useState(false);

  // Form state
  const [formData, setFormData] = useState<any>({});
  const [originalFormData, setOriginalFormData] = useState<any>({});
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [newImages, setNewImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  useEffect(() => {
    fetchProduct();
  }, [productId]);

  const fetchProduct = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await productsApi.getProduct(productId);

      if (response.success && response.data) {
        setProduct(response.data.product);
        initializeFormData(response.data.product);
      } else {
        setError("Failed to load product");
      }
    } catch (err: any) {
      console.error("Error fetching product:", err);
      setError(err.message || "Failed to load product");
    } finally {
      setLoading(false);
    }
  };

  const initializeFormData = (prod: Product) => {
    const baseData = {
      price: prod.price,
      compareAtPrice: prod.compareAtPrice || "",
      costPrice: prod.costPrice || "",
      stockQuantity: prod.stockQuantity,
      trackQuantity: prod.trackQuantity,
      continueSellingOutOfStock: prod.continueSellingOutOfStock,
      status: prod.status,
      tags: prod.tags, // Keep as array for MultiSelect
      sku: prod.sku,
    };

    let formDataToSet: any = {};

    if (prod.section === "CAFE") {
      const cafe = (prod as CafeProduct).cafeProduct;
      formDataToSet = {
        ...baseData,
        name: cafe.name,
        description: cafe.description || "",
        category: cafe.category,
        origin: cafe.origin || "",
        roastLevel: cafe.roastLevel || "",
        caffeineContent: cafe.caffeineContent || "",
        size: cafe.size || "",
        temperature: cafe.temperature || "",
        allergens: cafe.allergens?.join(", ") || "",
        calories: cafe.calories || "",
      };
    } else if (prod.section === "FLOWERS") {
      const flowers = (prod as FlowersProduct).flowersProduct;
      formDataToSet = {
        ...baseData,
        name: flowers.name,
        description: flowers.description || "",
        arrangementType: flowers.arrangementType,
        occasion: flowers.occasion || "",
        colors: flowers.colors || [],
        flowerTypes: flowers.flowerTypes || [],
        size: flowers.size || "",
        seasonality: flowers.seasonality || "",
        careInstructions: flowers.careInstructions || "",
        vaseIncluded: flowers.vaseIncluded,
      };
    } else if (prod.section === "BOOKS") {
      const books = (prod as BooksProduct).booksProduct;
      formDataToSet = {
        ...baseData,
        collections: prod.collections, // Keep as array for MultiSelect
        title: books.title,
        description: books.description || "",
        author: books.author,
        isbn: books.isbn || "",
        publisher: books.publisher || "",
        publishDate: books.publishDate || "",
        language: books.language,
        pageCount: books.pageCount || "",
        format: books.format,
        genre: books.genre.join(", "),
        condition: books.condition,
        edition: books.edition || "",
        dimensions: books.dimensions || "",
        weight: books.weight || "",
      };
    }

    setFormData(formDataToSet);
    setOriginalFormData(formDataToSet);
  };

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const existingCount = (product?.images?.length || 0) + newImages.length;
    const availableSlots = MAX_IMAGE_COUNT - existingCount;
    if (availableSlots <= 0) {
      setImageError("Maximum 10 images allowed per product.");
      return;
    }

    const filesToProcess = files.slice(0, availableSlots);
    const validationResults = await Promise.all(
      filesToProcess.map(async (file) => {
        const validation = await validateProductImage(file);
        return { file, validation };
      })
    );

    const validFiles = validationResults.filter((item) => item.validation.valid).map((item) => item.file);
    const invalidMessages = validationResults
      .filter((item) => !item.validation.valid && item.validation.error)
      .map((item) => `${item.file.name}: ${item.validation.error}`);

    if (invalidMessages.length > 0) {
      setImageError(invalidMessages.join(" "));
    } else {
      setImageError(null);
    }

    if (validFiles.length === 0) return;

    setNewImages((prev) => [...prev, ...validFiles]);

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeNewImage = (index: number) => {
    setNewImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageError(null);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Base validation
    if (!formData.price || isNaN(parseFloat(formData.price)) || parseFloat(formData.price) < 0.01) {
      newErrors.price = "Price must be at least 0.01";
    }
    if (formData.compareAtPrice && (isNaN(parseFloat(formData.compareAtPrice)) || parseFloat(formData.compareAtPrice) < 0)) {
      newErrors.compareAtPrice = "Compare at price cannot be negative";
    }
    if (formData.costPrice && (isNaN(parseFloat(formData.costPrice)) || parseFloat(formData.costPrice) < 0)) {
      newErrors.costPrice = "Cost price cannot be negative";
    }
    if (isNaN(parseInt(formData.stockQuantity)) || parseInt(formData.stockQuantity) < 0 || !Number.isInteger(Number(formData.stockQuantity))) {
      newErrors.stockQuantity = "Stock quantity must be a positive whole number";
    }

    // Section-specific validation
    if (product?.section === "CAFE") {
      if (!formData.name?.trim()) newErrors.name = "Name is required";
      if (!formData.category?.trim()) newErrors.category = "Category is required";
      if (formData.size && (isNaN(parseFloat(formData.size)) || parseFloat(formData.size) < 0)) {
        newErrors.size = "Size cannot be negative";
      }
      if (formData.calories && (isNaN(parseInt(formData.calories)) || parseInt(formData.calories) < 0 || !Number.isInteger(Number(formData.calories)))) {
        newErrors.calories = "Calories must be a positive whole number";
      }
    } else if (product?.section === "FLOWERS") {
      if (!formData.name?.trim()) newErrors.name = "Name is required";
      if (!formData.arrangementType?.trim()) newErrors.arrangementType = "Arrangement type is required";
    } else if (product?.section === "BOOKS") {
      if (!formData.title?.trim()) newErrors.title = "Title is required";
      if (!formData.author?.trim()) newErrors.author = "Author is required";
      if (formData.pageCount && (isNaN(parseInt(formData.pageCount)) || parseInt(formData.pageCount) < 0 || !Number.isInteger(Number(formData.pageCount)))) {
        newErrors.pageCount = "Page count must be a positive whole number";
      }
      // Ensure compareAtPrice is validated for books too
      if (formData.compareAtPrice && (isNaN(parseFloat(formData.compareAtPrice)) || parseFloat(formData.compareAtPrice) < 0)) {
        newErrors.compareAtPrice = "Compare at price cannot be negative";
      }
    }

    if (Object.keys(newErrors).length > 0) {
      // Display the first error
      const firstError = Object.values(newErrors)[0];
      toast.error(firstError);
      return false;
    }
    return true;
  };

  const handleDeleteImage = async (imageId: string) => {
    if (!product || !confirm("Are you sure you want to delete this image?")) return;

    try {
      const response = await productsApi.deleteImage(product.id, imageId);
      if (response.success) {
        // Refresh product
        fetchProduct();
      }
    } catch (err: any) {
      toast.error("Failed to delete image: " + err.message);
    }
  };

  const handleSave = async () => {
    if (!product) return;

    // Validate form data
    if (!validate()) {
      return;
    }

    try {
      setSaving(true);

      // Build update payload based on section
      // Tags are already arrays from MultiSelect

      const updateData: any = {
        price: parseFloat(formData.price),
        compareAtPrice: formData.compareAtPrice ? parseFloat(formData.compareAtPrice) : undefined,
        costPrice: formData.costPrice ? parseFloat(formData.costPrice) : undefined,
        stockQuantity: parseInt(formData.stockQuantity),
        trackQuantity: formData.trackQuantity,
        continueSellingOutOfStock: formData.continueSellingOutOfStock,
        status: formData.status,
        tags: formData.tags || [], // Already an array from MultiSelect
      };

      if (product.section === "CAFE") {
        updateData.cafeAttributes = {
          name: formData.name,
          description: formData.description || undefined,
          category: formData.category,
          origin: formData.origin || undefined,
          roastLevel: formData.roastLevel || undefined,
          caffeineContent: formData.caffeineContent || undefined,
          size: formData.size || undefined,
          temperature: formData.temperature || undefined,
          allergens: formData.allergens ? formData.allergens.split(",").map((a: string) => a.trim()).filter(Boolean) : [],
          calories: formData.calories ? parseInt(formData.calories) : undefined,
        };
      } else if (product.section === "FLOWERS") {
        updateData.flowersAttributes = {
          name: formData.name,
          description: formData.description || undefined,
          arrangementType: formData.arrangementType,
          occasion: formData.occasion || undefined,
          colors: formData.colors || [],
          flowerTypes: formData.flowerTypes || [],
          size: formData.size || undefined,
          seasonality: formData.seasonality || undefined,
          careInstructions: formData.careInstructions || undefined,
          vaseIncluded: formData.vaseIncluded,
        };
      } else if (product.section === "BOOKS") {
        // Books: merge collections into tags (both already arrays from MultiSelect)
        const mergedBooksTags = Array.from(new Set([...(formData.tags || []), ...(formData.collections || [])]));
        
        updateData.tags = mergedBooksTags;
        updateData.collections = formData.collections || []; // Already an array from MultiSelect
        updateData.booksAttributes = {
          title: formData.title,
          description: formData.description || undefined,
          author: formData.author,
          isbn: formData.isbn || undefined,
          publisher: formData.publisher || undefined,
          publishDate: formData.publishDate || undefined,
          language: formData.language || "English",
          pageCount: formData.pageCount ? parseInt(formData.pageCount) : undefined,
          format: formData.format,
          genre: formData.genre ? formData.genre.split(",").map((g: string) => g.trim()).filter(Boolean) : [],
          condition: formData.condition || "New",
          edition: formData.edition || undefined,
          dimensions: formData.dimensions || undefined,
          weight: formData.weight ? parseInt(formData.weight) : undefined,
        };
      }

      const response = await productsApi.updateProduct(product.id, updateData);

      if (response.success) {
        // Upload new images if any
        if (newImages.length > 0) {
          try {
            await productsApi.uploadImages(product.id, newImages);
            setNewImages([]);
            setImagePreviews([]);
          } catch (imgErr: any) {
            console.error("Failed to upload new images:", imgErr);
            toast.warning(imgErr?.message || "Some images failed to upload. Please try again.");
          }
        }

        // Refresh product and return to view mode
        await fetchProduct();
        setIsEditMode(false);
        toast.success("Product updated successfully!");
      } else {
        throw new Error("Failed to update product");
      }
    } catch (err: any) {
      console.error("Error saving product:", err);
      toast.error("Failed to save product: " + err.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    // Revert form data to original values
    setFormData({ ...originalFormData });
    // Clear any new images
    setNewImages([]);
    setImagePreviews([]);
    setImageError(null);
    // Return to view mode
    setIsEditMode(false);
  };

  const handleDelete = async () => {
    if (!product || !confirm("Are you sure you want to delete this product? This action cannot be undone.")) return;

    try {
      const response = await productsApi.deleteProduct(product.id);
      if (response.success) {
        toast.success("Product deleted successfully!");
        router.push("/products");
      }
    } catch (err: any) {
      toast.error("Failed to delete product: " + err.message);
    }
  };

  const getPreviewUrl = (prod: Product) => {
    const baseUrl = "https://www.triobymaham.com";
    switch (prod.section) {
      case "CAFE":
        return `${baseUrl}/CafeMenu/${prod.id}`;
      case "FLOWERS":
        return `${baseUrl}/flowers/${prod.id}`;
      case "BOOKS":
        return `${baseUrl}/books/${prod.id}`;
      default:
        return "";
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-screen">
        <Loader2 className="w-8 h-8 animate-spin text-gray-400" />
        <span className="ml-2 text-gray-600">Loading product...</span>
      </div>
    );
  }

  if (error || !product) {
    return (
      <div className="flex flex-col items-center justify-center h-screen">
        <p className="text-red-600 mb-4">{error || "Product not found"}</p>
        <Button onClick={() => router.push("/products")}>Back to Products</Button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Top Action Bar */}
      <div className="bg-[#1a1a1a] border-b border-gray-800">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-3">
            <Link href="/products">
              <button className="p-1.5 hover:bg-[#303030] rounded transition-colors">
                <ArrowLeft className="w-5 h-5 text-gray-300" />
              </button>
            </Link>
            <div className="flex items-center gap-2">
              <span className="text-white font-medium">{getProductName(product)}</span>
              <span
                className={`px-2 py-0.5 text-white text-xs font-medium rounded ${
                  product.status === "ACTIVE" ? "bg-green-600" : "bg-gray-600"
                }`}
              >
                {product.status}
              </span>
              {!canEdit && (
                <span className="px-2 py-0.5 bg-gray-700 text-gray-300 text-xs font-medium rounded">
                  View Only
                </span>
              )}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              className="bg-transparent border-gray-600 text-gray-300 hover:bg-[#303030]"
              onClick={() => window.open(getPreviewUrl(product), '_blank')}
            >
              <ExternalLink className="w-4 h-4 mr-2" />
              Preview
            </Button>
            <PermissionGuard permission={Permission.DELETE_PRODUCT}>
              <Button
                variant="outline"
                className="bg-transparent border-gray-600 text-gray-300 hover:bg-[#303030]"
                onClick={handleDelete}
              >
                Delete
              </Button>
            </PermissionGuard>
            <PermissionGuard permission={Permission.UPDATE_PRODUCT}>
              {isEditMode ? (
                <>
                  <Button
                    variant="outline"
                    className="bg-transparent border-gray-600 text-gray-300 hover:bg-[#303030]"
                    onClick={handleCancel}
                  >
                    Cancel
                  </Button>
                  <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
                    {saving ? <Loader2 className="w-4 h-4 animate-spin mr-2" /> : <Save className="w-4 h-4 mr-2" />}
                    Update
                  </Button>
                </>
              ) : (
                <Button onClick={() => setIsEditMode(true)} className="bg-blue-600 hover:bg-blue-700 text-white">
                  <Pencil className="w-4 h-4 mr-2" />
                  Edit
                </Button>
              )}
            </PermissionGuard>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Basic Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {product.section === "BOOKS" ? "Title" : "Name"}
                  </label>
                  <input
                    type="text"
                    value={formData.title || formData.name || ""}
                    onChange={(e) =>
                      setFormData({
                        ...formData,
                        [product.section === "BOOKS" ? "title" : "name"]: e.target.value,
                      })
                    }
                    disabled={!isEditMode || !canEdit}
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <RichTextEditor
                    value={formData.description || ""}
                    onChange={(html) => setFormData({ ...formData, description: html })}
                    placeholder="Describe this product..."
                    disabled={!isEditMode || !canEdit}
                  />
                </div>
              </div>
            </div>

            {/* Section-Specific Fields - CAFE */}
            {product.section === "CAFE" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Cafe Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Category</label>
                    <input
                      type="text"
                      value={formData.category || ""}
                      onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Caffeine Content</label>
                    <input
                      type="text"
                      value={formData.caffeineContent || ""}
                      onChange={(e) => setFormData({ ...formData, caffeineContent: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Origin</label>
                    <input
                      type="text"
                      value={formData.origin || ""}
                      onChange={(e) => setFormData({ ...formData, origin: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Roast Level</label>
                    <input
                      type="text"
                      value={formData.roastLevel || ""}
                      onChange={(e) => setFormData({ ...formData, roastLevel: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
                    <input
                      type="text"
                      value={formData.size || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData({ ...formData, size: value });
                        if (value && !isNaN(parseFloat(value)) && parseFloat(value) < 0) {
                          setErrors((prev) => ({ ...prev, size: "Size cannot be negative" }));
                        } else {
                          setErrors((prev) => ({ ...prev, size: "" }));
                        }
                      }}
                      disabled={!isEditMode || !canEdit}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                        errors.size ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.size && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.size}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Temperature</label>
                    <input
                      type="text"
                      value={formData.temperature || ""}
                      onChange={(e) => setFormData({ ...formData, temperature: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Allergens (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.allergens || ""}
                      onChange={(e) => setFormData({ ...formData, allergens: e.target.value })}
                      placeholder="Dairy, Nuts, Gluten"
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.calories || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData({ ...formData, calories: value });
                        if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                          setErrors((prev) => ({ ...prev, calories: "Calories must be a positive whole number" }));
                        } else {
                          setErrors((prev) => ({ ...prev, calories: "" }));
                        }
                      }}
                      disabled={!isEditMode || !canEdit}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                        errors.calories ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.calories && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.calories}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Section-Specific Fields - FLOWERS */}
            {product.section === "FLOWERS" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Flower Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Arrangement Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.arrangementType || ""}
                      onChange={(e) => setFormData({ ...formData, arrangementType: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">Select arrangement type</option>
                      {ARRANGEMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Occasion</label>
                    <select
                      value={formData.occasion || ""}
                      onChange={(e) => setFormData({ ...formData, occasion: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      <option value="">Select occasion (optional)</option>
                      {OCCASIONS.map((occasion) => (
                        <option key={occasion} value={occasion}>
                          {occasion}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Colors <span className="text-red-500">*</span>
                    </label>
                    <MultiSelect
                      options={FLOWER_COLORS}
                      value={formData.colors || []}
                      onChange={(values) => setFormData({ ...formData, colors: values })}
                      placeholder="Select colors"
                      disabled={!isEditMode || !canEdit}
                      required
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Flower Types <span className="text-red-500">*</span>
                    </label>
                    <MultiSelect
                      options={FLOWER_TYPES}
                      value={formData.flowerTypes || []}
                      onChange={(values) => setFormData({ ...formData, flowerTypes: values })}
                      placeholder="Select flower types"
                      disabled={!isEditMode || !canEdit}
                      required
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Size <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.size || ""}
                      onChange={(e) => setFormData({ ...formData, size: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      {FLOWER_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Seasonality <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={formData.seasonality || ""}
                      onChange={(e) => setFormData({ ...formData, seasonality: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    >
                      {SEASONALITY_OPTIONS.map((season) => (
                        <option key={season} value={season}>
                          {season}
                        </option>
                      ))}
                    </select>
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Care Instructions</label>
                    <textarea
                      rows={3}
                      value={formData.careInstructions || ""}
                      onChange={(e) => setFormData({ ...formData, careInstructions: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm cursor-pointer">
                      <input
                        type="checkbox"
                        checked={formData.vaseIncluded || false}
                        onChange={(e) => setFormData({ ...formData, vaseIncluded: e.target.checked })}
                        disabled={!isEditMode || !canEdit}
                        className="mr-2"
                      />
                      Vase Included
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Section-Specific Fields - BOOKS */}
            {product.section === "BOOKS" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Book Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Author</label>
                    <input
                      type="text"
                      value={formData.author || ""}
                      onChange={(e) => setFormData({ ...formData, author: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
                    <input
                      type="text"
                      value={formData.isbn || ""}
                      onChange={(e) => setFormData({ ...formData, isbn: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
                    <input
                      type="text"
                      value={formData.publisher || ""}
                      onChange={(e) => setFormData({ ...formData, publisher: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                    <input
                      type="text"
                      value={formData.language || ""}
                      onChange={(e) => setFormData({ ...formData, language: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Page Count</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={formData.pageCount || ""}
                      onChange={(e) => {
                        const value = e.target.value;
                        setFormData({ ...formData, pageCount: value });
                        if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                          setErrors((prev) => ({ ...prev, pageCount: "Page count must be a positive whole number" }));
                        } else {
                          setErrors((prev) => ({ ...prev, pageCount: "" }));
                        }
                      }}
                      disabled={!isEditMode || !canEdit}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                        errors.pageCount ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.pageCount && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.pageCount}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Format</label>
                    <input
                      type="text"
                      value={formData.format || ""}
                      onChange={(e) => setFormData({ ...formData, format: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <input
                      type="text"
                      value={formData.condition || ""}
                      onChange={(e) => setFormData({ ...formData, condition: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Edition</label>
                    <input
                      type="text"
                      value={formData.edition || ""}
                      onChange={(e) => setFormData({ ...formData, edition: e.target.value })}
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Genres (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={formData.genre || ""}
                      onChange={(e) => setFormData({ ...formData, genre: e.target.value })}
                      placeholder="Fiction, Mystery, Thriller"
                      disabled={!isEditMode || !canEdit}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
                    />
                  </div>
                </div>
              </div>
            )}

            {/* Pricing */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Pricing</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Price</label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={formData.price || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({ ...formData, price: value });
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0.01)) {
                        setErrors((prev) => ({ ...prev, price: "Price must be at least 0.01" }));
                      } else {
                        setErrors((prev) => ({ ...prev, price: "" }));
                      }
                    }}
                    disabled={!isEditMode || !canEdit}
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                      errors.price ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.price && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Compare at Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.compareAtPrice || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({ ...formData, compareAtPrice: value });
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0)) {
                        setErrors((prev) => ({ ...prev, compareAtPrice: "Compare at price cannot be negative" }));
                      } else {
                        setErrors((prev) => ({ ...prev, compareAtPrice: "" }));
                      }
                    }}
                    disabled={!isEditMode || !canEdit}
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                      errors.compareAtPrice ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.compareAtPrice && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.compareAtPrice}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cost Price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={formData.costPrice || ""}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({ ...formData, costPrice: value });
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0)) {
                        setErrors((prev) => ({ ...prev, costPrice: "Cost price cannot be negative" }));
                      } else {
                        setErrors((prev) => ({ ...prev, costPrice: "" }));
                      }
                    }}
                    disabled={!isEditMode || !canEdit}
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                      errors.costPrice ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.costPrice && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.costPrice}</p>}
                </div>
              </div>
            </div>

            {/* Images */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Media</h2>
              <div className="space-y-4">
                {/* Existing Images */}
                {product.images && product.images.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {product.images.map((image) => {
                      const imageUrl =
                        image.signedMediumUrl || image.mediumUrl || image.signedThumbnailUrl || image.thumbnailUrl;
                      return (
                        <div key={image.id} className="relative group">
                          <Image
                            src={imageUrl}
                            alt={image.altText || "Product image"}
                            width={200}
                            height={200}
                            className="w-full h-32 object-cover rounded-lg border border-gray-200"
                          />
                          <button
                            onClick={() => handleDeleteImage(image.id)}
                            disabled={!isEditMode || !canEdit}
                            className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                          >
                            <X className="w-4 h-4" />
                          </button>
                        </div>
                      );
                    })}
                  </div>
                )}

                {/* New Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <Image
                          src={preview}
                          alt={`New image ${index + 1}`}
                          width={200}
                          height={200}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                          unoptimized
                        />
                        <button
                          onClick={() => removeNewImage(index)}
                          disabled={!isEditMode || !canEdit}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity disabled:opacity-0"
                        >
                          <X className="w-4 h-4" />
                        </button>
                        <span className="absolute bottom-2 left-2 px-2 py-0.5 bg-blue-600 text-white text-xs rounded">
                          New
                        </span>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Area */}
                <div className={`border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors ${(!isEditMode || !canEdit) ? 'opacity-50 pointer-events-none' : ''}`}>
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
                    disabled={!isEditMode || !canEdit}
                  />
                  <label htmlFor="image-upload" className="cursor-pointer">
                    <Upload className="w-12 h-12 text-gray-400 mx-auto mb-4" />
                    <p className="text-sm text-gray-600 mb-1">
                      <span className="text-blue-600 font-medium">Click to upload</span> or drag and drop
                    </p>
                    <p className="text-xs text-gray-500">PNG, JPG, WebP up to 5MB (max 10 images)</p>
                  </label>
                </div>
                {imageError && <p className="text-sm text-red-600">{imageError}</p>}
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Status</h2>
              <select
                value={formData.status || "ACTIVE"}
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                disabled={!isEditMode || !canEdit}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100"
              >
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            {/* Inventory */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Inventory</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">SKU</label>
                  <input
                    type="text"
                    value={formData.sku || ""}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Stock Quantity</label>
                  <input
                    type="number"
                    min="0"
                    step="1"
                    value={formData.stockQuantity || 0}
                    onChange={(e) => {
                      const value = e.target.value;
                      setFormData({ ...formData, stockQuantity: value });
                      if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                        setErrors((prev) => ({ ...prev, stockQuantity: "Stock quantity must be a positive whole number" }));
                      } else {
                        setErrors((prev) => ({ ...prev, stockQuantity: "" }));
                      }
                    }}
                    disabled={!isEditMode || !canEdit}
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 disabled:bg-gray-100 ${
                      errors.stockQuantity ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.stockQuantity && isEditMode && <p className="text-xs text-red-500 mt-1">{errors.stockQuantity}</p>}
                </div>
                <div>
                  <label className="flex items-center text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.trackQuantity || false}
                      onChange={(e) => setFormData({ ...formData, trackQuantity: e.target.checked })}
                      disabled={!isEditMode || !canEdit}
                      className="mr-2"
                    />
                    Track inventory
                  </label>
                </div>
                <div>
                  <label className="flex items-center text-sm cursor-pointer">
                    <input
                      type="checkbox"
                      checked={formData.continueSellingOutOfStock || false}
                      onChange={(e) =>
                        setFormData({ ...formData, continueSellingOutOfStock: e.target.checked })
                      }
                      disabled={!isEditMode || !canEdit}
                      className="mr-2"
                    />
                    Continue selling when out of stock
                  </label>
                </div>
              </div>
            </div>

            {/* Organization */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Organization</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Section</label>
                  <input
                    type="text"
                    value={product.section}
                    disabled
                    className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm bg-gray-50"
                  />
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags <span className="text-red-500">*</span>
                  </label>
                  <MultiSelect
                    options={
                      product.section === "CAFE"
                        ? CAFE_CATEGORY_ITEMS
                        : product.section === "FLOWERS"
                        ? FLOWER_CATEGORY_ITEMS
                        : BOOK_CATEGORY_ITEMS
                    }
                    value={formData.tags || []}
                    onChange={(values) => setFormData({ ...formData, tags: values })}
                    placeholder={
                      product.section === "CAFE"
                        ? "Select cafe tags"
                        : product.section === "FLOWERS"
                        ? "Select flower tags"
                        : "Select book tags"
                    }
                    disabled={!isEditMode || !canEdit}
                    required
                  />
                </div>
                {product && product.section === "BOOKS" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Collections
                    </label>
                    <MultiSelect
                      options={BOOK_COLLECTIONS}
                      value={formData.collections || []}
                      onChange={(values) => setFormData({ ...formData, collections: values })}
                      placeholder="Select book collections"
                      disabled={!isEditMode || !canEdit}
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Collections are used for grouping books. Values will be merged with tags.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Inventory Info (Read-only) */}
            {product.inventory && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Inventory Details</h2>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between">
                    <span className="text-gray-600">On Hand:</span>
                    <span className="font-medium">{product.inventory.onHand}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Available:</span>
                    <span className="font-medium">{product.inventory.available}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Committed:</span>
                    <span className="font-medium">{product.inventory.committed}</span>
                  </div>
                  <div className="flex justify-between">
                    <span className="text-gray-600">Location:</span>
                    <span className="font-medium">{product.inventory.location}</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
