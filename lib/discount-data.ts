export interface Discount {
  id: string;
  code: string;
  type: "percentage" | "fixed" | "free_shipping" | "bogo";
  value: string;
  status: "active" | "scheduled" | "expired";
  usageCount: number;
  usageLimit?: number;
  minimumPurchase?: string;
  startDate: Date;
  endDate?: Date;
  appliesTo: "all" | "specific_products" | "specific_collections";
  customerEligibility: "everyone" | "specific_customers" | "customer_groups";
}

export const mockDiscounts: Discount[] = [
  {
    id: "disc-1",
    code: "WELCOME10",
    type: "percentage",
    value: "10%",
    status: "active",
    usageCount: 45,
    usageLimit: 100,
    minimumPurchase: "Rs 1,000",
    startDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 60 * 24 * 60 * 60 * 1000),
    appliesTo: "all",
    customerEligibility: "everyone",
  },
  {
    id: "disc-2",
    code: "SUMMER50",
    type: "fixed",
    value: "Rs 500",
    status: "active",
    usageCount: 23,
    usageLimit: 50,
    minimumPurchase: "Rs 5,000",
    startDate: new Date(Date.now() - 15 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 45 * 24 * 60 * 60 * 1000),
    appliesTo: "specific_products",
    customerEligibility: "everyone",
  },
  {
    id: "disc-3",
    code: "FREESHIP",
    type: "free_shipping",
    value: "Free Shipping",
    status: "active",
    usageCount: 67,
    minimumPurchase: "Rs 3,000",
    startDate: new Date(Date.now() - 60 * 24 * 60 * 60 * 1000),
    appliesTo: "all",
    customerEligibility: "everyone",
  },
  {
    id: "disc-4",
    code: "VIP20",
    type: "percentage",
    value: "20%",
    status: "active",
    usageCount: 12,
    usageLimit: 30,
    startDate: new Date(Date.now() - 10 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 80 * 24 * 60 * 60 * 1000),
    appliesTo: "all",
    customerEligibility: "specific_customers",
  },
  {
    id: "disc-5",
    code: "BOGO2024",
    type: "bogo",
    value: "Buy 1 Get 1",
    status: "scheduled",
    usageCount: 0,
    usageLimit: 100,
    startDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 37 * 24 * 60 * 60 * 1000),
    appliesTo: "specific_products",
    customerEligibility: "everyone",
  },
  {
    id: "disc-6",
    code: "NEWYEAR15",
    type: "percentage",
    value: "15%",
    status: "expired",
    usageCount: 89,
    usageLimit: 100,
    minimumPurchase: "Rs 2,000",
    startDate: new Date(Date.now() - 120 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() - 30 * 24 * 60 * 60 * 1000),
    appliesTo: "all",
    customerEligibility: "everyone",
  },
  {
    id: "disc-7",
    code: "CAFE25",
    type: "percentage",
    value: "25%",
    status: "active",
    usageCount: 34,
    usageLimit: 50,
    minimumPurchase: "Rs 1,500",
    startDate: new Date(Date.now() - 20 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 40 * 24 * 60 * 60 * 1000),
    appliesTo: "specific_collections",
    customerEligibility: "everyone",
  },
  {
    id: "disc-8",
    code: "FLAT1000",
    type: "fixed",
    value: "Rs 1,000",
    status: "active",
    usageCount: 8,
    usageLimit: 20,
    minimumPurchase: "Rs 10,000",
    startDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
    endDate: new Date(Date.now() + 55 * 24 * 60 * 60 * 1000),
    appliesTo: "all",
    customerEligibility: "customer_groups",
  },
];
