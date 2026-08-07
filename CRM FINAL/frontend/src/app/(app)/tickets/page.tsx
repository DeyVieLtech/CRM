"use client";

import { useAuth } from "@/lib/auth";
import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";

export default function TicketsPage() {
  const { user } = useAuth();
  const [scope, setScope] = useState("my");
  const [page, setPage] = useState(1);

  const { data: tickets, isLoading } = useQuery({
    queryKey: ["tickets", scope, page],
    queryFn: async () => {
      const res = await fetchWithAuth(`/tickets?scope=${scope}&page=${page}&page_size=20`);
      if (!res.ok) throw new Error("Failed to load tickets");
      return res.json();
    }
  });

  const tabClass = (s: string) =>
    `px-4 py-2 font-medium text-sm transition-all duration-200 ${
      scope === s
        ? "text-[#C8956C] border-b-2 border-[#C8956C]"
        : "text-[#6B6560] hover:text-[#333333]"
    }`;

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Tickets</h1>
        <button className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]">
          New Ticket
        </button>
      </div>
      
      <div className="flex gap-4 border-b border-[#E8DFD5] pb-0">
        <button className={tabClass('my')} onClick={() => { setScope('my'); setPage(1); }}>My Tickets</button>
        <button className={tabClass('queue')} onClick={() => { setScope('queue'); setPage(1); }}>Unassigned Queue</button>
        {user?.team_id && (
          <button className={tabClass('team')} onClick={() => { setScope('team'); setPage(1); }}>Team Tickets</button>
        )}
        <button className={tabClass('all')} onClick={() => { setScope('all'); setPage(1); }}>All Tickets</button>
      </div>

      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="text-xs uppercase bg-[#FAFAFA] text-[#6B6560] border-b border-[#E8DFD5]">
              <tr>
                <th className="px-6 py-3">Ticket</th>
                <th className="px-6 py-3">Subject</th>
                <th className="px-6 py-3">Status</th>
                <th className="px-6 py-3">Priority</th>
                <th className="px-6 py-3">SLA Due</th>
              </tr>
            </thead>
            <tbody>
              {isLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#6B6560]">Loading tickets...</td>
                </tr>
              ) : tickets?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-8 text-center text-[#C4B5A5]">No tickets found in this view.</td>
                </tr>
              ) : (
                tickets?.map((ticket: any, i: number) => (
                  <tr key={ticket.id} className={`border-b border-[#E8DFD5] hover:bg-[#F5F0EB] transition-colors duration-150 ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                    <td className="px-6 py-4 font-medium">
                      <Link href={`/tickets/${ticket.id}`} className="text-[#C8956C] hover:text-[#B07D54] hover:underline">
                        {ticket.ticket_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-[#333333]">{ticket.subject}</td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        ticket.status === 'open' ? 'bg-blue-50 text-[#5B8DB8] border border-blue-200' :
                        ticket.status === 'in_progress' ? 'bg-amber-50 text-[#D4A843] border border-amber-200' :
                        ticket.status === 'resolved' || ticket.status === 'closed' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
                        'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
                      }`}>
                        {ticket.status.replace("_", " ")}
                      </span>
                    </td>
                    <td className="px-6 py-4">
                      <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                        ticket.priority === 'critical' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
                        ticket.priority === 'high' ? 'bg-orange-50 text-orange-600 border border-orange-200' :
                        ticket.priority === 'medium' ? 'bg-blue-50 text-[#5B8DB8] border border-blue-200' :
                        'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
                      }`}>
                        {ticket.priority}
                      </span>
                    </td>
                    <td className="px-6 py-4 text-[#6B6560]">
                      {ticket.sla_breached ? (
                        <span className="text-[#C0564F] font-semibold">Breached</span>
                      ) : ticket.sla_resolution_due ? (
                        format(new Date(ticket.sla_resolution_due), "PPp")
                      ) : (
                        "N/A"
                      )}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        <div className="p-4 border-t border-[#E8DFD5] flex justify-between items-center bg-[#FAFAFA]">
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
            disabled={!tickets || tickets.length < 20}
            onClick={() => setPage(p => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
