/**
 * Permission Guard Component
 * Conditionally renders children based on user permissions
 */

"use client";

import { ReactNode } from "react";
import { Permission } from "@/lib/rbac/types";
import { usePermissions } from "@/lib/rbac/hooks";

interface PermissionGuardProps {
  /**
   * Single permission or array of permissions required
   * If array, user must have ALL permissions (AND logic)
   */
  permission: Permission | Permission[];

  /**
   * Optional fallback content to render when user doesn't have permission
   * If not provided, renders nothing
   */
  fallback?: ReactNode;

  /**
   * Children to render when user has permission
   */
  children: ReactNode;

  /**
   * Optional mode for permission checking
   * 'all' - requires all permissions (default)
   * 'any' - requires any of the permissions
   */
  mode?: "all" | "any";
}

export function PermissionGuard({
  permission,
  fallback = null,
  children,
  mode = "all",
}: PermissionGuardProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } =
    usePermissions();

  // Handle single permission
  if (!Array.isArray(permission)) {
    return hasPermission(permission) ? <>{children}</> : <>{fallback}</>;
  }

  // Handle array of permissions
  const hasAccess =
    mode === "any"
      ? hasAnyPermission(permission)
      : hasAllPermissions(permission);

  return hasAccess ? <>{children}</> : <>{fallback}</>;
}

/**
 * Higher-order component for permission-based rendering
 * Use this to wrap entire components that should only be accessible with certain permissions
 *
 * @example
 * const ProtectedAdminPanel = withPermission(AdminPanel, Permission.VIEW_ADMIN_PANEL);
 */
export function withPermission<P extends object>(
  Component: React.ComponentType<P>,
  permission: Permission | Permission[],
  fallback?: ReactNode
) {
  return function ProtectedComponent(props: P) {
    return (
      <PermissionGuard permission={permission} fallback={fallback}>
        <Component {...props} />
      </PermissionGuard>
    );
  };
}
