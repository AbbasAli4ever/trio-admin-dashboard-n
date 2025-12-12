"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Search, Bell, Sparkles } from "lucide-react";
import { SearchModal } from "@/components/search-modal";
import { NotificationsPopup } from "@/components/header/notifications-popup";
import { UserRolePopup } from "@/components/header/user-role-popup";
import TrioLogo from "@/Assets/image.png";
import { useAuth } from "@/context/auth-context";

interface HeaderProps {
  onAssistantToggle?: () => void;
  isAssistantOpen?: boolean;
}

export function Header({ onAssistantToggle, isAssistantOpen = false }: HeaderProps) {
  const [isSearchOpen, setIsSearchOpen] = useState(false);
  const [isNotificationsOpen, setIsNotificationsOpen] = useState(false);
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false);
  const [mounted, setMounted] = useState(false);
  const { user } = useAuth();
  const displayName = user?.name || "Admin User";
  const avatarText = getInitials(user?.name || user?.email || "Admin User");

  // Ensure component is mounted on client before enabling interactions
  useEffect(() => {
    setMounted(true);
  }, []);

  // Keyboard shortcut: Cmd+K or Ctrl+K
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "k") {
        e.preventDefault();
        setIsSearchOpen(true);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, []);

  // Don't render interactive elements until mounted on client
  if (!mounted) {
    return (
      <header className="h-14 bg-[#1a1a1a] flex items-center px-3 justify-between border-b border-gray-800">
        <div className="flex items-center gap-2 px-2">
          <Image
            src={TrioLogo}
            alt="Trio logo"
            width={256}
            height={263}
            priority
            className="h-10 w-auto"
          />
          {/* <span className="text-white font-semibold text-base">TRIO</span> */}
        </div>
        <div className="flex-1" />
        <div className="flex items-center gap-2">
          <div className="relative p-2 rounded">
            <Sparkles className="w-5 h-5 text-gray-300" strokeWidth={1.5} />
          </div>
          <div className="relative p-2 rounded">
            <Bell className="w-5 h-5 text-gray-300" strokeWidth={1.5} />
          </div>
          <div className="flex items-center gap-2 px-2 py-1.5 rounded">
            <div className="w-7 h-7 bg-[#00A47C] rounded-full flex items-center justify-center text-white text-xs font-bold">
              {avatarText}
            </div>
            <span className="text-sm text-white">{displayName}</span>
          </div>
        </div>
      </header>
    );
  }

  return (
    <>
      <SearchModal isOpen={isSearchOpen} onClose={() => setIsSearchOpen(false)} />
      <NotificationsPopup
        isOpen={isNotificationsOpen}
        onClose={() => setIsNotificationsOpen(false)}
      />
      <UserRolePopup
        isOpen={isUserMenuOpen}
        onClose={() => setIsUserMenuOpen(false)}
      />
      <header className="h-14 bg-[#1a1a1a] flex items-center px-3 justify-between border-b border-gray-800">
        {/* Left side - TRIO logo */}
        <div className="flex items-center gap-2 px-2">
          <Image
            src={TrioLogo}
            alt="Trio logo"
            width={256}
            height={263}
            priority
            className="h-10 w-auto"
          />
          {/* <span className="text-white font-semibold text-base">TRIO</span> */}
        </div>

        {/* Center Search */}
        <div className="flex-1 flex justify-center px-4">
          <button
            onClick={() => setIsSearchOpen(true)}
            className="w-full max-w-lg relative"
          >
            <Search className="absolute left-2.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400 pointer-events-none" />
            <div className="w-full h-8 pl-8 pr-14 bg-[#303030] border border-transparent rounded text-sm text-white placeholder-gray-400 hover:bg-[#3d3d3d] hover:border-gray-600 transition-colors flex items-center text-left">
              <span className="text-gray-400">Search</span>
            </div>
            <div className="absolute right-2 top-1/2 -translate-y-1/2 flex items-center gap-0.5 pointer-events-none">
              <kbd className="px-1 py-0.5 bg-[#1a1a1a] border border-gray-700 rounded text-xs text-gray-400 font-sans">⌘</kbd>
              <kbd className="px-1 py-0.5 bg-[#1a1a1a] border border-gray-700 rounded text-xs text-gray-400 font-sans">K</kbd>
            </div>
          </button>
        </div>

        {/* Right Actions */}
        <div className="flex items-center gap-2">
          {/* Assistant */}
          <button
            onClick={onAssistantToggle}
            className="relative p-2 hover:bg-[#303030] rounded transition-colors"
            aria-label="Assistant"
          >
            <Sparkles className="w-5 h-5 text-gray-300" strokeWidth={1.5} />
            {!isAssistantOpen && (
              <span className="absolute top-1 right-1 w-2 h-2 bg-purple-500 rounded-full"></span>
            )}
          </button>

          {/* Notifications */}
          <button
            onClick={() => setIsNotificationsOpen(!isNotificationsOpen)}
            className="relative p-2 hover:bg-[#303030] rounded transition-colors"
            aria-label="Notifications"
          >
            <Bell className="w-5 h-5 text-gray-300" strokeWidth={1.5} />
            <span className="absolute top-1 right-1 w-2 h-2 bg-red-500 rounded-full"></span>
          </button>

          {/* User Menu */}
          <button
            onClick={() => setIsUserMenuOpen(!isUserMenuOpen)}
            className="flex items-center gap-2 px-2 py-1.5 hover:bg-[#303030] rounded transition-colors"
          >
            <div className="w-7 h-7 bg-[#00A47C] rounded-full flex items-center justify-center text-white text-xs font-bold">
              {avatarText}
            </div>
            <span className="text-sm text-white">{displayName}</span>
          </button>
        </div>
      </header>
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
