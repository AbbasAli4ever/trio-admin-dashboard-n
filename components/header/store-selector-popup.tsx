"use client";

import { useState } from "react";
import Link from "next/link";
import { Check, ChevronRight, Plus, Settings, Store } from "lucide-react";

interface StoreData {
  id: string;
  name: string;
  plan: string;
  avatar: string;
}

interface StoreSelectorPopupProps {
  isOpen: boolean;
  onClose: () => void;
}

const stores: StoreData[] = [
  {
    id: "store-1",
    name: "TRIO - Cafe, Flowers & Books",
    plan: "Premium",
    avatar: "MS",
  },
];

export function StoreSelectorPopup({ isOpen, onClose }: StoreSelectorPopupProps) {
  const [currentStore] = useState(stores[0]);

  if (!isOpen) return null;

  return (
    <>
      {/* Backdrop */}
      <div className="fixed inset-0 z-40" onClick={onClose} />

      {/* Popup */}
      <div className="fixed top-16 right-4 w-80 bg-white rounded-lg shadow-2xl border border-gray-200 z-50 animate-in slide-in-from-top-2 duration-200">
        {/* Current Store */}
        <div className="p-4 border-b border-gray-200">
          <p className="text-xs text-gray-500 mb-2">Current Store</p>
          <div className="flex items-center gap-3 p-3 bg-blue-50 rounded-lg border border-blue-100">
            <div className="w-10 h-10 bg-[#00A47C] rounded flex items-center justify-center text-white text-sm font-bold flex-shrink-0">
              {currentStore.avatar}
            </div>
            <div className="flex-1 min-w-0">
              <p className="text-sm font-semibold text-gray-900 truncate">
                {currentStore.name}
              </p>
              <p className="text-xs text-gray-600">{currentStore.plan} Plan</p>
            </div>
            <Check className="w-5 h-5 text-blue-600 flex-shrink-0" />
          </div>
        </div>

        {/* Store List */}
        <div className="py-2">
          <div className="px-4 py-2">
            <p className="text-xs font-medium text-gray-500 uppercase tracking-wide">
              All Stores
            </p>
          </div>
          {stores.map((store) => (
            <button
              key={store.id}
              className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors"
              onClick={onClose}
            >
              <div className="w-8 h-8 bg-[#00A47C] rounded flex items-center justify-center text-white text-xs font-bold">
                {store.avatar}
              </div>
              <div className="flex-1 text-left">
                <p className="text-sm font-medium text-gray-900">{store.name}</p>
                <p className="text-xs text-gray-500">{store.plan} Plan</p>
              </div>
              {currentStore.id === store.id && (
                <Check className="w-4 h-4 text-blue-600" />
              )}
            </button>
          ))}

          {/* Add Store */}
          <button className="w-full flex items-center gap-3 px-4 py-3 hover:bg-gray-50 transition-colors border-t border-gray-100 mt-2">
            <div className="w-8 h-8 bg-gray-100 rounded flex items-center justify-center">
              <Plus className="w-4 h-4 text-gray-600" />
            </div>
            <span className="text-sm font-medium text-gray-700">Add new store</span>
          </button>
        </div>

        {/* Quick Links */}
        <div className="border-t border-gray-200 py-2">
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
          <Link
            href="/settings"
            onClick={onClose}
            className="w-full flex items-center justify-between px-4 py-3 hover:bg-gray-50 transition-colors"
          >
            <div className="flex items-center gap-3">
              <Store className="w-4 h-4 text-gray-500" />
              <span className="text-sm text-gray-700">Manage Stores</span>
            </div>
            <ChevronRight className="w-4 h-4 text-gray-400" />
          </Link>
        </div>
      </div>
    </>
  );
}
