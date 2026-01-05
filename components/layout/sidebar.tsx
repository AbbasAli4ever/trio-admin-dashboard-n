"use client";

import Link from "next/link";
import { usePathname, useSearchParams } from "next/navigation";
import { cn } from "@/lib/utils";
import {
  Home,
  ShoppingCart,
  Package,
  Archive,
  Gift,
  Users,
  Tag,
  BarChart3,
  Settings,
  ChevronDown,
  ChevronRight,
  TrendingUp,
  type LucideIcon,
} from "lucide-react";
import { useState, useEffect, useMemo } from "react";
import { usePermissions } from "@/lib/rbac/hooks";
import { Permission } from "@/lib/rbac/types";

interface NavItem {
  title: string;
  href: string;
  icon: LucideIcon;
  children?: NavItem[];
}

const navigationItems: NavItem[] = [
  { title: "Home", href: "/", icon: Home },
  // { title: "Home 2", href: "/home2", icon: TrendingUp },
  { title: "Orders", href: "/orders", icon: ShoppingCart },
  {
    title: "Products",
    href: "/products",
    icon: Package,
    children: [
      { title: "Cafe", href: "/products?section=cafe", icon: Package },
      { title: "Flowers", href: "/products?section=flowers", icon: Package },
      { title: "Books", href: "/products?section=books", icon: Package },
    ],
  },
  { title: "Customers", href: "/customers", icon: Users },
  // { title: "Discounts", href: "/discounts", icon: Tag },
  // { title: "Analytics", href: "/analytics", icon: BarChart3 },
];

export function Sidebar() {
  const pathname = usePathname();
  const searchParams = useSearchParams();
  const [expandedItems, setExpandedItems] = useState<string[]>(["Products"]);
  const { hasPermission } = usePermissions();

  // Filter navigation items based on user permissions
  const filteredNavigationItems = useMemo(() => {
    return navigationItems.filter((item) => {
      // Map routes to required permissions
      if (item.href === "/customers") {
        return hasPermission(Permission.VIEW_CUSTOMERS);
      }
      if (item.href === "/analytics") {
        return hasPermission(Permission.VIEW_ANALYTICS);
      }
      // All other routes are accessible to authenticated users
      return true;
    });
  }, [hasPermission]);

  // Check if current path is within Products section (parent or any child)
  const isInProductsSection = (pathname: string) => {
    const productsItem = filteredNavigationItems.find((item) => item.title === "Products");
    if (!productsItem) return false;

    // Check if on Products page itself
    if (pathname === productsItem.href || pathname.startsWith(productsItem.href + "/")) {
      return true;
    }

    // Check if on any child page
    if (productsItem.children) {
      return productsItem.children.some(
        (child) => pathname === child.href || pathname.startsWith(child.href + "/")
      );
    }

    return false;
  };

  // Auto-close dropdown when navigating away from Products section
  useEffect(() => {
    if (!isInProductsSection(pathname)) {
      setExpandedItems([]);
    } else {
      setExpandedItems((prev) =>
        prev.includes("Products") ? prev : ["Products"]
      );
    }
  }, [pathname]);

  const toggleExpand = (title: string) => {
    setExpandedItems((prev) =>
      prev.includes(title) ? prev.filter((item) => item !== title) : [...prev, title]
    );
  };

  const closeAllDropdowns = () => {
    setExpandedItems([]);
  };

  const isActive = (href: string) => {
    // Check if href contains query parameters
    if (href.includes('?')) {
      const [path, query] = href.split('?');
      if (pathname !== path && !pathname.startsWith(path + "/")) return false;
      
      // Parse query parameters
      const params = new URLSearchParams(query);
      const currentParams = searchParams;
      
      // Check if all query params match
      for (const [key, value] of params.entries()) {
        if (currentParams.get(key) !== value) return false;
      }
      return true;
    }
    
    return pathname === href || pathname.startsWith(href + "/");
  };

  const hasActiveChild = (item: NavItem) => {
    if (!item.children) return false;
    return item.children.some((child) => isActive(child.href));
  };

  return (
    <aside className="w-60 h-full bg-[#f7f7f7] border-r border-[#e1e1e1] flex flex-col rounded-tr-lg overflow-hidden">
      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 sidebar-scroll">
        <div className="px-3 space-y-0.5">
          {filteredNavigationItems.map((item) => (
            <div key={item.title}>
              {item.children ? (
                <>
                  <Link
                    href={item.href}
                    onClick={(e) => {
                      // Only toggle dropdown if we're already in the Products section
                      // This prevents closing dropdown when clicking Products while on Products page
                      const inProductsSection = item.title === "Products" && isInProductsSection(pathname);

                      if (inProductsSection && isActive(item.href)) {
                        // If already on Products page, only toggle dropdown, don't navigate
                        e.preventDefault();
                        toggleExpand(item.title);
                      } else {
                        // Allow navigation and toggle dropdown
                        toggleExpand(item.title);
                      }
                    }}
                    className={cn(
                      "w-full flex items-center justify-between px-2 py-1.5 text-sm rounded-md hover:bg-[#ebebeb] transition-colors text-[#303030]",
                      (isActive(item.href) || hasActiveChild(item)) && "bg-[#ebebeb] font-medium"
                    )}
                  >
                    <div className="flex items-center gap-2.5">
                      <item.icon className="w-5 h-5" strokeWidth={1.5} />
                      <span>{item.title}</span>
                    </div>
                    {expandedItems.includes(item.title) ? (
                      <ChevronDown className="w-4 h-4 transition-transform duration-200" strokeWidth={1.5} />
                    ) : (
                      <ChevronRight className="w-4 h-4 transition-transform duration-200" strokeWidth={1.5} />
                    )}
                  </Link>
                  <div
                    className={cn(
                      "relative overflow-hidden transition-all duration-300 ease-in-out",
                      expandedItems.includes(item.title) ? "max-h-[500px] mt-0.5 opacity-100" : "max-h-0 opacity-0"
                    )}
                  >
                    {/* Vertical line connector */}
                    {hasActiveChild(item) && (
                      <div className="absolute left-[18px] top-0 bottom-0 w-[2px] bg-[#c9c9c9]" />
                    )}
                    <div className="ml-7 space-y-0.5">
                      {item.children.map((child) => (
                        <div key={child.title} className="relative">
                          {/* Horizontal line connector for active item */}
                          {isActive(child.href) && (
                            <div className="absolute left-[-10px] top-1/2 -translate-y-1/2 w-[10px] h-[2px] bg-[#c9c9c9]" />
                          )}
                          <Link
                            href={child.href}
                            className={cn(
                              "flex items-center px-2 py-1.5 text-sm rounded-md hover:bg-[#ebebeb] transition-colors text-[#303030]",
                              isActive(child.href) && "bg-[#e1e1e1] font-medium"
                            )}
                          >
                            <span>{child.title}</span>
                          </Link>
                        </div>
                      ))}
                    </div>
                  </div>
                </>
              ) : (
                <Link
                  href={item.href}
                  onClick={closeAllDropdowns}
                  className={cn(
                    "flex items-center gap-2.5 px-2 py-1.5 text-sm rounded-md hover:bg-[#ebebeb] transition-colors text-[#303030]",
                    isActive(item.href) && "bg-[#e1e1e1] font-medium"
                  )}
                >
                  <item.icon className="w-5 h-5" strokeWidth={1.5} />
                  <span>{item.title}</span>
                </Link>
              )}
            </div>
          ))}
        </div>
      </nav>

      {/* Settings */}
      <div className="p-3 border-t border-[#e1e1e1]">
        <Link
          href="/settings"
          onClick={closeAllDropdowns}
          className={cn(
            "flex items-center gap-2.5 px-2 py-1.5 text-sm rounded-md hover:bg-[#ebebeb] transition-colors text-[#303030]",
            isActive("/settings") && "bg-[#e1e1e1] font-medium"
          )}
        >
          <Settings className="w-5 h-5" strokeWidth={1.5} />
          <span>Settings</span>
        </Link>
      </div>
    </aside>
  );
}
