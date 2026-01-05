/**
 * RBAC Type Definitions
 * Defines user roles and permission enums for the TRIO Admin Dashboard
 */

/**
 * User roles in the system
 */
export enum UserRole {
  ADMIN = "ADMIN",
  MANAGER = "MANAGER",
  STAFF = "STAFF",
}

/**
 * Granular permissions for resources and actions
 */
export enum Permission {
  // Page Access Permissions
  VIEW_DASHBOARD = "view:dashboard",
  VIEW_ORDERS = "view:orders",
  VIEW_PRODUCTS = "view:products",
  VIEW_CUSTOMERS = "view:customers",
  VIEW_SETTINGS = "view:settings",
  VIEW_ANALYTICS = "view:analytics",

  // Order Permissions
  CREATE_ORDER = "create:order",
  UPDATE_ORDER = "update:order",
  DELETE_ORDER = "delete:order",
  UPDATE_ORDER_STATUS = "update:order_status",
  UPDATE_PAYMENT_STATUS = "update:payment_status",

  // Product Permissions
  CREATE_PRODUCT = "create:product",
  UPDATE_PRODUCT = "update:product",
  DELETE_PRODUCT = "delete:product",
  VIEW_PRODUCT = "view:product",

  // Customer Permissions
  CREATE_CUSTOMER = "create:customer",
  UPDATE_CUSTOMER = "update:customer",
  DELETE_CUSTOMER = "delete:customer",
  VIEW_CUSTOMER = "view:customer",

  // Settings Permissions
  VIEW_STORE_SETTINGS = "view:store_settings",
  UPDATE_STORE_SETTINGS = "update:store_settings",
  VIEW_PROFILE_SETTINGS = "view:profile_settings",
  UPDATE_PROFILE_SETTINGS = "update:profile_settings",
  VIEW_NOTIFICATIONS_SETTINGS = "view:notifications_settings",
  UPDATE_NOTIFICATIONS_SETTINGS = "update:notifications_settings",
  VIEW_SECURITY_SETTINGS = "view:security_settings",
  UPDATE_SECURITY_SETTINGS = "update:security_settings",
  VIEW_APPEARANCE_SETTINGS = "view:appearance_settings",
  UPDATE_APPEARANCE_SETTINGS = "update:appearance_settings",
  VIEW_LOCALIZATION_SETTINGS = "view:localization_settings",
  UPDATE_LOCALIZATION_SETTINGS = "update:localization_settings",
}

/**
 * Helper type for permission checking
 */
export type PermissionCheck = Permission | Permission[];
