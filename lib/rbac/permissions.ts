/**
 * RBAC Permission System
 * Defines role-permission mappings and permission checking functions
 */

import { UserRole, Permission } from "./types";

/**
 * Complete permission mapping for each role
 * This is the single source of truth for role-based access control
 */
export const ROLE_PERMISSIONS: Record<UserRole, Permission[]> = {
  /**
   * ADMIN - Full access to all features
   */
  [UserRole.ADMIN]: [
    // Page Access
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ORDERS,
    Permission.VIEW_PRODUCTS,
    Permission.VIEW_CUSTOMERS,
    Permission.VIEW_SETTINGS,
    Permission.VIEW_ANALYTICS,

    // Orders - Full CRUD
    Permission.CREATE_ORDER,
    Permission.UPDATE_ORDER,
    Permission.DELETE_ORDER,
    Permission.UPDATE_ORDER_STATUS,
    Permission.UPDATE_PAYMENT_STATUS,

    // Products - Full CRUD
    Permission.CREATE_PRODUCT,
    Permission.UPDATE_PRODUCT,
    Permission.DELETE_PRODUCT,
    Permission.VIEW_PRODUCT,

    // Customers - Full CRUD
    Permission.CREATE_CUSTOMER,
    Permission.UPDATE_CUSTOMER,
    Permission.DELETE_CUSTOMER,
    Permission.VIEW_CUSTOMER,

    // Settings - Full Access
    Permission.VIEW_STORE_SETTINGS,
    Permission.UPDATE_STORE_SETTINGS,
    Permission.VIEW_PROFILE_SETTINGS,
    Permission.UPDATE_PROFILE_SETTINGS,
    Permission.VIEW_NOTIFICATIONS_SETTINGS,
    Permission.UPDATE_NOTIFICATIONS_SETTINGS,
    Permission.VIEW_SECURITY_SETTINGS,
    Permission.UPDATE_SECURITY_SETTINGS,
    Permission.VIEW_APPEARANCE_SETTINGS,
    Permission.UPDATE_APPEARANCE_SETTINGS,
    Permission.VIEW_LOCALIZATION_SETTINGS,
    Permission.UPDATE_LOCALIZATION_SETTINGS,
  ],

  /**
   * MANAGER - Can manage products, orders, and settings
   * Cannot access customers, cannot delete/create orders
   */
  [UserRole.MANAGER]: [
    // Page Access
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ORDERS,
    Permission.VIEW_PRODUCTS,
    Permission.VIEW_SETTINGS,
    Permission.VIEW_ANALYTICS,

    // Orders - View, Edit, Update Status (NO create, NO delete)
    Permission.UPDATE_ORDER,
    Permission.UPDATE_ORDER_STATUS,
    Permission.UPDATE_PAYMENT_STATUS,

    // Products - Full CRUD
    Permission.CREATE_PRODUCT,
    Permission.UPDATE_PRODUCT,
    Permission.DELETE_PRODUCT,
    Permission.VIEW_PRODUCT,

    // Settings - Full Access to all settings
    Permission.VIEW_STORE_SETTINGS,
    Permission.UPDATE_STORE_SETTINGS,
    Permission.VIEW_PROFILE_SETTINGS,
    Permission.UPDATE_PROFILE_SETTINGS,
    Permission.VIEW_NOTIFICATIONS_SETTINGS,
    Permission.UPDATE_NOTIFICATIONS_SETTINGS,
    Permission.VIEW_SECURITY_SETTINGS,
    Permission.UPDATE_SECURITY_SETTINGS,
    Permission.VIEW_APPEARANCE_SETTINGS,
    Permission.UPDATE_APPEARANCE_SETTINGS,
    Permission.VIEW_LOCALIZATION_SETTINGS,
    Permission.UPDATE_LOCALIZATION_SETTINGS,

    // NO: Customers page, Create/Delete orders
  ],

  /**
   * STAFF - Can view products and update order statuses
   * Very limited access
   */
  [UserRole.STAFF]: [
    // Page Access
    Permission.VIEW_DASHBOARD,
    Permission.VIEW_ORDERS,
    Permission.VIEW_PRODUCTS,
    Permission.VIEW_SETTINGS,

    // Orders - View and Edit (can update both statuses)
    Permission.UPDATE_ORDER,
    Permission.UPDATE_ORDER_STATUS,
    Permission.UPDATE_PAYMENT_STATUS,

    // Products - View only (NO create/edit/delete)
    Permission.VIEW_PRODUCT,

    // Settings - Only profile (NO store settings)
    Permission.VIEW_PROFILE_SETTINGS,
    Permission.UPDATE_PROFILE_SETTINGS,

    // NO: Customers, Create/Edit/Delete products, Store settings, Analytics
  ],
};

/**
 * Route to permission mapping
 * Maps Next.js routes to required permissions for access
 */
const ROUTE_PERMISSIONS: Record<string, Permission> = {
  "/": Permission.VIEW_DASHBOARD,
  "/orders": Permission.VIEW_ORDERS,
  "/orders/new": Permission.CREATE_ORDER,
  "/products": Permission.VIEW_PRODUCTS,
  "/products/new": Permission.CREATE_PRODUCT,
  "/customers": Permission.VIEW_CUSTOMERS,
  "/customers/new": Permission.CREATE_CUSTOMER,
  "/settings": Permission.VIEW_SETTINGS,
  "/analytics": Permission.VIEW_ANALYTICS,
};

/**
 * Check if a role has a specific permission
 */
export function hasPermission(
  role: UserRole,
  permission: Permission
): boolean {
  const permissions = ROLE_PERMISSIONS[role];
  return permissions.includes(permission);
}

/**
 * Check if a role has any of the specified permissions
 */
export function hasAnyPermission(
  role: UserRole,
  permissions: Permission[]
): boolean {
  return permissions.some((permission) => hasPermission(role, permission));
}

/**
 * Check if a role has all of the specified permissions
 */
export function hasAllPermissions(
  role: UserRole,
  permissions: Permission[]
): boolean {
  return permissions.every((permission) => hasPermission(role, permission));
}

/**
 * Check if a role can access a specific route
 * Handles dynamic routes like /orders/[id] by checking the base path
 */
export function canAccessRoute(role: UserRole, pathname: string): boolean {
  // Handle root path
  if (pathname === "/") {
    return hasPermission(role, Permission.VIEW_DASHBOARD);
  }

  // Handle dynamic routes (e.g., /orders/123 -> /orders)
  let routeToCheck = pathname;

  // Check exact match first
  if (ROUTE_PERMISSIONS[routeToCheck]) {
    return hasPermission(role, ROUTE_PERMISSIONS[routeToCheck]);
  }

  // Check base path for dynamic routes
  const pathSegments = pathname.split("/").filter(Boolean);
  if (pathSegments.length > 1) {
    // Try /orders/[id] pattern -> /orders
    const basePath = `/${pathSegments[0]}`;
    if (ROUTE_PERMISSIONS[basePath]) {
      return hasPermission(role, ROUTE_PERMISSIONS[basePath]);
    }
  }

  // If no specific permission found, allow access
  // Individual page components will handle granular permissions
  return true;
}

/**
 * Get all routes accessible by a role
 */
export function getAccessibleRoutes(role: UserRole): string[] {
  return Object.keys(ROUTE_PERMISSIONS).filter((route) =>
    canAccessRoute(role, route)
  );
}

/**
 * Get default redirect path for a role
 * Returns the first accessible route
 */
export function getDefaultRedirect(role: UserRole): string {
  // Always try dashboard first
  if (hasPermission(role, Permission.VIEW_DASHBOARD)) {
    return "/";
  }

  // Fallback to first accessible route
  const accessibleRoutes = getAccessibleRoutes(role);
  return accessibleRoutes[0] || "/";
}

/**
 * Check if user can perform CRUD action on a resource
 * Helper function for quick permission checks
 */
export function canPerformAction(
  role: UserRole,
  resource: "order" | "product" | "customer",
  action: "create" | "read" | "update" | "delete"
): boolean {
  const permissionMap: Record<
    string,
    Record<string, Permission>
  > = {
    order: {
      create: Permission.CREATE_ORDER,
      read: Permission.VIEW_ORDERS,
      update: Permission.UPDATE_ORDER,
      delete: Permission.DELETE_ORDER,
    },
    product: {
      create: Permission.CREATE_PRODUCT,
      read: Permission.VIEW_PRODUCT,
      update: Permission.UPDATE_PRODUCT,
      delete: Permission.DELETE_PRODUCT,
    },
    customer: {
      create: Permission.CREATE_CUSTOMER,
      read: Permission.VIEW_CUSTOMER,
      update: Permission.UPDATE_CUSTOMER,
      delete: Permission.DELETE_CUSTOMER,
    },
  };

  const permission = permissionMap[resource]?.[action];
  if (!permission) return false;

  return hasPermission(role, permission);
}
