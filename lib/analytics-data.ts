export interface RevenueData {
  date: string;
  revenue: number;
  orders: number;
}

export interface SectionPerformance {
  name: string;
  revenue: number;
  orders: number;
  customers: number;
  avgOrderValue: number;
}

export interface TopProduct {
  name: string;
  section: string;
  revenue: number;
  quantity: number;
  growthRate: number;
}

export interface CustomerMetrics {
  date: string;
  newCustomers: number;
  returningCustomers: number;
  totalOrders: number;
}

export interface HourlyTraffic {
  hour: string;
  orders: number;
  revenue: number;
}

// Revenue trend data (last 30 days)
export const revenueData: RevenueData[] = [
  { date: "Nov 18", revenue: 15000, orders: 12 },
  { date: "Nov 19", revenue: 18000, orders: 15 },
  { date: "Nov 20", revenue: 22000, orders: 18 },
  { date: "Nov 21", revenue: 19000, orders: 16 },
  { date: "Nov 22", revenue: 25000, orders: 20 },
  { date: "Nov 23", revenue: 28000, orders: 22 },
  { date: "Nov 24", revenue: 21000, orders: 17 },
  { date: "Nov 25", revenue: 24000, orders: 19 },
  { date: "Nov 26", revenue: 27000, orders: 21 },
  { date: "Nov 27", revenue: 23000, orders: 18 },
  { date: "Nov 28", revenue: 26000, orders: 20 },
  { date: "Nov 29", revenue: 30000, orders: 24 },
  { date: "Nov 30", revenue: 28000, orders: 22 },
  { date: "Dec 1", revenue: 32000, orders: 25 },
  { date: "Dec 2", revenue: 29000, orders: 23 },
  { date: "Dec 3", revenue: 31000, orders: 24 },
  { date: "Dec 4", revenue: 27000, orders: 21 },
  { date: "Dec 5", revenue: 33000, orders: 26 },
  { date: "Dec 6", revenue: 35000, orders: 28 },
  { date: "Dec 7", revenue: 30000, orders: 24 },
  { date: "Dec 8", revenue: 34000, orders: 27 },
  { date: "Dec 9", revenue: 36000, orders: 29 },
  { date: "Dec 10", revenue: 32000, orders: 25 },
  { date: "Dec 11", revenue: 38000, orders: 30 },
  { date: "Dec 12", revenue: 35000, orders: 28 },
  { date: "Dec 13", revenue: 37000, orders: 29 },
  { date: "Dec 14", revenue: 40000, orders: 32 },
  { date: "Dec 15", revenue: 38000, orders: 30 },
  { date: "Dec 16", revenue: 42000, orders: 33 },
  { date: "Dec 17", revenue: 39000, orders: 31 },
];

// Section performance comparison
export const sectionPerformance: SectionPerformance[] = [
  {
    name: "Cafe",
    revenue: 245000,
    orders: 450,
    customers: 320,
    avgOrderValue: 544,
  },
  {
    name: "Flowers",
    revenue: 182000,
    orders: 320,
    customers: 280,
    avgOrderValue: 569,
  },
  {
    name: "Books",
    revenue: 98000,
    orders: 210,
    customers: 180,
    avgOrderValue: 467,
  },
];

// Top performing products
export const topProducts: TopProduct[] = [
  {
    name: "Wedding Bouquet",
    section: "Flowers",
    revenue: 115000,
    quantity: 230,
    growthRate: 25.5,
  },
  {
    name: "Cappuccino",
    section: "Cafe",
    revenue: 78000,
    quantity: 1560,
    growthRate: 18.2,
  },
  {
    name: "The Great Gatsby",
    section: "Books",
    revenue: 67500,
    quantity: 450,
    growthRate: 12.8,
  },
  {
    name: "Tulip Arrangement",
    section: "Flowers",
    revenue: 51000,
    quantity: 340,
    growthRate: 15.3,
  },
  {
    name: "Croissant",
    section: "Cafe",
    revenue: 35600,
    quantity: 890,
    growthRate: 22.1,
  },
];

// Customer acquisition trend
export const customerMetrics: CustomerMetrics[] = [
  { date: "Week 1", newCustomers: 45, returningCustomers: 120, totalOrders: 165 },
  { date: "Week 2", newCustomers: 52, returningCustomers: 135, totalOrders: 187 },
  { date: "Week 3", newCustomers: 48, returningCustomers: 145, totalOrders: 193 },
  { date: "Week 4", newCustomers: 61, returningCustomers: 158, totalOrders: 219 },
];

// Hourly traffic pattern
export const hourlyTraffic: HourlyTraffic[] = [
  { hour: "12 AM", orders: 2, revenue: 3000 },
  { hour: "1 AM", orders: 1, revenue: 1500 },
  { hour: "2 AM", orders: 0, revenue: 0 },
  { hour: "3 AM", orders: 0, revenue: 0 },
  { hour: "4 AM", orders: 1, revenue: 2000 },
  { hour: "5 AM", orders: 3, revenue: 4500 },
  { hour: "6 AM", orders: 5, revenue: 7000 },
  { hour: "7 AM", orders: 8, revenue: 12000 },
  { hour: "8 AM", orders: 12, revenue: 18000 },
  { hour: "9 AM", orders: 15, revenue: 22000 },
  { hour: "10 AM", orders: 18, revenue: 27000 },
  { hour: "11 AM", orders: 22, revenue: 33000 },
  { hour: "12 PM", orders: 25, revenue: 38000 },
  { hour: "1 PM", orders: 28, revenue: 42000 },
  { hour: "2 PM", orders: 24, revenue: 36000 },
  { hour: "3 PM", orders: 20, revenue: 30000 },
  { hour: "4 PM", orders: 22, revenue: 33000 },
  { hour: "5 PM", orders: 26, revenue: 39000 },
  { hour: "6 PM", orders: 30, revenue: 45000 },
  { hour: "7 PM", orders: 28, revenue: 42000 },
  { hour: "8 PM", orders: 24, revenue: 36000 },
  { hour: "9 PM", orders: 18, revenue: 27000 },
  { hour: "10 PM", orders: 12, revenue: 18000 },
  { hour: "11 PM", orders: 6, revenue: 9000 },
];
