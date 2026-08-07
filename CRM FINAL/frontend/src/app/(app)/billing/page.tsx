"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";

export default function BillingPage() {
  const [statusFilter, setStatusFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data: invoices, isLoading } = useQuery({
    queryKey: ["invoices", statusFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: "20"
      });
      if (statusFilter) params.append("status", statusFilter);

      const res = await fetchWithAuth(`/invoices?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load invoices");
      return res.json();
    }
  });

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Billing & Invoices</h1>
        <button className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]">
          Generate Invoice
        </button>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 rounded-xl border border-[#E8DFD5] shadow-sm">
        <div className="text-[#333333] font-medium mr-4 text-sm">Filter by Status:</div>
        <select
          className="bg-white border border-[#E8DFD5] text-[#333333] rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200 w-48"
          value={statusFilter}
          onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}
        >
          <option value="">All Invoices</option>
          <option value="paid">Paid</option>
          <option value="pending">Pending</option>
          <option value="overdue">Overdue</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase bg-[#FAFAFA] text-[#6B6560] sticky top-0 border-b border-[#E8DFD5]">
              <tr>
                <th className="px-6 py-3">Invoice #</th>
                <th className="px-6 py-3">Customer ID</th>
                <th className="px-6 py-3">Amount</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Billing Period</th>
                <th className="px-6 py-3">Due Date</th>
                <th className="px-6 py-3">Actions</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-[#6B6560]">Loading invoices...</td>
                </tr>
              ) : invoices?.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-6 py-8 text-center text-[#C4B5A5]">No invoices found.</td>
                </tr>
              ) : (
                invoices?.map((inv: any, i: number) => (
                  <tr key={inv.id} className={`border-b border-[#E8DFD5] hover:bg-[#F5F0EB] transition-colors duration-150 ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                    <td className="px-6 py-4 font-medium text-[#333333]">{inv.invoice_number}</td>
                    <td className="px-6 py-4">
                      <Link href={`/customers/${inv.customer_id}?tab=billing`} className="text-[#C8956C] hover:text-[#B07D54] hover:underline">
                        Cust #{inv.customer_id}
                      </Link>
                    </td>
                    <td className="px-6 py-4 font-semibold text-[#333333]">${inv.total_amount}</td>
                    <td className="px-6 py-4">
                       <span className={`px-2.5 py-1 rounded-full text-xs capitalize font-medium ${
                          inv.status === 'paid' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
                          inv.status === 'overdue' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
                          'bg-amber-50 text-[#D4A843] border border-amber-200'
                       }`}>
                         {inv.status}
                       </span>
                    </td>
                    <td className="px-6 py-4 text-[#6B6560]">
                       {format(new Date(inv.billing_period_start), "MMM d, yyyy")} - {format(new Date(inv.billing_period_end), "MMM d, yyyy")}
                    </td>
                    <td className="px-6 py-4 text-[#6B6560]">
                       {format(new Date(inv.due_date), "MMM d, yyyy")}
                    </td>
                    <td className="px-6 py-4">
                       <button className="text-[#C8956C] hover:text-[#B07D54] transition-colors font-medium text-sm">View Details</button>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-[#E8DFD5] flex justify-between items-center bg-[#FAFAFA] mt-auto">
          <button 
            className="px-4 py-2 bg-white border border-[#E8DFD5] text-[#333333] rounded-lg disabled:opacity-50 hover:bg-[#F5F0EB] transition-colors duration-200"
            disabled={page === 1}
            onClick={() => setPage(p => p - 1)}
          >
            Previous
          </button>
          <span className="text-[#6B6560] text-sm">Page {page}</span>
          <button 
            className="px-4 py-2 bg-white border border-[#E8DFD5] text-[#333333] rounded-lg disabled:opacity-50 hover:bg-[#F5F0EB] transition-colors duration-200"
            disabled={!invoices || invoices.length < 20}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
