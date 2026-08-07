"use client";

import { useAuth } from "@/lib/auth";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";
import { useState } from "react";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from "recharts";
import { Star, AlertCircle, Users, CheckCircle, BarChart3, MessageSquare, Ticket } from "lucide-react";

const COLORS = ["#5B8DB8", "#D4A843", "#4A9D6E", "#C0564F", "#C8956C", "#8B7355", "#6B6560"];

export default function DashboardPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState<"agent" | "supervisor">("agent");

  // Agent dashboard query
  const { data: dashboard, isLoading: isDashboardLoading } = useQuery({
    queryKey: ["dashboard"],
    queryFn: async () => {
      const res = await fetchWithAuth("/dashboard/agent");
      if (!res.ok) throw new Error("Failed to load dashboard");
      return res.json();
    }
  });

  // Agent queue query
  const { data: myTickets, isLoading: isTicketsLoading } = useQuery({
    queryKey: ["tickets", "my"],
    queryFn: async () => {
      const res = await fetchWithAuth("/tickets?scope=my&page_size=10");
      if (!res.ok) throw new Error("Failed to load tickets");
      return res.json();
    }
  });

  // Supervisor dashboard query
  const { data: supervisorDashboard, isLoading: isSupervisorLoading } = useQuery({
    queryKey: ["supervisor-dashboard"],
    queryFn: async () => {
      const res = await fetchWithAuth("/dashboard/supervisor");
      if (!res.ok) throw new Error("Failed to load supervisor dashboard");
      return res.json();
    },
    enabled: ["admin", "supervisor"].includes(user?.role || "") && activeTab === "supervisor"
  });

  // Supervisor CSAT feedback feed query
  const { data: csatFeedbackList = [], isLoading: isFeedbackLoading } = useQuery({
    queryKey: ["csat-feedback"],
    queryFn: async () => {
      const res = await fetchWithAuth("/dashboard/csat-feedback");
      if (!res.ok) throw new Error("Failed to load CSAT feedback");
      return res.json();
    },
    enabled: ["admin", "supervisor"].includes(user?.role || "") && activeTab === "supervisor"
  });

  // Parse data for Recharts BarChart (CSAT distribution)
  const csatChartData = Object.entries(supervisorDashboard?.csat_rating_counts || {}).map(([rating, count]) => ({
    name: `${rating} Star`,
    count: count as number
  }));

  // Parse data for Recharts PieChart (Status breakdown)
  const statusChartData = Object.entries(supervisorDashboard?.tickets_by_status || {}).map(([status, count]) => ({
    name: status.replace("_", " ").toUpperCase(),
    value: count as number
  }));

  const renderAgentView = () => (
    <div className="space-y-6">
      <p className="text-[#6B6560]">Welcome back, {user?.full_name}. Here is your queue.</p>
      
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#5B8DB8]">
          <div className="text-sm text-[#6B6560] mb-2">My Open Tickets</div>
          <div className="text-3xl font-bold text-[#333333]">
            {isDashboardLoading ? "..." : dashboard?.my_open_tickets}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#D4A843]">
          <div className="text-sm text-[#D4A843] font-medium mb-2">Due Soon</div>
          <div className="text-3xl font-bold text-[#333333]">
            {isDashboardLoading ? "..." : dashboard?.tickets_due_soon}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#C0564F]">
          <div className="text-sm text-[#C0564F] font-medium mb-2">Breached SLA</div>
          <div className="text-3xl font-bold text-[#333333]">
            {isDashboardLoading ? "..." : dashboard?.tickets_breached}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#4A9D6E]">
          <div className="text-sm text-[#4A9D6E] font-medium mb-2">Resolved Today</div>
          <div className="text-3xl font-bold text-[#333333]">
            {isDashboardLoading ? "..." : dashboard?.resolved_today}
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm overflow-hidden mt-8">
        <div className="p-5 border-b border-[#E8DFD5] flex justify-between items-center">
          <h2 className="text-lg font-semibold text-[#1A1A1A]">My Queue</h2>
        </div>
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
              {isTicketsLoading ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-[#6B6560]">Loading...</td>
                </tr>
              ) : myTickets?.length === 0 ? (
                <tr>
                  <td colSpan={5} className="px-6 py-4 text-center text-[#C4B5A5]">No open tickets assigned to you.</td>
                </tr>
              ) : (
                myTickets?.map((ticket: any, i: number) => (
                  <tr key={ticket.id} className={`border-b border-[#E8DFD5] hover:bg-[#F5F0EB] transition-colors duration-150 ${i % 2 === 1 ? 'bg-[#FAFAFA]' : ''}`}>
                    <td className="px-6 py-4 font-medium">
                      <Link href={`/tickets/${ticket.id}`} className="text-[#C8956C] hover:text-[#B07D54] hover:underline">
                        {ticket.ticket_number}
                      </Link>
                    </td>
                    <td className="px-6 py-4 text-[#333333]">{ticket.subject}</td>
                    <td className="px-6 py-4 capitalize text-[#6B6560]">{ticket.status.replace("_", " ")}</td>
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
      </div>
    </div>
  );

  const renderSupervisorView = () => (
    <div className="space-y-6">
      <p className="text-[#6B6560]">Team performance, SLA health, and customer satisfaction aggregates.</p>

      {/* Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#5B8DB8]">
          <div className="text-sm text-[#6B6560] mb-2 flex items-center gap-2">
            <Ticket size={16} className="text-[#5B8DB8]" />
            Team Queue Depth
          </div>
          <div className="text-3xl font-bold text-[#333333]">
            {isSupervisorLoading ? "..." : supervisorDashboard?.team_queue_depth}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#D4A843]">
          <div className="text-sm text-[#6B6560] mb-2 flex items-center gap-2">
            <Users size={16} className="text-[#D4A843]" />
            Unassigned Tickets
          </div>
          <div className="text-3xl font-bold text-[#333333]">
            {isSupervisorLoading ? "..." : supervisorDashboard?.unassigned_count}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#C0564F]">
          <div className="text-sm text-[#C0564F] font-medium mb-2 flex items-center gap-2">
            <AlertCircle size={16} />
            SLA Breach Rate
          </div>
          <div className="text-3xl font-bold text-[#333333]">
            {isSupervisorLoading ? "..." : `${supervisorDashboard?.sla_breach_rate_pct}%`}
          </div>
        </div>
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm border-l-4 border-l-[#C8956C]">
          <div className="text-sm text-[#C8956C] font-medium mb-2 flex items-center gap-2">
            <Star size={16} className="fill-[#C8956C]" />
            Average CSAT
          </div>
          <div className="text-3xl font-bold text-[#333333] flex items-baseline gap-2">
            {isSupervisorLoading ? (
              "..."
            ) : supervisorDashboard?.average_csat ? (
              <>
                <span>{supervisorDashboard.average_csat}</span>
                <span className="text-sm text-[#C4B5A5] font-normal">/ 5.0</span>
              </>
            ) : (
              <span className="text-lg text-[#C4B5A5] font-normal">No ratings</span>
            )}
          </div>
        </div>
      </div>

      {/* Charts row */}
      {!isSupervisorLoading && supervisorDashboard && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
          {/* CSAT Distribution Chart */}
          <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm">
            <h3 className="text-[#1A1A1A] font-semibold mb-4 flex items-center gap-2">
              <BarChart3 size={18} className="text-[#C8956C]" />
              CSAT Rating Distribution
            </h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={csatChartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#E8DFD5" />
                  <XAxis dataKey="name" stroke="#6B6560" fontSize={12} />
                  <YAxis stroke="#6B6560" fontSize={12} allowDecimals={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E8DFD5", borderRadius: "12px" }}
                    labelStyle={{ color: "#1A1A1A" }}
                    itemStyle={{ color: "#C8956C" }}
                  />
                  <Bar dataKey="count" fill="#C8956C" radius={[6, 6, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Status Breakdown Chart */}
          <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm">
            <h3 className="text-[#1A1A1A] font-semibold mb-4 flex items-center gap-2">
              <CheckCircle size={18} className="text-[#4A9D6E]" />
              Queue Breakdown by Status
            </h3>
            <div className="h-64 w-full flex flex-col md:flex-row items-center justify-around">
              <div className="h-48 w-48">
                <ResponsiveContainer width="100%" height="100%">
                  <PieChart>
                    <Pie
                      data={statusChartData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={4}
                      dataKey="value"
                    >
                      {statusChartData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip 
                      contentStyle={{ backgroundColor: "#FFFFFF", borderColor: "#E8DFD5", borderRadius: "12px" }}
                      itemStyle={{ color: "#333333" }}
                    />
                  </PieChart>
                </ResponsiveContainer>
              </div>
              <div className="space-y-2 text-sm max-h-56 overflow-y-auto pr-2">
                {statusChartData.map((item, index) => (
                  <div key={item.name} className="flex items-center gap-2">
                    <div className="w-3 h-3 rounded-full" style={{ backgroundColor: COLORS[index % COLORS.length] }} />
                    <span className="text-[#333333] font-semibold">{item.value}</span>
                    <span className="text-[#6B6560] text-xs capitalize">{item.name.toLowerCase()}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* CSAT Customer Comments Feed */}
      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 mt-6">
        <h3 className="text-[#1A1A1A] font-semibold mb-4 flex items-center gap-2">
          <MessageSquare size={18} className="text-[#C8956C]" />
          Recent Customer CSAT Feedback
        </h3>
        
        <div className="space-y-4">
          {isFeedbackLoading ? (
            <div className="text-[#C4B5A5] italic text-sm text-center py-4">Loading comments...</div>
          ) : csatFeedbackList.length === 0 ? (
            <div className="text-[#C4B5A5] italic text-sm text-center py-4">No customer satisfaction comments recorded yet.</div>
          ) : (
            csatFeedbackList.map((feedback: any) => (
              <div key={feedback.id} className="p-4 bg-[#FAFAFA] border border-[#E8DFD5] rounded-xl space-y-2">
                <div className="flex justify-between items-center text-xs">
                  <span className="font-semibold text-[#333333] flex items-center gap-2">
                    <Link href={`/tickets/${feedback.id}`} className="text-[#C8956C] hover:underline">
                      {feedback.ticket_number}
                    </Link>
                    <span className="text-[#C4B5A5]">•</span>
                    <span className="capitalize">{feedback.category}</span>
                  </span>
                  <span className="text-[#6B6560]">
                    {format(new Date(feedback.updated_at), "PPp")}
                  </span>
                </div>
                
                <div className="flex items-center gap-1">
                  {[1, 2, 3, 4, 5].map((star) => (
                    <Star 
                      key={star} 
                      className={`w-4 h-4 ${star <= (feedback.csat_rating || 0) ? "text-[#C8956C] fill-[#C8956C]" : "text-[#E8DFD5]"}`} 
                    />
                  ))}
                  <span className="text-[#333333] text-xs font-semibold ml-2">({feedback.csat_rating}.0)</span>
                </div>
                
                {feedback.csat_feedback && (
                  <p className="text-sm text-[#6B6560] italic border-l-2 border-[#C8956C] pl-3">
                    "{feedback.csat_feedback}"
                  </p>
                )}
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center gap-4">
        <div>
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Dashboard</h1>
        </div>
        {/* Tab selection for Admin and Supervisor */}
        {["admin", "supervisor"].includes(user?.role || "") && (
          <div className="flex bg-[#FAFAFA] p-1 rounded-lg border border-[#E8DFD5]">
            <button
              onClick={() => setActiveTab("agent")}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                activeTab === "agent"
                  ? "bg-[#C8956C] text-white shadow-sm"
                  : "text-[#6B6560] hover:text-[#333333]"
              }`}
            >
              Agent View
            </button>
            <button
              onClick={() => setActiveTab("supervisor")}
              className={`px-4 py-1.5 text-sm font-semibold rounded-md transition-all duration-200 ${
                activeTab === "supervisor"
                  ? "bg-[#C8956C] text-white shadow-sm"
                  : "text-[#6B6560] hover:text-[#333333]"
              }`}
            >
              Supervisor View
            </button>
          </div>
        )}
      </div>

      {activeTab === "agent" ? renderAgentView() : renderSupervisorView()}
    </div>
  );
}
