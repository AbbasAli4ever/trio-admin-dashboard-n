"use client";

import { Customer } from "@/lib/data";
import { Users, Tag } from "lucide-react";

interface CustomersTableProps {
  customers: Customer[];
  onCustomerClick: (customer: Customer) => void;
}

export function CustomersTable({ customers, onCustomerClick }: CustomersTableProps) {
  const getStatusColor = (status: Customer["status"]) => {
    switch (status) {
      case "active":
        return "bg-green-50 text-green-700";
      case "suspended":
        return "bg-yellow-50 text-yellow-700";
      default:
        return "bg-gray-50 text-gray-700";
    }
  };

  if (customers.length === 0) {
    return (
      <div className="bg-white rounded-lg border border-gray-200 p-12">
        <div className="text-center">
          <Users className="w-12 h-12 text-gray-400 mx-auto mb-4" />
          <h3 className="text-lg font-medium text-gray-900 mb-2">No customers found</h3>
          <p className="text-sm text-gray-600">Add your first customer to get started</p>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-white rounded-lg border border-gray-200 overflow-hidden">
      <table className="w-full">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Customer</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Location</th>
            <th className="px-4 py-3 text-center text-xs font-medium text-gray-500 uppercase">Orders</th>
            <th className="px-4 py-3 text-right text-xs font-medium text-gray-500 uppercase">Total Spent</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Tags</th>
            <th className="px-4 py-3 text-left text-xs font-medium text-gray-500 uppercase">Status</th>
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {customers.map((customer) => (
            <tr
              key={customer.id}
              onClick={() => onCustomerClick(customer)}
              className="hover:bg-gray-50 cursor-pointer transition-colors"
            >
              <td className="px-4 py-3">
                <div>
                  <p className="text-sm font-medium text-gray-900">{customer.name}</p>
                  <p className="text-sm text-gray-500">{customer.email}</p>
                </div>
              </td>
              <td className="px-4 py-3 text-sm text-gray-600">
                {customer.location || "—"}
              </td>
              <td className="px-4 py-3 text-sm text-gray-900 text-center font-medium">{customer.orders}</td>
              <td className="px-4 py-3 text-sm text-gray-900 text-right font-medium">{customer.totalSpent}</td>
              <td className="px-4 py-3">
                {customer.tags && customer.tags.length > 0 ? (
                  <div className="flex items-center gap-1 flex-wrap">
                    {customer.tags.slice(0, 2).map((tag, index) => (
                      <span
                        key={index}
                        className="inline-flex items-center gap-1 px-2 py-0.5 bg-blue-50 text-blue-700 rounded text-xs font-medium"
                      >
                        <Tag className="w-3 h-3" />
                        {tag}
                      </span>
                    ))}
                    {customer.tags.length > 2 && (
                      <span className="text-xs text-gray-500">
                        +{customer.tags.length - 2}
                      </span>
                    )}
                  </div>
                ) : (
                  <span className="text-sm text-gray-400">-</span>
                )}
              </td>
              <td className="px-4 py-3">
                <span
                  className={`inline-flex px-2 py-1 rounded text-xs font-medium capitalize ${getStatusColor(customer.status)}`}
                >
                  {customer.status}
                </span>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}
