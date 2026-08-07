"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";
import { useDebounce } from "use-debounce";

export default function CustomersPage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);
  const [statusFilter, setStatusFilter] = useState("");
  const [segmentFilter, setSegmentFilter] = useState("");
  const [page, setPage] = useState(1);

  const { data: customers, isLoading } = useQuery({
    queryKey: ["customers", debouncedSearch, statusFilter, segmentFilter, page],
    queryFn: async () => {
      const params = new URLSearchParams({
        page: page.toString(),
        page_size: "20"
      });
      if (debouncedSearch) params.append("q", debouncedSearch);
      if (statusFilter) params.append("status", statusFilter);
      if (segmentFilter) params.append("segment", segmentFilter);

      const res = await fetchWithAuth(`/customers?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load customers");
      return res.json();
    }
  });

  const selectClass = "bg-white border border-[#E8DFD5] text-[#333333] rounded-lg px-4 py-2.5 focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200";

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Customers</h1>
        <button className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]">
          Add Customer
        </button>
      </div>

      <div className="flex gap-4 items-center bg-white p-4 rounded-xl border border-[#E8DFD5] shadow-sm">
        <div className="flex-1">
          <input
            type="text"
            placeholder="Search by name, account #, phone, email..."
            className="w-full bg-white border border-[#E8DFD5] text-[#333333] rounded-lg px-4 py-2.5 placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200"
            value={searchTerm}
            onChange={(e) => { setSearchTerm(e.target.value); setPage(1); }}
          />
        </div>
        <select className={selectClass} value={statusFilter} onChange={(e) => { setStatusFilter(e.target.value); setPage(1); }}>
          <option value="">All Statuses</option>
          <option value="active">Active</option>
          <option value="suspended">Suspended</option>
          <option value="terminated">Terminated</option>
          <option value="pending">Pending</option>
        </select>
        <select className={selectClass} value={segmentFilter} onChange={(e) => { setSegmentFilter(e.target.value); setPage(1); }}>
          <option value="">All Segments</option>
          <option value="standard">Standard</option>
          <option value="premium">Premium</option>
          <option value="vip">VIP</option>
        </select>
      </div>

      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm flex-1 flex flex-col overflow-hidden">
        <div className="overflow-x-auto flex-1">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase bg-[#FAFAFA] text-[#6B6560] sticky top-0 border-b border-[#E8DFD5]">
              <tr>
                <th className="px-6 py-3">Account #</th>
                <th className="px-6 py-3">Name</th>
                <th className="px-6 py-3">Email</th>
                <th className="px-6 py-3">Phone</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Segment</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#6B6560]">Loading customers...</td>
                </tr>
              ) : customers?.length === 0 ? (
                <tr>
                  <td colSpan={6} className="px-6 py-8 text-center text-[#C4B5A5]">No customers found.</td>
                </tr>
              ) : (
                customers?.map((customer: any, i: number) => (
                  <tr key={customer.id} className={`border-b border-[#E8DFD5] hover:bg-[#F5F0EB] transition-colors duration-150 ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                    <td className="px-6 py-4 font-medium">
                      <Link href={`/customers/${customer.id}`} className="text-[#C8956C] hover:text-[#B07D54] hover:underline">
                        {customer.account_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-[#333333] font-medium">
                      {customer.first_name} {customer.last_name}
                    </td>
                    <td className="px-6 py-4 text-[#6B6560]">{customer.email}</td>
                    <td className="px-6 py-4 text-[#6B6560]">{customer.phone_primary}</td>
                    <td className="px-6 py-4">
                       <span className={`px-2.5 py-1 rounded-full text-xs capitalize font-medium ${
                          customer.status === 'active' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
                          customer.status === 'suspended' ? 'bg-orange-50 text-orange-600 border border-orange-200' :
                          customer.status === 'terminated' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
                          'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
                       }`}>
                         {customer.status}
                       </span>
                    </td>
                    <td className="px-6 py-4 capitalize text-[#6B6560]">
                      {customer.segment}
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
            disabled={!customers || customers.length < 20}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
