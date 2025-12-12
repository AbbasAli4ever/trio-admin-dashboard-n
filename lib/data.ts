// Customer types and data
export interface Customer {
  id: string;
  name: string;
  email: string;
  phone?: string;
  location: string;
  orders: number;
  totalSpent: string;
  status: "active" | "inactive" | "suspended";
  createdAt: Date;
  lastOrder?: Date;
  tags?: string[];
  notes?: string;
}

export const mockCustomers: Customer[] = [
  {
    id: "cust-1",
    name: "Sarah Khan",
    email: "sarah.khan@email.com",
    phone: "+92 300 1234567",
    location: "Karachi, Pakistan",
    orders: 24,
    totalSpent: "Rs 45,000",
    status: "active",
    createdAt: new Date(Date.now() - 365 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    tags: ["VIP", "Cafe Regular"],
    notes: "Prefers almond milk in coffee",
  },
  {
    id: "cust-2",
    name: "Ahmed Ali",
    email: "ahmed.ali@email.com",
    phone: "+92 321 9876543",
    location: "Lahore, Pakistan",
    orders: 18,
    totalSpent: "Rs 32,500",
    status: "active",
    createdAt: new Date(Date.now() - 280 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    tags: ["Flowers", "Corporate"],
  },
  {
    id: "cust-3",
    name: "Fatima Malik",
    email: "fatima.malik@email.com",
    phone: "+92 333 5551234",
    location: "Islamabad, Pakistan",
    orders: 42,
    totalSpent: "Rs 78,900",
    status: "active",
    createdAt: new Date(Date.now() - 450 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    tags: ["VIP", "Books", "Cafe Regular"],
    notes: "Book club organizer, bulk orders monthly",
  },
  {
    id: "cust-4",
    name: "Hassan Raza",
    email: "hassan.raza@email.com",
    phone: "+92 345 7778888",
    location: "Karachi, Pakistan",
    orders: 8,
    totalSpent: "Rs 12,400",
    status: "active",
    createdAt: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    tags: ["Cafe"],
  },
  {
    id: "cust-5",
    name: "Zainab Ahmed",
    email: "zainab.ahmed@email.com",
    phone: "+92 312 4445555",
    location: "Lahore, Pakistan",
    orders: 31,
    totalSpent: "Rs 56,700",
    status: "active",
    createdAt: new Date(Date.now() - 320 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    tags: ["Flowers", "VIP"],
    notes: "Wedding planner, frequent flower orders",
  },
  {
    id: "cust-6",
    name: "Usman Sheikh",
    email: "usman.sheikh@email.com",
    location: "Islamabad, Pakistan",
    orders: 3,
    totalSpent: "Rs 4,200",
    status: "inactive",
    createdAt: new Date(Date.now() - 180 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 90 * 24 * 60 * 60 * 1000),
    tags: ["Books"],
  },
  {
    id: "cust-7",
    name: "Mariam Siddiqui",
    email: "mariam.siddiqui@email.com",
    phone: "+92 301 2223333",
    location: "Karachi, Pakistan",
    orders: 15,
    totalSpent: "Rs 28,900",
    status: "active",
    createdAt: new Date(Date.now() - 200 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    tags: ["Cafe", "Books"],
  },
  {
    id: "cust-8",
    name: "Bilal Iqbal",
    email: "bilal.iqbal@email.com",
    phone: "+92 323 6667777",
    location: "Lahore, Pakistan",
    orders: 12,
    totalSpent: "Rs 18,600",
    status: "active",
    createdAt: new Date(Date.now() - 240 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    tags: ["Cafe"],
  },
  {
    id: "cust-9",
    name: "Ali Javed",
    email: "ali.javed@email.com",
    location: "Islamabad, Pakistan",
    orders: 5,
    totalSpent: "Rs 7,800",
    status: "inactive",
    createdAt: new Date(Date.now() - 150 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    tags: ["Flowers"],
  },
  {
    id: "cust-10",
    name: "Ayesha Mahmood",
    email: "ayesha.mahmood@email.com",
    phone: "+92 334 8889999",
    location: "Karachi, Pakistan",
    orders: 27,
    totalSpent: "Rs 48,300",
    status: "active",
    createdAt: new Date(Date.now() - 400 * 24 * 60 * 60 * 1000),
    lastOrder: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    tags: ["VIP", "Cafe", "Flowers"],
    notes: "Birthday is March 15th",
  },
];

// Order types and data
export interface Order {
  id: string;
  orderNumber: string;
  customer: {
    name: string;
    email: string;
  };
  date: Date;
  section: "cafe" | "flowers" | "books";
  paymentStatus: "paid" | "pending" | "refunded" | "failed";
  fulfillmentStatus: "fulfilled" | "unfulfilled" | "partial" | "scheduled";
  items: number;
  total: string;
}

// Product types
export interface CafeProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  category: "coffee" | "tea" | "pastry" | "sandwich" | "dessert" | "smoothie";
  sizes: string[];
  temperatureOptions: ("hot" | "iced" | "room")[];
  caffeineContent: "none" | "low" | "medium" | "high";
  ingredients: string[];
  allergens: string[];
  calories: number;
  preparationTime: string;
  availability: "available" | "out_of_stock" | "seasonal";
  image?: string;
  sku: string;
  stockQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface FlowersProduct {
  id: string;
  name: string;
  description: string;
  price: string;
  flowerTypes: string[];
  colors: string[];
  arrangementType: "bouquet" | "vase" | "basket" | "box" | "single_stem";
  occasions: string[];
  careInstructions: string;
  freshnessDate: Date;
  stemCount: number;
  vaseIncluded: boolean;
  deliveryOptions: ("standard" | "express" | "same_day")[];
  availability: "available" | "out_of_stock" | "seasonal";
  image?: string;
  sku: string;
  stockQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

export interface BooksProduct {
  id: string;
  title: string;
  author: string;
  isbn: string;
  price: string;
  genre: string[];
  publisher: string;
  publicationDate: Date;
  pages: number;
  language: string;
  format: "hardcover" | "paperback" | "ebook";
  condition: "new" | "used_like_new" | "used_good" | "used_acceptable";
  description: string;
  availability: "available" | "out_of_stock" | "pre_order";
  image?: string;
  sku: string;
  stockQuantity: number;
  createdAt: Date;
  updatedAt: Date;
}

// Mock product data
export const mockCafeProducts: CafeProduct[] = [
  {
    id: "1",
    name: "Cappuccino",
    description: "Rich espresso with steamed milk and foam",
    price: "Rs 350",
    category: "coffee",
    sizes: ["Small", "Medium", "Large"],
    temperatureOptions: ["hot", "iced"],
    caffeineContent: "high",
    ingredients: ["Espresso", "Milk", "Foam"],
    allergens: ["Dairy"],
    calories: 120,
    preparationTime: "5 mins",
    availability: "available",
    sku: "CAF-CAP-001",
    stockQuantity: 100,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "Chocolate Croissant",
    description: "Flaky pastry filled with dark chocolate",
    price: "Rs 280",
    category: "pastry",
    sizes: ["Regular"],
    temperatureOptions: ["room"],
    caffeineContent: "none",
    ingredients: ["Flour", "Butter", "Chocolate", "Sugar", "Eggs"],
    allergens: ["Gluten", "Dairy", "Eggs"],
    calories: 320,
    preparationTime: "2 mins",
    availability: "available",
    sku: "CAF-CRO-001",
    stockQuantity: 45,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    name: "Green Tea Latte",
    description: "Premium matcha with steamed milk",
    price: "Rs 420",
    category: "tea",
    sizes: ["Small", "Medium", "Large"],
    temperatureOptions: ["hot", "iced"],
    caffeineContent: "medium",
    ingredients: ["Matcha Powder", "Milk", "Honey"],
    allergens: ["Dairy"],
    calories: 180,
    preparationTime: "4 mins",
    availability: "available",
    sku: "CAF-TEA-001",
    stockQuantity: 80,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const mockFlowersProducts: FlowersProduct[] = [
  {
    id: "1",
    name: "Rose Elegance Bouquet",
    description: "Stunning arrangement of premium red roses",
    price: "Rs 2,500",
    flowerTypes: ["Roses"],
    colors: ["Red", "White"],
    arrangementType: "bouquet",
    occasions: ["Wedding", "Anniversary", "Valentine's Day"],
    careInstructions: "Change water daily, keep in cool place, trim stems every 2 days",
    freshnessDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    stemCount: 12,
    vaseIncluded: false,
    deliveryOptions: ["standard", "express", "same_day"],
    availability: "available",
    sku: "FLO-ROS-001",
    stockQuantity: 25,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    name: "Spring Mix Vase",
    description: "Colorful mixed flowers in decorative vase",
    price: "Rs 3,800",
    flowerTypes: ["Tulips", "Daisies", "Lilies"],
    colors: ["Yellow", "Pink", "White"],
    arrangementType: "vase",
    occasions: ["Birthday", "Get Well Soon", "Thank You"],
    careInstructions: "Keep water clean, avoid direct sunlight, mist flowers daily",
    freshnessDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    stemCount: 20,
    vaseIncluded: true,
    deliveryOptions: ["standard", "express"],
    availability: "available",
    sku: "FLO-MIX-001",
    stockQuantity: 15,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    name: "Orchid Paradise Box",
    description: "Exotic orchids in premium gift box",
    price: "Rs 4,500",
    flowerTypes: ["Orchids"],
    colors: ["Purple", "White"],
    arrangementType: "box",
    occasions: ["Corporate Gifts", "Congratulations", "Housewarming"],
    careInstructions: "Water once weekly, indirect sunlight, maintain humidity",
    freshnessDate: new Date(Date.now() + 14 * 24 * 60 * 60 * 1000),
    stemCount: 6,
    vaseIncluded: false,
    deliveryOptions: ["express", "same_day"],
    availability: "available",
    sku: "FLO-ORC-001",
    stockQuantity: 10,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

export const mockBooksProducts: BooksProduct[] = [
  {
    id: "1",
    title: "The Kite Runner",
    author: "Khaled Hosseini",
    isbn: "978-1594631931",
    price: "Rs 950",
    genre: ["Fiction", "Historical", "Drama"],
    publisher: "Riverhead Books",
    publicationDate: new Date("2003-05-29"),
    pages: 371,
    language: "English",
    format: "paperback",
    condition: "new",
    description: "A powerful story of friendship, redemption, and the haunting effects of the past",
    availability: "available",
    sku: "BOO-FIC-001",
    stockQuantity: 35,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "2",
    title: "Educated",
    author: "Tara Westover",
    isbn: "978-0399590504",
    price: "Rs 1,200",
    genre: ["Biography", "Memoir", "Non-fiction"],
    publisher: "Random House",
    publicationDate: new Date("2018-02-20"),
    pages: 334,
    language: "English",
    format: "hardcover",
    condition: "new",
    description: "A memoir about a young woman who leaves her survivalist family and goes on to earn a PhD from Cambridge",
    availability: "available",
    sku: "BOO-BIO-001",
    stockQuantity: 22,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
  {
    id: "3",
    title: "Atomic Habits",
    author: "James Clear",
    isbn: "978-0735211292",
    price: "Rs 1,450",
    genre: ["Self-Help", "Business", "Psychology"],
    publisher: "Avery",
    publicationDate: new Date("2018-10-16"),
    pages: 320,
    language: "English",
    format: "hardcover",
    condition: "new",
    description: "An easy and proven way to build good habits and break bad ones",
    availability: "available",
    sku: "BOO-SEL-001",
    stockQuantity: 40,
    createdAt: new Date(),
    updatedAt: new Date(),
  },
];

// Inventory types
export interface InventoryItem {
  id: string;
  productName: string;
  sku: string;
  section: "cafe" | "flowers" | "books";
  variant?: string;
  available: number;
  onHand: number;
  committed: number;
  incoming: number;
  location: string;
  supplier?: string;
  costPrice: string;
  sellingPrice: string;
  status: "in_stock" | "low_stock" | "out_of_stock" | "discontinued";
  lastRestocked?: Date;
  reorderPoint: number;
  reorderQuantity: number;
  unit: string;
  barcode?: string;
}

export const mockInventoryItems: InventoryItem[] = [
  // Cafe items
  {
    id: "inv-1",
    productName: "Cappuccino",
    sku: "CAF-CAP-001",
    section: "cafe",
    variant: "Small",
    available: 100,
    onHand: 100,
    committed: 0,
    incoming: 50,
    location: "Main Store",
    supplier: "Coffee Beans Ltd",
    costPrice: "Rs 150",
    sellingPrice: "Rs 350",
    status: "in_stock",
    lastRestocked: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    reorderPoint: 20,
    reorderQuantity: 100,
    unit: "servings",
    barcode: "1234567890123",
  },
  {
    id: "inv-2",
    productName: "Chocolate Croissant",
    sku: "CAF-CRO-001",
    section: "cafe",
    available: 12,
    onHand: 45,
    committed: 33,
    incoming: 0,
    location: "Main Store",
    supplier: "Bakery Supplies Co",
    costPrice: "Rs 120",
    sellingPrice: "Rs 280",
    status: "low_stock",
    lastRestocked: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    reorderPoint: 15,
    reorderQuantity: 50,
    unit: "pieces",
    barcode: "1234567890124",
  },
  {
    id: "inv-3",
    productName: "Green Tea Latte",
    sku: "CAF-TEA-001",
    section: "cafe",
    variant: "Medium",
    available: 80,
    onHand: 80,
    committed: 0,
    incoming: 30,
    location: "Main Store",
    supplier: "Tea Imports Inc",
    costPrice: "Rs 180",
    sellingPrice: "Rs 420",
    status: "in_stock",
    lastRestocked: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    reorderPoint: 25,
    reorderQuantity: 80,
    unit: "servings",
    barcode: "1234567890125",
  },
  // Flowers items
  {
    id: "inv-4",
    productName: "Rose Elegance Bouquet",
    sku: "FLO-ROS-001",
    section: "flowers",
    available: 18,
    onHand: 25,
    committed: 7,
    incoming: 20,
    location: "Flower Cooler 1",
    supplier: "Fresh Blooms Wholesale",
    costPrice: "Rs 1,200",
    sellingPrice: "Rs 2,500",
    status: "in_stock",
    lastRestocked: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    reorderPoint: 10,
    reorderQuantity: 25,
    unit: "bouquets",
    barcode: "1234567890126",
  },
  {
    id: "inv-5",
    productName: "Spring Mix Vase",
    sku: "FLO-MIX-001",
    section: "flowers",
    available: 8,
    onHand: 15,
    committed: 7,
    incoming: 15,
    location: "Flower Cooler 2",
    supplier: "Garden Flowers Ltd",
    costPrice: "Rs 1,800",
    sellingPrice: "Rs 3,800",
    status: "low_stock",
    lastRestocked: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
    reorderPoint: 8,
    reorderQuantity: 20,
    unit: "arrangements",
    barcode: "1234567890127",
  },
  {
    id: "inv-6",
    productName: "Orchid Paradise Box",
    sku: "FLO-ORC-001",
    section: "flowers",
    available: 0,
    onHand: 10,
    committed: 10,
    incoming: 12,
    location: "Flower Cooler 1",
    supplier: "Exotic Orchids Co",
    costPrice: "Rs 2,200",
    sellingPrice: "Rs 4,500",
    status: "out_of_stock",
    lastRestocked: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    reorderPoint: 5,
    reorderQuantity: 15,
    unit: "boxes",
    barcode: "1234567890128",
  },
  // Books items
  {
    id: "inv-7",
    productName: "The Kite Runner",
    sku: "BOO-FIC-001",
    section: "books",
    variant: "Paperback",
    available: 35,
    onHand: 35,
    committed: 0,
    incoming: 0,
    location: "Shelf A-12",
    supplier: "Book Distributors Inc",
    costPrice: "Rs 450",
    sellingPrice: "Rs 950",
    status: "in_stock",
    lastRestocked: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    reorderPoint: 10,
    reorderQuantity: 30,
    unit: "copies",
    barcode: "9781594631931",
  },
  {
    id: "inv-8",
    productName: "Educated",
    sku: "BOO-BIO-001",
    section: "books",
    variant: "Hardcover",
    available: 5,
    onHand: 22,
    committed: 17,
    incoming: 25,
    location: "Shelf B-08",
    supplier: "Random House Distribution",
    costPrice: "Rs 600",
    sellingPrice: "Rs 1,200",
    status: "low_stock",
    lastRestocked: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    reorderPoint: 8,
    reorderQuantity: 25,
    unit: "copies",
    barcode: "9780399590504",
  },
  {
    id: "inv-9",
    productName: "Atomic Habits",
    sku: "BOO-SEL-001",
    section: "books",
    variant: "Hardcover",
    available: 40,
    onHand: 40,
    committed: 0,
    incoming: 20,
    location: "Shelf C-05",
    supplier: "Avery Publishing",
    costPrice: "Rs 700",
    sellingPrice: "Rs 1,450",
    status: "in_stock",
    lastRestocked: new Date(Date.now() - 4 * 24 * 60 * 60 * 1000),
    reorderPoint: 12,
    reorderQuantity: 35,
    unit: "copies",
    barcode: "9780735211292",
  },
  {
    id: "inv-10",
    productName: "Coffee Beans - Arabica",
    sku: "CAF-BEA-001",
    section: "cafe",
    available: 0,
    onHand: 0,
    committed: 0,
    incoming: 100,
    location: "Storage Room A",
    supplier: "Coffee Beans Ltd",
    costPrice: "Rs 800",
    sellingPrice: "Rs 1,800",
    status: "out_of_stock",
    lastRestocked: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    reorderPoint: 10,
    reorderQuantity: 50,
    unit: "kg",
    barcode: "1234567890129",
  },
];

// Purchase Order types
export interface PurchaseOrder {
  id: string;
  poNumber: string;
  supplier: string;
  section: "cafe" | "flowers" | "books";
  status: "draft" | "pending" | "ordered" | "receiving" | "received" | "cancelled";
  orderDate: Date;
  expectedDate?: Date;
  receivedDate?: Date;
  items: PurchaseOrderItem[];
  subtotal: string;
  tax: string;
  shipping: string;
  total: string;
  notes?: string;
  createdBy: string;
  destination: string;
}

export interface PurchaseOrderItem {
  id: string;
  productName: string;
  sku: string;
  quantity: number;
  received: number;
  costPrice: string;
  total: string;
}

export const mockPurchaseOrders: PurchaseOrder[] = [
  {
    id: "po-1",
    poNumber: "PO-1001",
    supplier: "Coffee Beans Ltd",
    section: "cafe",
    status: "received",
    orderDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    expectedDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    receivedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    items: [
      {
        id: "poi-1",
        productName: "Cappuccino Mix",
        sku: "CAF-CAP-001",
        quantity: 100,
        received: 100,
        costPrice: "Rs 150",
        total: "Rs 15,000",
      },
      {
        id: "poi-2",
        productName: "Coffee Beans - Arabica",
        sku: "CAF-BEA-001",
        quantity: 50,
        received: 50,
        costPrice: "Rs 800",
        total: "Rs 40,000",
      },
    ],
    subtotal: "Rs 55,000",
    tax: "Rs 8,250",
    shipping: "Rs 1,500",
    total: "Rs 64,750",
    notes: "Delivery completed successfully",
    createdBy: "Admin User",
    destination: "Main Store",
  },
  {
    id: "po-2",
    poNumber: "PO-1002",
    supplier: "Fresh Blooms Wholesale",
    section: "flowers",
    status: "ordered",
    orderDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    expectedDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
    items: [
      {
        id: "poi-3",
        productName: "Rose Elegance Bouquet",
        sku: "FLO-ROS-001",
        quantity: 25,
        received: 0,
        costPrice: "Rs 1,200",
        total: "Rs 30,000",
      },
      {
        id: "poi-4",
        productName: "Spring Mix Vase",
        sku: "FLO-MIX-001",
        quantity: 20,
        received: 0,
        costPrice: "Rs 1,800",
        total: "Rs 36,000",
      },
    ],
    subtotal: "Rs 66,000",
    tax: "Rs 9,900",
    shipping: "Rs 2,000",
    total: "Rs 77,900",
    notes: "Urgent order for wedding season",
    createdBy: "Admin User",
    destination: "Flower Cooler 1",
  },
  {
    id: "po-3",
    poNumber: "PO-1003",
    supplier: "Book Distributors Inc",
    section: "books",
    status: "receiving",
    orderDate: new Date(Date.now() - 7 * 24 * 60 * 60 * 1000),
    expectedDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    items: [
      {
        id: "poi-5",
        productName: "The Kite Runner",
        sku: "BOO-FIC-001",
        quantity: 30,
        received: 15,
        costPrice: "Rs 450",
        total: "Rs 13,500",
      },
      {
        id: "poi-6",
        productName: "Educated",
        sku: "BOO-BIO-001",
        quantity: 25,
        received: 0,
        costPrice: "Rs 600",
        total: "Rs 15,000",
      },
    ],
    subtotal: "Rs 28,500",
    tax: "Rs 4,275",
    shipping: "Rs 800",
    total: "Rs 33,575",
    notes: "Partial shipment received",
    createdBy: "Admin User",
    destination: "Shelf A-12",
  },
  {
    id: "po-4",
    poNumber: "PO-1004",
    supplier: "Bakery Supplies Co",
    section: "cafe",
    status: "pending",
    orderDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000),
    expectedDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
    items: [
      {
        id: "poi-7",
        productName: "Chocolate Croissant",
        sku: "CAF-CRO-001",
        quantity: 50,
        received: 0,
        costPrice: "Rs 120",
        total: "Rs 6,000",
      },
    ],
    subtotal: "Rs 6,000",
    tax: "Rs 900",
    shipping: "Rs 500",
    total: "Rs 7,400",
    createdBy: "Admin User",
    destination: "Main Store",
  },
  {
    id: "po-5",
    poNumber: "PO-1005",
    supplier: "Exotic Orchids Co",
    section: "flowers",
    status: "draft",
    orderDate: new Date(),
    expectedDate: new Date(Date.now() + 10 * 24 * 60 * 60 * 1000),
    items: [
      {
        id: "poi-8",
        productName: "Orchid Paradise Box",
        sku: "FLO-ORC-001",
        quantity: 15,
        received: 0,
        costPrice: "Rs 2,200",
        total: "Rs 33,000",
      },
    ],
    subtotal: "Rs 33,000",
    tax: "Rs 4,950",
    shipping: "Rs 1,800",
    total: "Rs 39,750",
    notes: "Draft order - needs approval",
    createdBy: "Admin User",
    destination: "Flower Cooler 1",
  },
];

// Gift Card types and data
export interface GiftCard {
  id: string;
  code: string;
  balance: number;
  initialValue: number;
  status: "active" | "used" | "expired" | "cancelled";
  issuedTo: string;
  email: string;
  phone?: string;
  issuedDate: Date;
  expiryDate: Date;
  design: "cafe" | "flowers" | "books" | "custom";
  message?: string;
  usageHistory: {
    id: string;
    date: Date;
    amount: number;
    orderNumber: string;
    remainingBalance: number;
  }[];
  createdBy: string;
}

export const mockGiftCards: GiftCard[] = [
  {
    id: "gc-1",
    code: "TRIO-CAFE-2024-001",
    balance: 5000,
    initialValue: 5000,
    status: "active",
    issuedTo: "Sarah Khan",
    email: "sarah@email.com",
    phone: "+92 300 1234567",
    issuedDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 355 * 24 * 60 * 60 * 1000),
    design: "cafe",
    message: "Happy Birthday! Enjoy your favorite coffee on us!",
    usageHistory: [],
    createdBy: "Admin User",
  },
  {
    id: "gc-2",
    code: "TRIO-FLOWERS-2024-001",
    balance: 2500,
    initialValue: 3000,
    status: "active",
    issuedTo: "Ahmed Ali",
    email: "ahmed@email.com",
    phone: "+92 321 9876543",
    issuedDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 345 * 24 * 60 * 60 * 1000),
    design: "flowers",
    message: "For the special moments",
    usageHistory: [
      {
        id: "uh-1",
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        amount: 500,
        orderNumber: "#1028",
        remainingBalance: 2500,
      },
    ],
    createdBy: "Admin User",
  },
  {
    id: "gc-3",
    code: "TRIO-BOOKS-2024-001",
    balance: 0,
    initialValue: 2000,
    status: "used",
    issuedTo: "Fatima Malik",
    email: "fatima@email.com",
    issuedDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 305 * 24 * 60 * 60 * 1000),
    design: "books",
    message: "Happy reading!",
    usageHistory: [
      {
        id: "uh-2",
        date: new Date(Date.now() - 50 * 24 * 60 * 60 * 1000),
        amount: 1200,
        orderNumber: "#1015",
        remainingBalance: 800,
      },
      {
        id: "uh-3",
        date: new Date(Date.now() - 45 * 24 * 60 * 60 * 1000),
        amount: 800,
        orderNumber: "#1020",
        remainingBalance: 0,
      },
    ],
    createdBy: "Manager",
  },
  {
    id: "gc-4",
    code: "TRIO-CAFE-2024-002",
    balance: 7500,
    initialValue: 10000,
    status: "active",
    issuedTo: "Hassan Raza",
    email: "hassan@email.com",
    phone: "+92 333 5551234",
    issuedDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 350 * 24 * 60 * 60 * 1000),
    design: "cafe",
    usageHistory: [
      {
        id: "uh-4",
        date: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
        amount: 1500,
        orderNumber: "#1022",
        remainingBalance: 8500,
      },
      {
        id: "uh-5",
        date: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
        amount: 1000,
        orderNumber: "#1031",
        remainingBalance: 7500,
      },
    ],
    createdBy: "Admin User",
  },
  {
    id: "gc-5",
    code: "TRIO-FLOWERS-2024-002",
    balance: 4000,
    initialValue: 4000,
    status: "active",
    issuedTo: "Zainab Ahmed",
    email: "zainab@email.com",
    phone: "+92 345 7778888",
    issuedDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 362 * 24 * 60 * 60 * 1000),
    design: "flowers",
    message: "Congratulations on your wedding!",
    usageHistory: [],
    createdBy: "Admin User",
  },
  {
    id: "gc-6",
    code: "TRIO-BOOKS-2024-002",
    balance: 1500,
    initialValue: 3000,
    status: "active",
    issuedTo: "Usman Sheikh",
    email: "usman@email.com",
    issuedDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    expiryDate: new Date(Date.now() + 335 * 24 * 60 * 60 * 1000),
    design: "books",
    usageHistory: [
      {
        id: "uh-6",
        date: new Date(Date.now() - 25 * 24 * 60 * 60 * 1000),
        amount: 1500,
        orderNumber: "#1018",
        remainingBalance: 1500,
      },
    ],
    createdBy: "Manager",
  },
];

export const mockOrders: Order[] = [
  {
    id: "1",
    orderNumber: "#1034",
    customer: {
      name: "Ayesha Khan",
      email: "ayesha.khan@email.com",
    },
    date: new Date(Date.now() - 2 * 60 * 1000),
    section: "cafe",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 3,
    total: "Rs 1,250",
  },
  {
    id: "2",
    orderNumber: "#1033",
    customer: {
      name: "Ahmed Ali",
      email: "ahmed.ali@email.com",
    },
    date: new Date(Date.now() - 15 * 60 * 1000),
    section: "flowers",
    paymentStatus: "paid",
    fulfillmentStatus: "unfulfilled",
    items: 1,
    total: "Rs 3,500",
  },
  {
    id: "3",
    orderNumber: "#1032",
    customer: {
      name: "Fatima Malik",
      email: "fatima.malik@email.com",
    },
    date: new Date(Date.now() - 1 * 60 * 60 * 1000),
    section: "books",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 2,
    total: "Rs 1,850",
  },
  {
    id: "4",
    orderNumber: "#1031",
    customer: {
      name: "Hassan Raza",
      email: "hassan.raza@email.com",
    },
    date: new Date(Date.now() - 2 * 60 * 60 * 1000),
    section: "cafe",
    paymentStatus: "pending",
    fulfillmentStatus: "unfulfilled",
    items: 5,
    total: "Rs 890",
  },
  {
    id: "5",
    orderNumber: "#1030",
    customer: {
      name: "Zainab Ahmed",
      email: "zainab.a@email.com",
    },
    date: new Date(Date.now() - 3 * 60 * 60 * 1000),
    section: "flowers",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 2,
    total: "Rs 2,650",
  },
  {
    id: "6",
    orderNumber: "#1029",
    customer: {
      name: "Usman Sheikh",
      email: "usman.sheikh@email.com",
    },
    date: new Date(Date.now() - 5 * 60 * 60 * 1000),
    section: "books",
    paymentStatus: "paid",
    fulfillmentStatus: "partial",
    items: 4,
    total: "Rs 4,300",
  },
  {
    id: "7",
    orderNumber: "#1028",
    customer: {
      name: "Sara Hussain",
      email: "sara.hussain@email.com",
    },
    date: new Date(Date.now() - 6 * 60 * 60 * 1000),
    section: "cafe",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 2,
    total: "Rs 780",
  },
  {
    id: "8",
    orderNumber: "#1027",
    customer: {
      name: "Bilal Iqbal",
      email: "bilal.iqbal@email.com",
    },
    date: new Date(Date.now() - 8 * 60 * 60 * 1000),
    section: "flowers",
    paymentStatus: "refunded",
    fulfillmentStatus: "unfulfilled",
    items: 1,
    total: "Rs 2,100",
  },
  {
    id: "9",
    orderNumber: "#1026",
    customer: {
      name: "Mariam Siddiqui",
      email: "mariam.siddiqui@email.com",
    },
    date: new Date(Date.now() - 10 * 60 * 60 * 1000),
    section: "books",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 3,
    total: "Rs 2,450",
  },
  {
    id: "10",
    orderNumber: "#1025",
    customer: {
      name: "Ali Javed",
      email: "ali.javed@email.com",
    },
    date: new Date(Date.now() - 12 * 60 * 60 * 1000),
    section: "cafe",
    paymentStatus: "paid",
    fulfillmentStatus: "fulfilled",
    items: 6,
    total: "Rs 1,480",
  },
];
