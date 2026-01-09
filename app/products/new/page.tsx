"use client";

import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { useSearchParams } from "next/navigation";
import { ArrowLeft, Upload, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { MultiSelect } from "@/components/ui/multi-select";
import { RichTextEditor } from "@/components/ui/rich-text-editor";
import { useToast } from "@/components/ui/toast";
import { productsApi } from "@/lib/api/products";
import type { CreateProductRequest } from "@/lib/types/product";
import { toApiSection } from "@/lib/utils/product-helpers";
import { validateProductImage } from "@/lib/utils/image-validation";
import {
  ARRANGEMENT_TYPES,
  OCCASIONS,
  FLOWER_COLORS,
  FLOWER_TYPES,
  FLOWER_SIZES,
  SEASONALITY_OPTIONS,
  FLOWER_CATEGORY_ITEMS,
  DEFAULT_FLOWER_COLOR,
  DEFAULT_FLOWER_SIZE,
  DEFAULT_SEASONALITY,
} from "@/lib/constants/flower-options";
import { CAFE_CATEGORY_ITEMS } from "@/lib/constants/cafe-options";
import { BOOK_COLLECTIONS, BOOK_CATEGORY_ITEMS } from "@/lib/constants/book-options";

type ProductSection = "cafe" | "flowers" | "books";
const MAX_IMAGE_COUNT = 10;

export default function NewProductPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const sectionParam = searchParams.get("section") as ProductSection;
  const toast = useToast();

  const [selectedSection, setSelectedSection] = useState<ProductSection>(sectionParam || "cafe");
  const [saving, setSaving] = useState(false);

  // Form state - Base fields
  const [sku, setSku] = useState("");
  const [price, setPrice] = useState("");
  const [compareAtPrice, setCompareAtPrice] = useState("");
  const [costPrice, setCostPrice] = useState("");
  const [stockQuantity, setStockQuantity] = useState("");
  const [trackQuantity, setTrackQuantity] = useState(true);
  const [continueSellingOutOfStock, setContinueSellingOutOfStock] = useState(false);
  const [tags, setTags] = useState<string[]>([]); // Multi-select array for all sections
  const [booksCollections, setBooksCollections] = useState<string[]>([]); // Multi-select array for books only
  const [status, setStatus] = useState<"ACTIVE" | "DRAFT">("ACTIVE");

  // Cafe-specific fields
  const [cafeName, setCafeName] = useState("");
  const [cafeDescription, setCafeDescription] = useState("");
  const [cafeCategory, setCafeCategory] = useState("");
  const [cafeOrigin, setCafeOrigin] = useState("");
  const [cafeRoastLevel, setCafeRoastLevel] = useState("");
  const [cafeCaffeineContent, setCafeCaffeineContent] = useState("");
  const [cafeSize, setCafeSize] = useState("");
  const [cafeTemperature, setCafeTemperature] = useState("");
  const [cafeAllergens, setCafeAllergens] = useState("");
  const [cafeCalories, setCafeCalories] = useState("");

  // Flowers-specific fields
  const [flowersName, setFlowersName] = useState("");
  const [flowersDescription, setFlowersDescription] = useState("");
  const [flowersArrangementType, setFlowersArrangementType] = useState("");
  const [flowersOccasion, setFlowersOccasion] = useState("");
  const [flowersColors, setFlowersColors] = useState<string[]>([DEFAULT_FLOWER_COLOR]);
  const [flowersFlowerTypes, setFlowersFlowerTypes] = useState<string[]>([]);
  const [flowersSize, setFlowersSize] = useState(DEFAULT_FLOWER_SIZE);
  const [flowersSeasonality, setFlowersSeasonality] = useState(DEFAULT_SEASONALITY);
  const [flowersCareInstructions, setFlowersCareInstructions] = useState("");
  const [flowersVaseIncluded, setFlowersVaseIncluded] = useState(false);

  // Books-specific fields
  const [booksTitle, setBooksTitle] = useState("");
  const [booksDescription, setBooksDescription] = useState("");
  const [booksAuthor, setBooksAuthor] = useState("");
  const [booksIsbn, setBooksIsbn] = useState("");
  const [booksPublisher, setBooksPublisher] = useState("");
  const [booksPublishDate, setBooksPublishDate] = useState("");
  const [booksLanguage, setBooksLanguage] = useState("English");
  const [booksPageCount, setBooksPageCount] = useState("");
  const [booksFormat, setBooksFormat] = useState("Paperback");
  const [booksGenre, setBooksGenre] = useState("");
  const [booksCondition, setBooksCondition] = useState("New");
  const [booksEdition, setBooksEdition] = useState("");
  const [booksDimensions, setBooksDimensions] = useState("");
  const [booksWeight, setBooksWeight] = useState("");

  // Image upload
  const [images, setImages] = useState<File[]>([]);
  const [imagePreviews, setImagePreviews] = useState<string[]>([]);
  const [imageError, setImageError] = useState<string | null>(null);

  const [errors, setErrors] = useState<Record<string, string>>({});

  useEffect(() => {
    if (sectionParam) {
      setSelectedSection(sectionParam);
    }
  }, [sectionParam]);

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []);
    if (files.length === 0) return;

    const availableSlots = MAX_IMAGE_COUNT - images.length;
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

    setImages((prev) => [...prev, ...validFiles]);

    validFiles.forEach((file) => {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImagePreviews((prev) => [...prev, reader.result as string]);
      };
      reader.readAsDataURL(file);
    });
  };

  const removeImage = (index: number) => {
    setImages((prev) => prev.filter((_, i) => i !== index));
    setImagePreviews((prev) => prev.filter((_, i) => i !== index));
    setImageError(null);
  };

  const validate = () => {
    const newErrors: Record<string, string> = {};

    // Base validation
    if (!sku.trim()) newErrors.sku = "SKU is required";
    if (!price.trim()) newErrors.price = "Price is required";
    else if (isNaN(parseFloat(price)) || parseFloat(price) < 0.01) {
      newErrors.price = "Price must be at least 0.01";
    }
    if (compareAtPrice && (isNaN(parseFloat(compareAtPrice)) || parseFloat(compareAtPrice) < 0)) {
      newErrors.compareAtPrice = "Compare at price cannot be negative";
    }
    if (costPrice && (isNaN(parseFloat(costPrice)) || parseFloat(costPrice) < 0)) {
      newErrors.costPrice = "Cost price cannot be negative";
    }
    if (trackQuantity && !stockQuantity.trim()) {
      newErrors.stockQuantity = "Stock quantity is required when tracking inventory";
    } else if (trackQuantity && (isNaN(parseInt(stockQuantity)) || parseInt(stockQuantity) < 0 || !Number.isInteger(Number(stockQuantity)))) {
      newErrors.stockQuantity = "Stock quantity must be a positive whole number";
    }

    // Section-specific validation
    if (selectedSection === "cafe") {
      if (!cafeName.trim()) newErrors.cafeName = "Name is required";
      if (!cafeCategory.trim()) newErrors.cafeCategory = "Category is required";
      if (cafeSize && (isNaN(parseFloat(cafeSize)) || parseFloat(cafeSize) < 0)) {
        newErrors.cafeSize = "Size cannot be negative";
      }
      if (cafeCalories && (isNaN(parseInt(cafeCalories)) || parseInt(cafeCalories) < 0 || !Number.isInteger(Number(cafeCalories)))) {
        newErrors.cafeCalories = "Calories must be a positive whole number";
      }
    } else if (selectedSection === "flowers") {
      if (!flowersName.trim()) newErrors.flowersName = "Name is required";
      if (!flowersArrangementType.trim()) newErrors.flowersArrangementType = "Arrangement type is required";
      if (flowersColors.length === 0) newErrors.flowersColors = "At least one color is required";
      if (flowersFlowerTypes.length === 0) newErrors.flowersFlowerTypes = "At least one flower type is required";
      if (!flowersSize.trim()) newErrors.flowersSize = "Size is required";
      if (!flowersSeasonality.trim()) newErrors.flowersSeasonality = "Seasonality is required";
    } else if (selectedSection === "books") {
      if (!booksTitle.trim()) newErrors.booksTitle = "Title is required";
      if (!booksAuthor.trim()) newErrors.booksAuthor = "Author is required";
      if (!booksFormat.trim()) newErrors.booksFormat = "Format is required";
      if (!booksGenre.trim()) newErrors.booksGenre = "At least one genre is required";
      if (booksPageCount && (isNaN(parseInt(booksPageCount)) || parseInt(booksPageCount) < 0 || !Number.isInteger(Number(booksPageCount)))) {
        newErrors.booksPageCount = "Page count must be a positive whole number";
      }
      // Ensure compareAtPrice is validated for books as well
      if (compareAtPrice && (isNaN(parseFloat(compareAtPrice)) || parseFloat(compareAtPrice) < 0)) {
        newErrors.compareAtPrice = "Compare at price cannot be negative";
      }
    }

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSave = async () => {
    if (!validate()) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      setSaving(true);

      // Build base product data
      // Tags are already arrays from MultiSelect components

      const baseData = {
        sku,
        section: toApiSection(selectedSection),
        price: parseFloat(price),
        compareAtPrice: compareAtPrice ? parseFloat(compareAtPrice) : undefined,
        costPrice: costPrice ? parseFloat(costPrice) : undefined,
        stockQuantity: trackQuantity ? parseInt(stockQuantity) : 0,
        trackQuantity,
        continueSellingOutOfStock,
        status,
        tags, // Already an array from MultiSelect
      };

      let productData: CreateProductRequest;

      // Build section-specific data
      if (selectedSection === "cafe") {
        productData = {
          ...baseData,
          section: "CAFE",
          cafeAttributes: {
            name: cafeName,
            description: cafeDescription || undefined,
            category: cafeCategory,
            origin: cafeOrigin || undefined,
            roastLevel: cafeRoastLevel || undefined,
            caffeineContent: cafeCaffeineContent || undefined,
            size: cafeSize || undefined,
            temperature: cafeTemperature || undefined,
            allergens: cafeAllergens ? cafeAllergens.split(",").map((a) => a.trim()).filter(Boolean) : [],
            calories: cafeCalories ? parseInt(cafeCalories) : undefined,
          },
        };
      } else if (selectedSection === "flowers") {
        productData = {
          ...baseData,
          section: "FLOWERS",
          flowersAttributes: {
            name: flowersName,
            description: flowersDescription || undefined,
            arrangementType: flowersArrangementType,
            occasion: flowersOccasion || undefined,
            colors: flowersColors,
            flowerTypes: flowersFlowerTypes,
            size: flowersSize,
            seasonality: flowersSeasonality,
            careInstructions: flowersCareInstructions || undefined,
            vaseIncluded: flowersVaseIncluded,
          },
        };
      } else {
        // books - includes both tags and collections (both already arrays from MultiSelect)
        const mergedBooksTags = Array.from(new Set([...tags, ...booksCollections]));
        
        productData = {
          ...baseData,
          section: "BOOKS",
          tags: mergedBooksTags, // Books merge collections into tags
          collections: booksCollections, // Also send collections separately for books (already array)
          booksAttributes: {
            title: booksTitle,
            description: booksDescription || undefined,
            author: booksAuthor,
            isbn: booksIsbn || undefined,
            publisher: booksPublisher || undefined,
            publishDate: booksPublishDate || undefined,
            language: booksLanguage || "English",
            pageCount: booksPageCount ? parseInt(booksPageCount) : undefined,
            format: booksFormat,
            genre: booksGenre ? booksGenre.split(",").map((g) => g.trim()).filter(Boolean) : [],
            condition: booksCondition || "New",
            edition: booksEdition || undefined,
            dimensions: booksDimensions || undefined,
            weight: booksWeight ? parseInt(booksWeight) : undefined,
          },
        };
      }

      // Create product
      const response = await productsApi.createProduct(productData);

      if (response.success && response.data) {
        const createdProduct = response.data.product;

        // Upload images if any
        if (images.length > 0) {
          try {
            await productsApi.uploadImages(createdProduct.id, images);
          } catch (imgErr: any) {
            console.error("Image upload failed:", imgErr);
            const message = imgErr?.message || "Product created but some images failed to upload.";
            toast.warning(message);
          }
        }

        toast.success("Product created successfully!");
        router.push(`/products/${createdProduct.id}`);
      } else {
        throw new Error(response.error?.message || "Failed to create product");
      }
    } catch (err: any) {
      console.error("Error creating product:", err);
      toast.error("Failed to create product: " + (err.message || "Unknown error"));
    } finally {
      setSaving(false);
    }
  };

  const handleDiscard = () => {
    const hasData =
      sku ||
      price ||
      cafeName ||
      flowersName ||
      booksTitle ||
      images.length > 0 ||
      tags ||
      (selectedSection === "books" && booksCollections);

    if (hasData) {
      if (confirm("Are you sure you want to discard this product? All unsaved changes will be lost.")) {
        router.push("/products");
      }
    } else {
      router.push("/products");
    }
  };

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
            <span className="text-white font-medium">
              Create {selectedSection === "cafe" ? "Cafe Item" : selectedSection === "flowers" ? "Flowers" : "Book"}
            </span>
          </div>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              onClick={handleDiscard}
              disabled={saving}
              className="bg-transparent border-gray-600 text-gray-300 hover:bg-[#303030]"
            >
              Discard
            </Button>
            <Button onClick={handleSave} disabled={saving} className="bg-blue-600 hover:bg-blue-700 text-white">
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin mr-2" />
                  Creating...
                </>
              ) : (
                "Create Product"
              )}
            </Button>
          </div>
        </div>
      </div>

      {/* Main Content */}
      <div className="max-w-7xl mx-auto p-6">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column - 2/3 */}
          <div className="lg:col-span-2 space-y-6">
            {/* Section Selector */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Product Category</h2>
              <div className="flex gap-3">
                <button
                  onClick={() => setSelectedSection("cafe")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    selectedSection === "cafe"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Cafe
                </button>
                <button
                  onClick={() => setSelectedSection("flowers")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    selectedSection === "flowers"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Flowers
                </button>
                <button
                  onClick={() => setSelectedSection("books")}
                  className={`flex-1 py-2 px-4 rounded-md text-sm font-medium transition-colors ${
                    selectedSection === "books"
                      ? "bg-blue-600 text-white"
                      : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                  }`}
                >
                  Books
                </button>
              </div>
            </div>

            {/* Basic Information */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Basic Information</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    {selectedSection === "books" ? "Book Title" : "Product Name"}{" "}
                    <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={
                      selectedSection === "cafe"
                        ? cafeName
                        : selectedSection === "flowers"
                        ? flowersName
                        : booksTitle
                    }
                    onChange={(e) => {
                      if (selectedSection === "cafe") {
                        setCafeName(e.target.value);
                        if (errors.cafeName) setErrors((prev) => ({ ...prev, cafeName: "" }));
                      } else if (selectedSection === "flowers") {
                        setFlowersName(e.target.value);
                        if (errors.flowersName) setErrors((prev) => ({ ...prev, flowersName: "" }));
                      } else {
                        setBooksTitle(e.target.value);
                        if (errors.booksTitle) setErrors((prev) => ({ ...prev, booksTitle: "" }));
                      }
                    }}
                    placeholder={
                      selectedSection === "books"
                        ? "e.g., The Great Gatsby"
                        : selectedSection === "cafe"
                        ? "e.g., Cappuccino"
                        : "e.g., Rose Bouquet"
                    }
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.cafeName || errors.flowersName || errors.booksTitle
                        ? "border-red-500"
                        : "border-gray-300"
                    }`}
                  />
                  {(errors.cafeName || errors.flowersName || errors.booksTitle) && (
                    <p className="text-xs text-red-500 mt-1">
                      {errors.cafeName || errors.flowersName || errors.booksTitle}
                    </p>
                  )}
                </div>

                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Description</label>
                  <RichTextEditor
                    value={
                      selectedSection === "cafe"
                        ? cafeDescription
                        : selectedSection === "flowers"
                        ? flowersDescription
                        : booksDescription
                    }
                    onChange={(html) => {
                      if (selectedSection === "cafe") setCafeDescription(html);
                      else if (selectedSection === "flowers") setFlowersDescription(html);
                      else setBooksDescription(html);
                    }}
                    placeholder="Describe this product..."
                  />
                </div>
              </div>
            </div>

            {/* Section-Specific Fields - CAFE */}
            {selectedSection === "cafe" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Cafe Item Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Category <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={cafeCategory}
                      onChange={(e) => {
                        setCafeCategory(e.target.value);
                        if (errors.cafeCategory) setErrors((prev) => ({ ...prev, cafeCategory: "" }));
                      }}
                      placeholder="e.g., Coffee, Tea, Pastries"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.cafeCategory ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.cafeCategory && <p className="text-xs text-red-500 mt-1">{errors.cafeCategory}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Caffeine Content</label>
                    <input
                      type="text"
                      value={cafeCaffeineContent}
                      onChange={(e) => setCafeCaffeineContent(e.target.value)}
                      placeholder="e.g., High, Medium, Low, None"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Origin</label>
                    <input
                      type="text"
                      value={cafeOrigin}
                      onChange={(e) => setCafeOrigin(e.target.value)}
                      placeholder="e.g., Colombia, Ethiopia"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Roast Level</label>
                    <input
                      type="text"
                      value={cafeRoastLevel}
                      onChange={(e) => setCafeRoastLevel(e.target.value)}
                      placeholder="e.g., Light, Medium, Dark"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Size</label>
                    <input
                      type="text"
                      value={cafeSize}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCafeSize(value);
                        if (value && !isNaN(parseFloat(value)) && parseFloat(value) < 0) {
                          setErrors((prev) => ({ ...prev, cafeSize: "Size cannot be negative" }));
                        } else {
                          setErrors((prev) => ({ ...prev, cafeSize: "" }));
                        }
                      }}
                      placeholder="e.g., Small, Medium, Large, 250g"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.cafeSize ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.cafeSize && <p className="text-xs text-red-500 mt-1">{errors.cafeSize}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Temperature</label>
                    <input
                      type="text"
                      value={cafeTemperature}
                      onChange={(e) => setCafeTemperature(e.target.value)}
                      placeholder="e.g., Hot, Iced, Cold Brew"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Allergens (comma-separated)
                    </label>
                    <input
                      type="text"
                      value={cafeAllergens}
                      onChange={(e) => setCafeAllergens(e.target.value)}
                      placeholder="e.g., Dairy, Nuts, Gluten"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Calories</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={cafeCalories}
                      onChange={(e) => {
                        const value = e.target.value;
                        setCafeCalories(value);
                        if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                          setErrors((prev) => ({ ...prev, cafeCalories: "Calories must be a positive whole number" }));
                        } else {
                          setErrors((prev) => ({ ...prev, cafeCalories: "" }));
                        }
                      }}
                      placeholder="e.g., 120"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.cafeCalories ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.cafeCalories && <p className="text-xs text-red-500 mt-1">{errors.cafeCalories}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Section-Specific Fields - FLOWERS */}
            {selectedSection === "flowers" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Flower Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Arrangement Type <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={flowersArrangementType}
                      onChange={(e) => {
                        setFlowersArrangementType(e.target.value);
                        if (errors.flowersArrangementType)
                          setErrors((prev) => ({ ...prev, flowersArrangementType: "" }));
                      }}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.flowersArrangementType ? "border-red-500" : "border-gray-300"
                      }`}
                    >
                      <option value="">Select arrangement type</option>
                      {ARRANGEMENT_TYPES.map((type) => (
                        <option key={type} value={type}>
                          {type}
                        </option>
                      ))}
                    </select>
                    {errors.flowersArrangementType && (
                      <p className="text-xs text-red-500 mt-1">{errors.flowersArrangementType}</p>
                    )}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Occasion</label>
                    <select
                      value={flowersOccasion}
                      onChange={(e) => setFlowersOccasion(e.target.value)}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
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
                      value={flowersColors}
                      onChange={(values) => {
                        setFlowersColors(values);
                        if (errors.flowersColors) setErrors((prev) => ({ ...prev, flowersColors: "" }));
                      }}
                      placeholder="Select colors"
                      required
                      error={errors.flowersColors}
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Flower Types <span className="text-red-500">*</span>
                    </label>
                    <MultiSelect
                      options={FLOWER_TYPES}
                      value={flowersFlowerTypes}
                      onChange={(values) => {
                        setFlowersFlowerTypes(values);
                        if (errors.flowersFlowerTypes) setErrors((prev) => ({ ...prev, flowersFlowerTypes: "" }));
                      }}
                      placeholder="Select flower types"
                      required
                      error={errors.flowersFlowerTypes}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Size <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={flowersSize}
                      onChange={(e) => {
                        setFlowersSize(e.target.value);
                        if (errors.flowersSize) setErrors((prev) => ({ ...prev, flowersSize: "" }));
                      }}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.flowersSize ? "border-red-500" : "border-gray-300"
                      }`}
                    >
                      {FLOWER_SIZES.map((size) => (
                        <option key={size} value={size}>
                          {size}
                        </option>
                      ))}
                    </select>
                    {errors.flowersSize && <p className="text-xs text-red-500 mt-1">{errors.flowersSize}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Seasonality <span className="text-red-500">*</span>
                    </label>
                    <select
                      value={flowersSeasonality}
                      onChange={(e) => {
                        setFlowersSeasonality(e.target.value);
                        if (errors.flowersSeasonality) setErrors((prev) => ({ ...prev, flowersSeasonality: "" }));
                      }}
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.flowersSeasonality ? "border-red-500" : "border-gray-300"
                      }`}
                    >
                      {SEASONALITY_OPTIONS.map((season) => (
                        <option key={season} value={season}>
                          {season}
                        </option>
                      ))}
                    </select>
                    {errors.flowersSeasonality && (
                      <p className="text-xs text-red-500 mt-1">{errors.flowersSeasonality}</p>
                    )}
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">Care Instructions</label>
                    <textarea
                      value={flowersCareInstructions}
                      onChange={(e) => setFlowersCareInstructions(e.target.value)}
                      placeholder="Provide care instructions for the flowers"
                      rows={3}
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 resize-none"
                    />
                  </div>
                  <div>
                    <label className="flex items-center text-sm">
                      <input
                        type="checkbox"
                        checked={flowersVaseIncluded}
                        onChange={(e) => setFlowersVaseIncluded(e.target.checked)}
                        className="mr-2"
                      />
                      Vase Included
                    </label>
                  </div>
                </div>
              </div>
            )}

            {/* Section-Specific Fields - BOOKS */}
            {selectedSection === "books" && (
              <div className="bg-white rounded-lg border border-gray-200 p-6">
                <h2 className="text-base font-semibold text-gray-900 mb-4">Book Details</h2>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Author <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={booksAuthor}
                      onChange={(e) => {
                        setBooksAuthor(e.target.value);
                        if (errors.booksAuthor) setErrors((prev) => ({ ...prev, booksAuthor: "" }));
                      }}
                      placeholder="e.g., F. Scott Fitzgerald"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.booksAuthor ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.booksAuthor && <p className="text-xs text-red-500 mt-1">{errors.booksAuthor}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">ISBN</label>
                    <input
                      type="text"
                      value={booksIsbn}
                      onChange={(e) => setBooksIsbn(e.target.value)}
                      placeholder="978-3-16-148410-0"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Publisher</label>
                    <input
                      type="text"
                      value={booksPublisher}
                      onChange={(e) => setBooksPublisher(e.target.value)}
                      placeholder="e.g., Penguin Books"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Language</label>
                    <input
                      type="text"
                      value={booksLanguage}
                      onChange={(e) => setBooksLanguage(e.target.value)}
                      placeholder="e.g., English"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Page Count</label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={booksPageCount}
                      onChange={(e) => {
                        const value = e.target.value;
                        setBooksPageCount(value);
                        if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                          setErrors((prev) => ({ ...prev, booksPageCount: "Page count must be a positive whole number" }));
                        } else {
                          setErrors((prev) => ({ ...prev, booksPageCount: "" }));
                        }
                      }}
                      placeholder="e.g., 320"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.booksPageCount ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.booksPageCount && <p className="text-xs text-red-500 mt-1">{errors.booksPageCount}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Format <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={booksFormat}
                      onChange={(e) => {
                        setBooksFormat(e.target.value);
                        if (errors.booksFormat) setErrors((prev) => ({ ...prev, booksFormat: "" }));
                      }}
                      placeholder="e.g., Hardcover, Paperback, eBook"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.booksFormat ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.booksFormat && <p className="text-xs text-red-500 mt-1">{errors.booksFormat}</p>}
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Condition</label>
                    <input
                      type="text"
                      value={booksCondition}
                      onChange={(e) => setBooksCondition(e.target.value)}
                      placeholder="e.g., New, Like New, Good"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">Edition</label>
                    <input
                      type="text"
                      value={booksEdition}
                      onChange={(e) => setBooksEdition(e.target.value)}
                      placeholder="e.g., 1st Edition, Revised"
                      className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                    />
                  </div>
                  <div className="col-span-2">
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Genres (comma-separated) <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="text"
                      value={booksGenre}
                      onChange={(e) => {
                        setBooksGenre(e.target.value);
                        if (errors.booksGenre) setErrors((prev) => ({ ...prev, booksGenre: "" }));
                      }}
                      placeholder="e.g., Fiction, Mystery, Thriller"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.booksGenre ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.booksGenre && <p className="text-xs text-red-500 mt-1">{errors.booksGenre}</p>}
                  </div>
                </div>
              </div>
            )}

            {/* Media */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Media</h2>
              <div className="space-y-4">
                {/* Image Previews */}
                {imagePreviews.length > 0 && (
                  <div className="grid grid-cols-4 gap-4">
                    {imagePreviews.map((preview, index) => (
                      <div key={index} className="relative group">
                        <Image
                          src={preview}
                          alt={`Preview ${index + 1}`}
                          width={200}
                          height={128}
                          className="w-full h-32 object-cover rounded-lg border border-gray-200"
                          unoptimized
                        />
                        <button
                          onClick={() => removeImage(index)}
                          className="absolute top-2 right-2 p-1 bg-red-500 text-white rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                        >
                          <X className="w-4 h-4" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                {/* Upload Area */}
                <div className="border-2 border-dashed border-gray-300 rounded-lg p-8 text-center hover:border-blue-500 transition-colors">
                  <input
                    type="file"
                    accept=".jpg,.jpeg,.png,.webp"
                    multiple
                    onChange={handleImageUpload}
                    className="hidden"
                    id="image-upload"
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

            {/* Pricing */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Pricing</h2>
              <div className="grid grid-cols-3 gap-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Price <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="number"
                    min="0.01"
                    step="0.01"
                    value={price}
                    onChange={(e) => {
                      const value = e.target.value;
                      setPrice(value);
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0.01)) {
                        setErrors((prev) => ({ ...prev, price: "Price must be at least 0.01" }));
                      } else {
                        setErrors((prev) => ({ ...prev, price: "" }));
                      }
                    }}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.price ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.price && <p className="text-xs text-red-500 mt-1">{errors.price}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Compare at price</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={compareAtPrice}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCompareAtPrice(value);
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0)) {
                        setErrors((prev) => ({ ...prev, compareAtPrice: "Compare at price cannot be negative" }));
                      } else {
                        setErrors((prev) => ({ ...prev, compareAtPrice: "" }));
                      }
                    }}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.compareAtPrice ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                    {errors.compareAtPrice && <p className="text-xs text-red-500 mt-1">{errors.compareAtPrice}</p>}
                </div>
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">Cost per item</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={costPrice}
                    onChange={(e) => {
                      const value = e.target.value;
                      setCostPrice(value);
                      if (value && (isNaN(parseFloat(value)) || parseFloat(value) < 0)) {
                        setErrors((prev) => ({ ...prev, costPrice: "Cost price cannot be negative" }));
                      } else {
                        setErrors((prev) => ({ ...prev, costPrice: "" }));
                      }
                    }}
                    placeholder="0.00"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.costPrice ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.costPrice && <p className="text-xs text-red-500 mt-1">{errors.costPrice}</p>}
                </div>
              </div>
            </div>

            {/* Inventory */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Inventory</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    SKU <span className="text-red-500">*</span>
                  </label>
                  <input
                    type="text"
                    value={sku}
                    onChange={(e) => {
                      setSku(e.target.value);
                      if (errors.sku) setErrors((prev) => ({ ...prev, sku: "" }));
                    }}
                    placeholder="e.g., CAF-ESP-001"
                    className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                      errors.sku ? "border-red-500" : "border-gray-300"
                    }`}
                  />
                  {errors.sku && <p className="text-xs text-red-500 mt-1">{errors.sku}</p>}
                </div>

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="track-quantity"
                    checked={trackQuantity}
                    onChange={(e) => setTrackQuantity(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="track-quantity" className="text-sm text-gray-700">
                    Track quantity
                  </label>
                </div>

                {trackQuantity && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Quantity <span className="text-red-500">*</span>
                    </label>
                    <input
                      type="number"
                      min="0"
                      step="1"
                      value={stockQuantity}
                      onChange={(e) => {
                        const value = e.target.value;
                        setStockQuantity(value);
                        if (value && (isNaN(parseInt(value)) || parseInt(value) < 0 || !Number.isInteger(Number(value)))) {
                          setErrors((prev) => ({ ...prev, stockQuantity: "Stock quantity must be a positive whole number" }));
                        } else {
                          setErrors((prev) => ({ ...prev, stockQuantity: "" }));
                        }
                      }}
                      placeholder="0"
                      className={`w-full px-3 py-2 border rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500 ${
                        errors.stockQuantity ? "border-red-500" : "border-gray-300"
                      }`}
                    />
                    {errors.stockQuantity && <p className="text-xs text-red-500 mt-1">{errors.stockQuantity}</p>}
                  </div>
                )}

                <div className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    id="continue-selling"
                    checked={continueSellingOutOfStock}
                    onChange={(e) => setContinueSellingOutOfStock(e.target.checked)}
                    className="w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-blue-500"
                  />
                  <label htmlFor="continue-selling" className="text-sm text-gray-700">
                    Continue selling when out of stock
                  </label>
                </div>
              </div>
            </div>
          </div>

          {/* Right Column - 1/3 */}
          <div className="space-y-6">
            {/* Status */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Status</h2>
              <select
                value={status}
                onChange={(e) => setStatus(e.target.value as "ACTIVE" | "DRAFT")}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                <option value="ACTIVE">Active</option>
                <option value="DRAFT">Draft</option>
              </select>
            </div>

            {/* Organization */}
            <div className="bg-white rounded-lg border border-gray-200 p-6">
              <h2 className="text-base font-semibold text-gray-900 mb-4">Organization</h2>
              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-1">
                    Tags <span className="text-red-500">*</span>
                  </label>
                  <MultiSelect
                    options={
                      selectedSection === "cafe"
                        ? CAFE_CATEGORY_ITEMS
                        : selectedSection === "flowers"
                        ? FLOWER_CATEGORY_ITEMS
                        : BOOK_CATEGORY_ITEMS
                    }
                    value={tags}
                    onChange={setTags}
                    placeholder={
                      selectedSection === "cafe"
                        ? "Select cafe tags"
                        : selectedSection === "flowers"
                        ? "Select flower tags"
                        : "Select book tags"
                    }
                    required
                  />
                </div>
                {selectedSection === "books" && (
                  <div>
                    <label className="block text-sm font-medium text-gray-700 mb-1">
                      Collections
                    </label>
                    <MultiSelect
                      options={BOOK_COLLECTIONS}
                      value={booksCollections}
                      onChange={setBooksCollections}
                      placeholder="Select book collections"
                    />
                    <p className="text-xs text-gray-500 mt-1">
                      Collections are used for grouping books. Values will be merged with tags.
                    </p>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
