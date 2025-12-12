"use client";

import React from "react";
import Link from "next/link";
import { ChevronRight, LogOut, Settings, User, Shield } from "lucide-react";
import { useAuth } from "@/context/auth-context";

interface UserRolePopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const ROLE_DETAILS: Record<
  string,
  { badgeClasses: string; icon: React.ReactNode; description: string; label: string }
> = {
  OWNER: {
    badgeClasses: "bg-purple-50 text-purple-700 border-purple-200",
    icon: <Shield className="w-4 h-4" />,
    description: "You have owner-level permissions with full access to all features",
    label: "Owner",
  },
  ADMIN: {
    badgeClasses: "bg-blue-50 text-blue-700 border-blue-200",
    icon: <Shield className="w-4 h-4" />,
    description: "You can manage all store settings and staff permissions",
    label: "Admin",
  },
  MANAGER: {
    badgeClasses: "bg-green-50 text-green-700 border-green-200",
    icon: <User className="w-4 h-4" />,
    description: "You can manage day-to-day operations and inventory",
    label: "Manager",
  },
  STAFF: {
    badgeClasses: "bg-gray-50 text-gray-700 border-gray-200",
    icon: <User className="w-4 h-4" />,
    description: "You can assist customers and update orders assigned to you",
    label: "Staff",
  },
};

export function UserRolePopup({ isOpen, onClose }: UserRolePopupProps) {
  const { user, logout } = useAuth();

  if (!isOpen) return null;

  const normalizedRole = (user?.role || "ADMIN").toUpperCase();
  const roleDetails = ROLE_DETAILS[normalizedRole] ?? ROLE_DETAILS.ADMIN;
  const avatarText = getInitials(user?.name || user?.email || "Admin User");

  const handleLogout = () => {
      logout();
      onClose();
  };

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Popup */}
      <div className="fixed top-16 right-4 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 animate-in slide-in-from-top-2 duration-200">
        {/* Current User */}
        <div className="p-4 border-b border-gray-200">
          <p className="text-xs text-gray-500 mb-3">Logged in as</p>
          <div className="flex items-start gap-3">
            <div className="w-12 h-12 bg-[#00A47C] rounded-full flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {avatarText}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">{user?.name || "Admin User"}</p>
              <p className="text-xs text-gray-600 truncate mb-2">{user?.email || "admin@trio.com"}</p>
              <div className={`inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium border ${roleDetails.badgeClasses}`}>
                {roleDetails.icon}
                <span>{roleDetails.label}</span>
              </div>
            </div>
          </div>
        </div>

        {/* Account Details */}
        <div className="py-2">
          <div className="px-4 py-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Account
            </p>
          </div>

          <Link
            href="/settings"
            onClick={onClose}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <User className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">Profile Settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>

          <Link
            href="/settings"
            onClick={onClose}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Settings className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">Store Settings</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>
        </div>

        {/* Role & Permissions */}
        <div className="border-t border-gray-200 py-2">
          <div className="px-4 py-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              Permissions
            </p>
          </div>
          <div className="px-4 py-3 bg-gray-50">
            <div className="flex items-start gap-2">
              <Shield className="w-4 h-4 text-purple-600 mt-0.5 flex-shrink-0" />
              <div>
                <p className="text-xs font-medium text-gray-900">{roleDetails.label} access</p>
                <p className="text-xs text-gray-600 mt-0.5">
                  {roleDetails.description}
                </p>
              </div>
            </div>
          </div>
        </div>

        {/* Logout */}
        <div className="border-t border-gray-200">
          <button onClick={handleLogout} className="w-full flex items-center gap-3 px-4 py-3 hover:bg-red-50 transition-colors text-red-600">
            <LogOut className="w-4 h-4" />
            <span className="text-sm font-medium">Log Out</span>
          </button>
        </div>
      </div>
    </>
  );
}

function getInitials(value: string) {
  if (!value) return "AD";
  const segments = value.trim().split(" ").filter(Boolean);
  if (segments.length === 0) return "AD";
  if (segments.length === 1) {
    return segments[0]!.slice(0, 2).toUpperCase();
  }
  return (segments[0]![0]! + segments[segments.length - 1]![0]!).toUpperCase();
}
