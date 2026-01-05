/**
 * RBAC Permission Hooks
 * React hooks for permission checking in components
 */

"use client";

import { useCallback, useMemo } from "react";
import { useAuth } from "@/context/auth-context";
import { UserRole, Permission, PermissionCheck } from "./types";
import {
  hasPermission as checkPermission,
  hasAnyPermission as checkAnyPermission,
  hasAllPermissions as checkAllPermissions,
  canAccessRoute as checkCanAccessRoute,
  canPerformAction as checkCanPerformAction,
} from "./permissions";

/**
 * Main permissions hook
 * Provides all permission checking functions with current user's role
 */
export function usePermissions() {
  const { user } = useAuth();
  const role = (user?.role as UserRole) || UserRole.STAFF; // Default to STAFF if no role

  const hasPermission = useCallback(
    (permission: Permission): boolean => {
      return checkPermission(role, permission);
    },
    [role]
  );

  const hasAnyPermission = useCallback(
    (permissions: Permission[]): boolean => {
      return checkAnyPermission(role, permissions);
    },
    [role]
  );

  const hasAllPermissions = useCallback(
    (permissions: Permission[]): boolean => {
      return checkAllPermissions(role, permissions);
    },
    [role]
  );

  const canAccessRoute = useCallback(
    (pathname: string): boolean => {
      return checkCanAccessRoute(role, pathname);
    },
    [role]
  );

  const canPerformAction = useCallback(
    (
      resource: "order" | "product" | "customer",
      action: "create" | "read" | "update" | "delete"
    ): boolean => {
      return checkCanPerformAction(role, resource, action);
    },
    [role]
  );

  return useMemo(
    () => ({
      role,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      canAccessRoute,
      canPerformAction,
    }),
    [
      role,
      hasPermission,
      hasAnyPermission,
      hasAllPermissions,
      canAccessRoute,
      canPerformAction,
    ]
  );
}

/**
 * Simple hook to check a single permission
 * Returns boolean indicating if current user has the permission
 *
 * @example
 * const canCreateProduct = useHasPermission(Permission.CREATE_PRODUCT);
 */
export function useHasPermission(permission: Permission): boolean {
  const { hasPermission } = usePermissions();
  return hasPermission(permission);
}

/**
 * Hook to check if user has any of the specified permissions
 *
 * @example
 * const canManageProducts = useHasAnyPermission([
 *   Permission.CREATE_PRODUCT,
 *   Permission.UPDATE_PRODUCT,
 *   Permission.DELETE_PRODUCT
 * ]);
 */
export function useHasAnyPermission(permissions: Permission[]): boolean {
  const { hasAnyPermission } = usePermissions();
  return hasAnyPermission(permissions);
}

/**
 * Hook to check if user has all of the specified permissions
 *
 * @example
 * const canFullyManageOrders = useHasAllPermissions([
 *   Permission.CREATE_ORDER,
 *   Permission.UPDATE_ORDER,
 *   Permission.DELETE_ORDER
 * ]);
 */
export function useHasAllPermissions(permissions: Permission[]): boolean {
  const { hasAllPermissions } = usePermissions();
  return hasAllPermissions(permissions);
}

/**
 * Hook to check if user can access a specific route
 *
 * @example
 * const canAccessCustomers = useCanAccessRoute('/customers');
 */
export function useCanAccessRoute(pathname: string): boolean {
  const { canAccessRoute } = usePermissions();
  return canAccessRoute(pathname);
}

/**
 * Hook to get the current user's role
 *
 * @example
 * const role = useUserRole();
 * if (role === UserRole.ADMIN) { ... }
 */
export function useUserRole(): UserRole {
  const { role } = usePermissions();
  return role;
}

/**
 * Hook to check if user can perform a CRUD action on a resource
 *
 * @example
 * const canDeleteProduct = useCanPerformAction('product', 'delete');
 */
export function useCanPerformAction(
  resource: "order" | "product" | "customer",
  action: "create" | "read" | "update" | "delete"
): boolean {
  const { canPerformAction } = usePermissions();
  return canPerformAction(resource, action);
}
