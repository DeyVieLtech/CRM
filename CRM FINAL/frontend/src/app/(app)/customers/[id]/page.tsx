"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";
import { useAuth } from "@/lib/auth";

export default function Customer360Page({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState("overview");

  const { data: overview, isLoading } = useQuery({
    queryKey: ["customer", params.id, "overview"],
    queryFn: async () => {
      const res = await fetchWithAuth(`/customers/${params.id}/overview`);
      if (!res.ok) throw new Error("Failed to load customer overview");
      return res.json();
    }
  });

  const { data: tickets, isLoading: ticketsLoading } = useQuery({
    queryKey: ["customer", params.id, "tickets"],
    queryFn: async () => {
      const res = await fetchWithAuth(`/customers/${params.id}/tickets`);
      if (!res.ok) throw new Error("Failed to load tickets");
      return res.json();
    },
    enabled: activeTab === "tickets"
  });

  const { data: billing, isLoading: billingLoading } = useQuery({
    queryKey: ["customer", params.id, "billing"],
    queryFn: async () => {
      const res = await fetchWithAuth(`/customers/${params.id}/billing`);
      if (!res.ok) throw new Error("Failed to load billing");
      return res.json();
    },
    enabled: activeTab === "billing"
  });

  if (isLoading) return <div className="p-8 text-[#6B6560]">Loading Customer 360...</div>;
  if (!overview) return <div className="p-8 text-[#6B6560]">Customer not found.</div>;

  const { profile, billing_summary, active_subscriptions, recent_interactions, open_tickets_count } = overview;

  const tabClass = (tab: string) =>
    `px-6 py-3 font-medium capitalize text-sm transition-all duration-200 ${
      activeTab === tab
        ? "text-[#C8956C] border-b-2 border-[#C8956C] bg-white/50"
        : "text-[#6B6560] hover:text-[#333333] hover:bg-[#F5F0EB]/50"
    }`;

  return (
    <div className="flex gap-6 h-full">
      {/* Sidebar Profile */}
      <div className="w-80 space-y-6 flex flex-col">
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-bold text-[#1A1A1A]">{profile.first_name} {profile.last_name}</h2>
            <span className={`px-2.5 py-1 rounded-full text-xs capitalize font-medium ${
               profile.status === 'active' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
               profile.status === 'suspended' ? 'bg-orange-50 text-orange-600 border border-orange-200' :
               profile.status === 'terminated' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
               'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
            }`}>
              {profile.status}
            </span>
          </div>
          
          <div className="text-[#6B6560] text-sm mb-6 flex flex-col space-y-1">
            <span className="font-mono text-[#333333]">{profile.account_number}</span>
            <span className="capitalize">{profile.customer_type} • {profile.segment}</span>
          </div>

          <div className="space-y-4 text-sm">
            <div>
              <div className="text-[#C4B5A5] mb-1">Email</div>
              <div className="text-[#333333]">{profile.email || "N/A"}</div>
            </div>
            <div>
              <div className="text-[#C4B5A5] mb-1">Primary Phone</div>
              <div className="text-[#333333]">{profile.phone_primary}</div>
            </div>
            {profile.phone_secondary && (
              <div>
                <div className="text-[#C4B5A5] mb-1">Secondary Phone</div>
                <div className="text-[#333333]">{profile.phone_secondary}</div>
              </div>
            )}
            <div>
              <div className="text-[#C4B5A5] mb-1">Customer Since</div>
              <div className="text-[#333333]">{format(new Date(profile.created_at), "PPP")}</div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 flex-1">
          <h3 className="font-semibold text-[#1A1A1A] mb-4">Quick Actions</h3>
          <div className="space-y-3">
             <button className="w-full text-left px-4 py-2.5 bg-[#C8956C] hover:bg-[#B07D54] text-white rounded-lg transition-colors duration-200 text-sm font-semibold active:scale-[0.98]">
               + Create New Ticket
             </button>
             <button className="w-full text-left px-4 py-2.5 bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] rounded-lg transition-colors duration-200 text-sm font-semibold">
               + Log Interaction
             </button>
             <button className="w-full text-left px-4 py-2.5 bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] rounded-lg transition-colors duration-200 text-sm font-semibold">
               Edit Profile
             </button>
          </div>
        </div>
      </div>

      {/* Main Content Area */}
      <div className="flex-1 flex flex-col min-w-0">
        <div className="flex gap-1 border-b border-[#E8DFD5] mb-6">
          {["overview", "subscriptions", "billing", "interactions", "tickets"].map(tab => (
            <button 
              key={tab}
              className={tabClass(tab)}
              onClick={() => setActiveTab(tab)}
            >
              {tab}
            </button>
          ))}
        </div>

        <div className="flex-1 overflow-y-auto">
          {activeTab === "overview" && (
            <div className="grid grid-cols-2 gap-6">
               {/* Active Plans Widget */}
               <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-[#1A1A1A]">Active Subscriptions</h3>
                    <button className="text-[#C8956C] text-sm hover:underline font-medium" onClick={() => setActiveTab('subscriptions')}>View All</button>
                 </div>
                 {active_subscriptions.length === 0 ? (
                    <div className="text-[#C4B5A5] text-sm">No active subscriptions.</div>
                 ) : (
                    <div className="space-y-4">
                      {active_subscriptions.map((sub: any) => (
                        <div key={sub.id} className="flex justify-between items-center bg-[#FAFAFA] p-3 rounded-xl border border-[#E8DFD5]">
                           <div>
                              <div className="text-[#333333] font-medium">{sub.plan_name}</div>
                              <div className="text-[#C4B5A5] text-xs mt-1">Since {format(new Date(sub.start_date), "MMM d, yyyy")}</div>
                           </div>
                           <div className="text-right">
                              <div className="text-[#4A9D6E] font-semibold">${sub.monthly_charge}/mo</div>
                           </div>
                        </div>
                      ))}
                    </div>
                 )}
               </div>

               {/* Billing Summary Widget */}
               <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-[#1A1A1A]">Billing Summary</h3>
                    <button className="text-[#C8956C] text-sm hover:underline font-medium" onClick={() => setActiveTab('billing')}>View Invoices</button>
                 </div>
                 <div className="grid grid-cols-2 gap-4">
                    <div className="bg-[#FAFAFA] p-4 rounded-xl border border-[#E8DFD5]">
                       <div className="text-[#C4B5A5] text-xs mb-1">Current Balance</div>
                       <div className={`text-2xl font-bold ${billing_summary.current_balance > 0 ? 'text-[#D4A843]' : 'text-[#4A9D6E]'}`}>
                          ${billing_summary.current_balance.toFixed(2)}
                       </div>
                    </div>
                    <div className="bg-[#FAFAFA] p-4 rounded-xl border border-[#E8DFD5]">
                       <div className="text-[#C4B5A5] text-xs mb-1">Overdue Invoices</div>
                       <div className={`text-2xl font-bold ${billing_summary.overdue_invoices_count > 0 ? 'text-[#C0564F]' : 'text-[#333333]'}`}>
                          {billing_summary.overdue_invoices_count}
                       </div>
                    </div>
                    <div className="col-span-2 bg-[#FAFAFA] p-4 rounded-xl border border-[#E8DFD5] flex justify-between items-center">
                       <div>
                         <div className="text-[#C4B5A5] text-xs mb-1">Last Invoice</div>
                         <div className="text-[#333333] font-medium">
                            {billing_summary.last_invoice_date ? format(new Date(billing_summary.last_invoice_date), "MMM d, yyyy") : "N/A"}
                         </div>
                       </div>
                       <div className="text-[#333333] font-semibold">
                          {billing_summary.last_invoice_amount ? `$${billing_summary.last_invoice_amount.toFixed(2)}` : "-"}
                       </div>
                    </div>
                 </div>
               </div>

               {/* Recent Interactions Widget */}
               <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 col-span-2">
                 <div className="flex justify-between items-center mb-4">
                    <h3 className="font-bold text-[#1A1A1A]">Recent Interactions</h3>
                    <button className="text-[#C8956C] text-sm hover:underline font-medium" onClick={() => setActiveTab('interactions')}>View All</button>
                 </div>
                 {recent_interactions.length === 0 ? (
                    <div className="text-[#C4B5A5] text-sm">No recent interactions.</div>
                 ) : (
                    <div className="space-y-4">
                      {recent_interactions.map((interaction: any) => (
                        <div key={interaction.id} className="border-l-2 border-[#C8956C] pl-4 py-1">
                           <div className="flex justify-between items-start mb-1">
                              <div className="text-[#333333] font-medium">{interaction.subject}</div>
                              <div className="text-[#C4B5A5] text-xs">{format(new Date(interaction.created_at), "MMM d, h:mm a")}</div>
                           </div>
                           <div className="text-[#6B6560] text-sm flex items-center gap-2">
                             <span className="uppercase text-[10px] tracking-wider bg-[#FAFAFA] px-1.5 py-0.5 rounded-md text-[#6B6560] border border-[#E8DFD5] font-semibold">{interaction.channel}</span>
                             <span className="truncate">{interaction.notes}</span>
                           </div>
                        </div>
                      ))}
                    </div>
                 )}
               </div>
            </div>
          )}

          {activeTab === "subscriptions" && (
            <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-8 text-center text-[#C4B5A5]">
               Full subscription list and device management would render here.
            </div>
          )}

          {activeTab === "billing" && (
            <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm overflow-hidden">
               {billingLoading ? (
                  <div className="p-8 text-center text-[#6B6560]">Loading billing history...</div>
               ) : (
                  <table className="w-full text-left text-sm">
                     <thead className="text-xs uppercase bg-[#FAFAFA] text-[#6B6560] border-b border-[#E8DFD5]">
                        <tr>
                           <th className="px-6 py-3">Invoice #</th>
                           <th className="px-6 py-3">Date</th>
                           <th className="px-6 py-3">Amount</th>
                           <th className="px-6 py-3">Status</th>
                           <th className="px-6 py-3">Due Date</th>
                        </tr>
                     </thead>
                     <tbody>
                        {billing?.map((inv: any, i: number) => (
                           <tr key={inv.id} className={`border-b border-[#E8DFD5] ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                              <td className="px-6 py-4 text-[#333333] font-medium">{inv.invoice_number}</td>
                              <td className="px-6 py-4 text-[#6B6560]">{format(new Date(inv.created_at), "MMM d, yyyy")}</td>
                              <td className="px-6 py-4 text-[#333333]">${inv.total_amount}</td>
                              <td className="px-6 py-4">
                                 <span className={`px-2.5 py-1 rounded-full text-xs capitalize font-medium ${
                                    inv.status === 'paid' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
                                    inv.status === 'overdue' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
                                    'bg-amber-50 text-[#D4A843] border border-amber-200'
                                 }`}>{inv.status}</span>
                              </td>
                              <td className="px-6 py-4 text-[#6B6560]">{format(new Date(inv.due_date), "MMM d, yyyy")}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               )}
            </div>
          )}

          {activeTab === "interactions" && (
            <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-8 text-center text-[#C4B5A5]">
               Full interaction timeline would render here.
            </div>
          )}

          {activeTab === "tickets" && (
            <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm overflow-hidden">
               {ticketsLoading ? (
                  <div className="p-8 text-center text-[#6B6560]">Loading tickets...</div>
               ) : (
                  <table className="w-full text-left text-sm">
                     <thead className="text-xs uppercase bg-[#FAFAFA] text-[#6B6560] border-b border-[#E8DFD5]">
                        <tr>
                           <th className="px-6 py-3">Ticket #</th>
                           <th className="px-6 py-3">Subject</th>
                           <th className="px-6 py-3">Status</th>
                           <th className="px-6 py-3">Created</th>
                        </tr>
                     </thead>
                     <tbody>
                        {tickets?.map((tkt: any, i: number) => (
                           <tr key={tkt.id} className={`border-b border-[#E8DFD5] ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                              <td className="px-6 py-4 font-medium">
                                 <Link href={`/tickets/${tkt.id}`} className="text-[#C8956C] hover:text-[#B07D54] hover:underline">{tkt.ticket_number}</Link>
                              </td>
                              <td className="px-6 py-4 text-[#333333]">{tkt.subject}</td>
                              <td className="px-6 py-4 capitalize text-[#6B6560]">{tkt.status.replace("_", " ")}</td>
                              <td className="px-6 py-4 text-[#6B6560]">{format(new Date(tkt.created_at), "MMM d, yyyy")}</td>
                           </tr>
                        ))}
                     </tbody>
                  </table>
               )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
