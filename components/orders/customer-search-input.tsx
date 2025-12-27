"use client";

import { useState, useRef, useEffect } from "react";
import { Search, X, Loader2, User, UserPlus } from "lucide-react";
import { Input } from "@/components/ui/input";
import { Button } from "@/components/ui/button";
import { customersApi } from "@/lib/api/customers";
import type { Customer, CustomerAddress } from "@/lib/types/customer";

export interface SelectedCustomer {
  customerId: string | null;
  customerName: string;
  customerEmail: string;
  customerPhone: string;
  isGuest: boolean;
  addresses?: CustomerAddress[];
}

interface CustomerSearchInputProps {
  value: string;
  customerId: string | null;
  isGuest: boolean;
  onCustomerSelect: (customer: SelectedCustomer) => void;
  onSearchQueryChange: (query: string) => void;
  disabled?: boolean;
}

export function CustomerSearchInput({
  value,
  customerId,
  isGuest,
  onCustomerSelect,
  onSearchQueryChange,
  disabled = false,
}: CustomerSearchInputProps) {
  const [searchResults, setSearchResults] = useState<Customer[]>([]);
  const [isSearching, setIsSearching] = useState(false);
  const [showDropdown, setShowDropdown] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const dropdownRef = useRef<HTMLDivElement>(null);
  const inputRef = useRef<HTMLInputElement>(null);

  // Close dropdown when clicking outside
  useEffect(() => {
    const handleClickOutside = (event: MouseEvent) => {
      if (dropdownRef.current && !dropdownRef.current.contains(event.target as Node)) {
        setShowDropdown(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSearch = async () => {
    if (!value.trim()) {
      setError("Please enter a search term");
      return;
    }

    setIsSearching(true);
    setError(null);

    try {
      const response = await customersApi.getCustomers({
        search: value.trim(),
        limit: 10,
      });

      const customers = response.data?.customers || [];
      setSearchResults(customers);
      setShowDropdown(true);

      if (customers.length === 0) {
        setError("No customers found");
      }
    } catch (err) {
      console.error("Error searching customers:", err);
      setError("Failed to search customers");
      setSearchResults([]);
    } finally {
      setIsSearching(false);
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      e.preventDefault();
      handleSearch();
    }
  };

  const handleSelectCustomer = async (customer: Customer) => {
    setShowDropdown(false);
    setSearchResults([]);
    setError(null);

    // Fetch full customer details including addresses
    try {
      const response = await customersApi.getCustomer(customer.id);

      if (response.success && response.data?.customer) {
        const fullCustomer = response.data.customer;
        const selectedCustomer: SelectedCustomer = {
          customerId: fullCustomer.id,
          customerName: fullCustomer.name,
          customerEmail: fullCustomer.email,
          customerPhone: fullCustomer.phone || "",
          isGuest: false,
          addresses: fullCustomer.addresses || [],
        };

        onCustomerSelect(selectedCustomer);
      } else {
        // Fallback to basic info if full details fail
        const selectedCustomer: SelectedCustomer = {
          customerId: customer.id,
          customerName: customer.name,
          customerEmail: customer.email,
          customerPhone: customer.phone || "",
          isGuest: false,
          addresses: [],
        };
        onCustomerSelect(selectedCustomer);
      }
    } catch (err) {
      console.error("Error fetching customer details:", err);
      // Fallback to basic info on error
      const selectedCustomer: SelectedCustomer = {
        customerId: customer.id,
        customerName: customer.name,
        customerEmail: customer.email,
        customerPhone: customer.phone || "",
        isGuest: false,
        addresses: [],
      };
      onCustomerSelect(selectedCustomer);
    }
  };

  const handleSelectGuest = () => {
    const guestCustomer: SelectedCustomer = {
      customerId: null,
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      isGuest: true,
    };

    onCustomerSelect(guestCustomer);
    setShowDropdown(false);
    setSearchResults([]);
    setError(null);
  };

  const handleClearSelection = () => {
    const emptyCustomer: SelectedCustomer = {
      customerId: null,
      customerName: "",
      customerEmail: "",
      customerPhone: "",
      isGuest: false,
    };
    onCustomerSelect(emptyCustomer);
    onSearchQueryChange("");
    setSearchResults([]);
    setShowDropdown(false);
    setError(null);
    inputRef.current?.focus();
  };

  return (
    <div className="relative flex-1" ref={dropdownRef}>
      <div className="flex gap-2">
        <div className="relative flex-1">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <Input
            ref={inputRef}
            type="text"
            placeholder="Search customers..."
            value={value}
            onChange={(e) => onSearchQueryChange(e.target.value)}
            onKeyDown={handleKeyDown}
            disabled={disabled || Boolean(customerId) || isGuest}
            className={`pl-10 ${customerId || isGuest ? "bg-gray-50" : ""}`}
          />
          {(customerId || isGuest) && (
            <button
              type="button"
              onClick={handleClearSelection}
              className="absolute right-3 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
              disabled={disabled}
            >
              <X className="w-4 h-4" />
            </button>
          )}
        </div>
        <Button
          type="button"
          onClick={handleSearch}
          disabled={disabled || isSearching || Boolean(customerId) || isGuest}
          variant="outline"
          className="px-4"
        >
          {isSearching ? (
            <Loader2 className="w-4 h-4 animate-spin" />
          ) : (
            "Search"
          )}
        </Button>
        <Button
          type="button"
          onClick={handleSelectGuest}
          disabled={disabled || Boolean(customerId) || isGuest}
          variant="outline"
          className="px-4"
        >
          <UserPlus className="w-4 h-4 mr-2" />
          Guest
        </Button>
      </div>

      {/* Hint text */}
      {!customerId && !isGuest && !showDropdown && !error && (
        <p className="text-xs text-gray-500 mt-1">
          Press Enter or click Search to find customers, or click Guest for a guest checkout
        </p>
      )}

      {/* Guest badge */}
      {isGuest && (
        <p className="text-xs text-blue-600 mt-1">
          Guest checkout selected - please enter email and phone below
        </p>
      )}

      {/* Error message */}
      {error && (
        <p className="text-xs text-red-500 mt-1">{error}</p>
      )}

      {/* Dropdown with search results */}
      {showDropdown && searchResults.length > 0 && (
        <div className="absolute z-50 w-full mt-1 bg-white border border-gray-200 rounded-md shadow-lg max-h-80 overflow-auto">
          <div className="p-2 text-xs text-gray-500 border-b border-gray-200">
            {searchResults.length} customer{searchResults.length !== 1 ? "s" : ""} found
          </div>
          {searchResults.map((customer) => (
            <button
              key={customer.id}
              type="button"
              onClick={() => handleSelectCustomer(customer)}
              className="w-full px-3 py-2 text-left hover:bg-gray-50 border-b border-gray-100 last:border-b-0 transition-colors"
            >
              <div className="flex items-start justify-between gap-2">
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <User className="w-4 h-4 text-gray-400 flex-shrink-0" />
                    <p className="text-sm font-medium text-gray-900 truncate">
                      {customer.name}
                    </p>
                  </div>
                  <div className="mt-1 space-y-0.5">
                    <p className="text-xs text-gray-500">
                      {customer.email}
                    </p>
                    {customer.phone && (
                      <p className="text-xs text-gray-500">
                        {customer.phone}
                      </p>
                    )}
                  </div>
                </div>
              </div>
            </button>
          ))}
        </div>
      )}
    </div>
  );
}
