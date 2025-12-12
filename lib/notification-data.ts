export interface Notification {
  id: string;
  type: "order" | "inventory" | "customer" | "system";
  title: string;
  message: string;
  time: Date;
  read: boolean;
  actionUrl?: string;
}

export const mockNotifications: Notification[] = [
  {
    id: "notif-1",
    type: "order",
    title: "New Order #1045",
    message: "Sarah Khan placed an order for Rs 4,500",
    time: new Date(Date.now() - 5 * 60 * 1000), // 5 minutes ago
    read: false,
    actionUrl: "/orders/1045",
  },
  {
    id: "notif-2",
    type: "inventory",
    title: "Low Stock Alert",
    message: "Cappuccino Beans running low - 12 units left",
    time: new Date(Date.now() - 30 * 60 * 1000), // 30 minutes ago
    read: false,
    actionUrl: "/inventory",
  },
  {
    id: "notif-3",
    type: "customer",
    title: "New Customer",
    message: "Ahmed Ali registered as a new customer",
    time: new Date(Date.now() - 2 * 60 * 60 * 1000), // 2 hours ago
    read: false,
    actionUrl: "/customers",
  },
  {
    id: "notif-4",
    type: "order",
    title: "Order Completed",
    message: "Order #1042 has been marked as completed",
    time: new Date(Date.now() - 3 * 60 * 60 * 1000), // 3 hours ago
    read: true,
    actionUrl: "/orders/1042",
  },
  {
    id: "notif-5",
    type: "system",
    title: "Weekly Report Ready",
    message: "Your weekly performance report is now available",
    time: new Date(Date.now() - 5 * 60 * 60 * 1000), // 5 hours ago
    read: true,
    actionUrl: "/analytics",
  },
  {
    id: "notif-6",
    type: "inventory",
    title: "Stock Replenished",
    message: "Purchase Order #PO-1005 received - 50 items added",
    time: new Date(Date.now() - 24 * 60 * 60 * 1000), // 1 day ago
    read: true,
    actionUrl: "/purchase-orders",
  },
];
