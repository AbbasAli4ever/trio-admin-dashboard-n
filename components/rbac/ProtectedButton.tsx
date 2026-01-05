/**
 * Protected Button Component
 * Button that respects user permissions
 */

"use client";

import { ButtonProps, Button } from "@/components/ui/button";
import { Permission } from "@/lib/rbac/types";
import { usePermissions } from "@/lib/rbac/hooks";

interface ProtectedButtonProps extends ButtonProps {
  /**
   * Single permission or array of permissions required to enable the button
   */
  permission: Permission | Permission[];

  /**
   * Behavior when user doesn't have permission
   * 'hide' - Don't render the button at all (default)
   * 'disable' - Render button but disable it
   */
  behavior?: "hide" | "disable";

  /**
   * Optional tooltip or title to show when button is disabled due to permissions
   */
  disabledTitle?: string;

  /**
   * Optional mode for permission checking
   * 'all' - requires all permissions (default)
   * 'any' - requires any of the permissions
   */
  mode?: "all" | "any";
}

export function ProtectedButton({
  permission,
  behavior = "hide",
  disabledTitle,
  mode = "all",
  disabled,
  title,
  ...props
}: ProtectedButtonProps) {
  const { hasPermission, hasAnyPermission, hasAllPermissions } =
    usePermissions();

  // Check if user has required permissions
  let hasAccess = false;

  if (!Array.isArray(permission)) {
    hasAccess = hasPermission(permission);
  } else {
    hasAccess =
      mode === "any"
        ? hasAnyPermission(permission)
        : hasAllPermissions(permission);
  }

  // Hide button if no permission and behavior is 'hide'
  if (!hasAccess && behavior === "hide") {
    return null;
  }

  // Disable button if no permission and behavior is 'disable'
  const isDisabled = !hasAccess || disabled;
  const buttonTitle = !hasAccess ? disabledTitle : title;

  return (
    <Button {...props} disabled={isDisabled} title={buttonTitle} />
  );
}
