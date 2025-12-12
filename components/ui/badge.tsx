import * as React from "react";
import { cn } from "@/lib/utils";

export interface BadgeProps extends React.HTMLAttributes<HTMLDivElement> {
  variant?: "default" | "success" | "warning" | "danger" | "info";
}

const Badge = React.forwardRef<HTMLDivElement, BadgeProps>(
  ({ className, variant = "default", ...props }, ref) => {
    return (
      <div
        ref={ref}
        className={cn(
          "inline-flex items-center rounded-full border px-2.5 py-0.5 text-xs font-semibold transition-colors focus:outline-none focus:ring-2 focus:ring-offset-2",
          {
            "border-gray-200 bg-gray-50 text-gray-700": variant === "default",
            "border-green-200 bg-green-50 text-green-700": variant === "success",
            "border-yellow-200 bg-yellow-50 text-yellow-700": variant === "warning",
            "border-red-200 bg-red-50 text-red-700": variant === "danger",
            "border-blue-200 bg-blue-50 text-blue-700": variant === "info",
          },
          className
        )}
        {...props}
      />
    );
  }
);

Badge.displayName = "Badge";

export { Badge };
