"use client";

import { useAuth } from "@/lib/auth";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import { useState } from "react";
import { format } from "date-fns";
import { Star } from "lucide-react";

interface KbArticle {
  id: number;
  title: string;
  slug: string;
  category_id: number | null;
  body: string | null;
  tags: string[] | null;
  status: string;
  author_id: number | null;
  view_count: number;
  created_at: string;
  updated_at: string;
}

interface TicketComment {
  id: number;
  ticket_id: number;
  author_id: number | null;
  body: string;
  is_internal: boolean;
  created_at: string;
}

export default function TicketDetailPage({ params }: { params: { id: string } }) {
  const { user } = useAuth();
  const queryClient = useQueryClient();
  const [commentBody, setCommentBody] = useState("");
  const [isInternal, setIsInternal] = useState(false);
  const [selectedArticle, setSelectedArticle] = useState<KbArticle | null>(null);
  
  const [showCsatModal, setShowCsatModal] = useState(false);
  const [csatRating, setCsatRating] = useState(5);
  const [csatFeedback, setCsatFeedback] = useState("");
  const [pendingStatus, setPendingStatus] = useState<"resolved" | "closed" | null>(null);

  // 1. Fetch ticket details
  const { data: ticket, isLoading: isTicketLoading } = useQuery({
    queryKey: ["tickets", params.id],
    queryFn: async () => {
      const res = await fetchWithAuth(`/tickets/${params.id}`);
      if (!res.ok) throw new Error("Failed to load ticket");
      return res.json();
    }
  });

  // 2. Fetch ticket comments
  const { data: comments = [], isLoading: isCommentsLoading } = useQuery<TicketComment[]>({
    queryKey: ["tickets", params.id, "comments"],
    queryFn: async () => {
      const res = await fetchWithAuth(`/tickets/${params.id}/comments`);
      if (!res.ok) throw new Error("Failed to load comments");
      return res.json();
    }
  });

  // 3. Fetch suggested KB articles
  const { data: suggestedKb = [], isLoading: isKbLoading } = useQuery<KbArticle[]>({
    queryKey: ["tickets", params.id, "suggested-kb"],
    queryFn: async () => {
      const res = await fetchWithAuth(`/tickets/${params.id}/suggested-kb`);
      if (!res.ok) throw new Error("Failed to load suggested articles");
      return res.json();
    }
  });

  // 4. Claim ticket mutation
  const claimTicketMutation = useMutation({
    mutationFn: async () => {
      const res = await fetchWithAuth(`/tickets/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify({ assigned_agent_id: user?.id, status: "in_progress" })
      });
      if (!res.ok) throw new Error("Failed to claim ticket");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets", params.id] });
    }
  });

  // Update ticket mutation (for status changes & CSAT submission)
  const updateTicketMutation = useMutation({
    mutationFn: async (payload: { status?: string; csat_rating?: number; csat_feedback?: string }) => {
      const res = await fetchWithAuth(`/tickets/${params.id}`, {
        method: "PATCH",
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to update ticket");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets", params.id] });
      queryClient.invalidateQueries({ queryKey: ["tickets"] });
    }
  });

  // 5. Add comment mutation
  const addCommentMutation = useMutation({
    mutationFn: async (payload: { body: string; is_internal: boolean }) => {
      const res = await fetchWithAuth(`/tickets/${params.id}/comments`, {
        method: "POST",
        body: JSON.stringify(payload)
      });
      if (!res.ok) throw new Error("Failed to add comment");
      return res.json();
    },
    onSuccess: () => {
      setCommentBody("");
      setIsInternal(false);
      queryClient.invalidateQueries({ queryKey: ["tickets", params.id, "comments"] });
    }
  });

  // 6. Link KB Article mutation (posts a link comment to the ticket)
  const linkArticleMutation = useMutation({
    mutationFn: async (article: KbArticle) => {
      const res = await fetchWithAuth(`/tickets/${params.id}/comments`, {
        method: "POST",
        body: JSON.stringify({
          body: `Linked KB Article: [${article.title}](/kb/${article.id})`,
          is_internal: false
        })
      });
      if (!res.ok) throw new Error("Failed to link article");
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["tickets", params.id, "comments"] });
    }
  });

  if (isTicketLoading) return <div className="p-8 text-[#6B6560]">Loading ticket...</div>;
  if (!ticket) return <div className="p-8 text-[#6B6560]">Ticket not found.</div>;

  return (
    <div className="flex gap-6 h-full">
      <div className="flex-1 flex flex-col space-y-6">
        {/* Ticket Header */}
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 flex justify-between items-start">
          <div>
            <h1 className="text-2xl font-bold text-[#1A1A1A] mb-2">{ticket.subject}</h1>
            <div className="flex gap-3 text-sm text-[#6B6560] items-center flex-wrap">
              <span className="bg-[#FAFAFA] text-[#333333] px-2.5 py-1 rounded-lg border border-[#E8DFD5] font-medium">{ticket.ticket_number}</span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                ticket.status === 'open' ? 'bg-blue-50 text-[#5B8DB8] border border-blue-200' :
                ticket.status === 'in_progress' ? 'bg-amber-50 text-[#D4A843] border border-amber-200' :
                ticket.status === 'resolved' || ticket.status === 'closed' ? 'bg-green-50 text-[#4A9D6E] border border-green-200' :
                'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
              }`}>
                {ticket.status.replace("_", " ")}
              </span>
              <span className={`px-2.5 py-1 rounded-full text-xs font-medium ${
                ticket.priority === 'critical' ? 'bg-red-50 text-[#C0564F] border border-red-200' :
                ticket.priority === 'high' ? 'bg-orange-50 text-orange-600 border border-orange-200' :
                ticket.priority === 'medium' ? 'bg-blue-50 text-[#5B8DB8] border border-blue-200' :
                'bg-[#FAFAFA] text-[#6B6560] border border-[#E8DFD5]'
              }`}>{ticket.priority}</span>
              <span className="capitalize">Category: {ticket.category}</span>
            </div>
          </div>
          <div className="text-right">
             <div className="text-sm font-medium text-[#6B6560] mb-1">SLA Resolution Due</div>
             <div className={`text-lg font-bold ${ticket.sla_breached ? 'text-[#C0564F]' : 'text-[#4A9D6E]'}`}>
                {ticket.sla_resolution_due ? format(new Date(ticket.sla_resolution_due), "PPp") : "N/A"}
             </div>
          </div>
        </div>

        {/* Timeline & Reply Form */}
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 flex-1 overflow-auto flex flex-col">
          <div className="mb-6">
            <h3 className="text-[#1A1A1A] font-semibold mb-2">Description</h3>
            <p className="text-[#333333] whitespace-pre-wrap">{ticket.description}</p>
          </div>
          
          <hr className="border-[#E8DFD5] my-4" />
          <h3 className="text-[#1A1A1A] font-semibold mb-4">Timeline & History</h3>
          
          <div className="flex-1 space-y-4 mb-6 max-h-[300px] overflow-y-auto pr-2">
             {isCommentsLoading ? (
               <div className="text-[#C4B5A5] italic text-sm text-center">Loading timeline...</div>
             ) : comments.length === 0 ? (
               <div className="text-[#C4B5A5] italic text-sm text-center">No comments or activity logged.</div>
             ) : (
               comments.map((comment) => (
                 <div 
                   key={comment.id} 
                   className={`p-4 rounded-xl border ${
                     comment.is_internal 
                       ? "bg-amber-50/50 border-[#D4A843]/30 text-[#333333]" 
                       : "bg-[#FAFAFA] border-[#E8DFD5] text-[#333333]"
                   }`}
                 >
                   <div className="flex justify-between items-center text-xs text-[#6B6560] mb-2">
                     <span className="font-semibold text-[#333333]">
                       {comment.author_id === user?.id ? "You" : `Agent #${comment.author_id}`}
                       {comment.is_internal && <span className="ml-2 text-[#D4A843] uppercase font-bold text-[10px]">Internal Note</span>}
                     </span>
                     <span>{format(new Date(comment.created_at), "PPp")}</span>
                   </div>
                   <p className="text-sm whitespace-pre-wrap">{comment.body}</p>
                 </div>
               ))
             )}
          </div>
          
          <div className="bg-[#FAFAFA] p-4 rounded-xl border border-[#E8DFD5] mt-auto">
            <textarea 
               className="w-full bg-white text-[#333333] border border-[#E8DFD5] rounded-lg p-3 min-h-[100px] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200"
               placeholder="Type your reply or internal note here..."
               value={commentBody}
               onChange={e => setCommentBody(e.target.value)}
            />
            <div className="flex justify-between items-center mt-3">
              <label className="flex items-center text-[#6B6560] text-sm gap-2">
                <input 
                  type="checkbox" 
                  checked={isInternal} 
                  onChange={e => setIsInternal(e.target.checked)} 
                  className="rounded border-[#E8DFD5] bg-white text-[#C8956C] focus:ring-[#C8956C]" 
                />
                Internal Note (hidden from customer)
              </label>
              <button 
                 className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-6 py-2 rounded-lg font-semibold transition-colors duration-200 disabled:opacity-50 active:scale-[0.98]"
                 onClick={() => addCommentMutation.mutate({ body: commentBody, is_internal: isInternal })}
                 disabled={!commentBody.trim() || addCommentMutation.isPending}
              >
                {addCommentMutation.isPending ? "Submitting..." : "Submit"}
              </button>
            </div>
          </div>
        </div>
      </div>
      
      {/* Right Rail */}
      <div className="w-80 space-y-6">
        {/* Ticket Details Panel */}
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6">
           <h3 className="text-[#1A1A1A] font-semibold mb-4">Ticket Details</h3>
           <div className="space-y-4 text-sm">
              <div>
                <div className="text-[#C4B5A5] mb-1">Customer ID</div>
                <div className="text-[#333333] font-medium">{ticket.customer_id}</div>
              </div>
              <div>
                <div className="text-[#C4B5A5] mb-1">Assigned To</div>
                <div className="text-[#333333] font-medium flex items-center justify-between">
                  <span>{ticket.assigned_agent_id ? `Agent ${ticket.assigned_agent_id}` : "Unassigned"}</span>
                  {!ticket.assigned_agent_id && (
                     <button 
                       className="text-[#C8956C] hover:text-[#B07D54] text-xs font-semibold"
                       onClick={() => claimTicketMutation.mutate()}
                       disabled={claimTicketMutation.isPending}
                     >
                       {claimTicketMutation.isPending ? "Claiming..." : "Claim Ticket"}
                     </button>
                  )}
                </div>
              </div>
              <div>
                <div className="text-[#C4B5A5] mb-1">Created At</div>
                <div className="text-[#333333] font-medium">{format(new Date(ticket.created_at), "PPp")}</div>
              </div>
            </div>
         </div>

        {/* Quick Actions Panel */}
        {ticket.status !== "closed" && ticket.status !== "resolved" && (
          <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 space-y-3">
             <h3 className="text-[#1A1A1A] font-semibold mb-2">Actions</h3>
             <div className="flex flex-col gap-2">
               {ticket.assigned_agent_id !== user?.id ? (
                 <button 
                   className="w-full bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] py-2.5 rounded-lg font-semibold text-sm transition-colors duration-200"
                   onClick={() => claimTicketMutation.mutate()}
                   disabled={claimTicketMutation.isPending}
                 >
                   Claim Ticket
                 </button>
               ) : (
                 <>
                   <button 
                     className="w-full bg-[#4A9D6E] hover:bg-[#3D8A5E] text-white py-2.5 rounded-lg font-semibold text-sm transition-colors duration-200 active:scale-[0.98]"
                     onClick={() => {
                       setPendingStatus("resolved");
                       setCsatRating(5);
                       setCsatFeedback("");
                       setShowCsatModal(true);
                     }}
                   >
                     Resolve Ticket
                   </button>
                   <button 
                     className="w-full bg-[#C0564F] hover:bg-[#A84A44] text-white py-2.5 rounded-lg font-semibold text-sm transition-colors duration-200 active:scale-[0.98]"
                     onClick={() => {
                       setPendingStatus("closed");
                       setCsatRating(5);
                       setCsatFeedback("");
                       setShowCsatModal(true);
                     }}
                   >
                     Close Ticket
                   </button>
                 </>
               )}
             </div>
          </div>
        )}

        {/* CSAT Rating Panel */}
        {ticket.csat_rating && (
          <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 border-l-4 border-l-[#C8956C] space-y-3">
             <h3 className="text-[#1A1A1A] font-semibold flex items-center gap-2">
               <Star className="text-[#C8956C] fill-[#C8956C]" size={18} />
               Customer Satisfaction
             </h3>
             <div className="space-y-3">
               <div className="flex items-center gap-1">
                 {[1, 2, 3, 4, 5].map((star) => (
                   <Star 
                     key={star} 
                     className={`w-5 h-5 ${star <= (ticket.csat_rating || 0) ? "text-[#C8956C] fill-[#C8956C]" : "text-[#E8DFD5]"}`} 
                   />
                 ))}
                 <span className="text-[#333333] font-bold ml-2">{ticket.csat_rating}.0 / 5.0</span>
               </div>
               {ticket.csat_feedback && (
                 <p className="text-sm text-[#6B6560] bg-[#FAFAFA] p-3 rounded-lg border border-[#E8DFD5] italic">
                   "{ticket.csat_feedback}"
                 </p>
               )}
             </div>
          </div>
        )}

         {/* Suggested KB Articles Panel */}
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-6 flex flex-col">
          <h3 className="text-[#1A1A1A] font-semibold mb-3">Suggested Articles</h3>
          {isKbLoading ? (
            <div className="text-[#C4B5A5] italic text-sm">Loading suggestions...</div>
          ) : suggestedKb.length === 0 ? (
            <div className="text-[#C4B5A5] italic text-sm">No suggested articles found.</div>
          ) : (
            <div className="space-y-3">
              {suggestedKb.map(article => (
                <div key={article.id} className="p-3 bg-[#FAFAFA] border border-[#E8DFD5] rounded-xl space-y-2">
                  <div 
                    className="text-[#C8956C] hover:text-[#B07D54] font-medium text-sm cursor-pointer hover:underline"
                    onClick={() => setSelectedArticle(article)}
                  >
                    {article.title}
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-[10px] bg-white text-[#6B6560] px-2 py-0.5 rounded-md uppercase font-semibold border border-[#E8DFD5]">
                      KB Article
                    </span>
                    <button 
                      className="text-xs text-[#C8956C] hover:text-[#B07D54] font-semibold"
                      onClick={() => linkArticleMutation.mutate(article)}
                    >
                      Link Article
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>

      {/* Suggested Article Detail Modal */}
      {selectedArticle && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-[#E8DFD5] rounded-2xl max-w-2xl w-full p-6 space-y-4 max-h-[80vh] overflow-y-auto relative shadow-xl">
            <button 
              className="absolute top-4 right-4 text-[#C4B5A5] hover:text-[#333333] text-xl font-bold transition-colors"
              onClick={() => setSelectedArticle(null)}
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-[#1A1A1A] pr-6">{selectedArticle.title}</h2>
            <div className="text-[#333333] text-sm whitespace-pre-wrap leading-relaxed border-t border-b border-[#E8DFD5] py-4 my-2">
              {selectedArticle.body}
            </div>
            <div className="flex justify-end pt-2 gap-2">
              <button
                className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-4 py-2 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]"
                onClick={() => {
                  linkArticleMutation.mutate(selectedArticle);
                  setSelectedArticle(null);
                }}
              >
                Link to Ticket
              </button>
              <button
                className="bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] px-4 py-2 rounded-lg font-semibold transition-colors duration-200"
                onClick={() => setSelectedArticle(null)}
              >
                Close
              </button>
            </div>
          </div>
        </div>
      )}

      {/* CSAT Modal */}
      {showCsatModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#1A1A1A]/40 backdrop-blur-sm p-4">
          <div className="bg-white border border-[#E8DFD5] rounded-2xl max-w-md w-full p-6 space-y-4 relative shadow-xl">
            <button 
              className="absolute top-4 right-4 text-[#C4B5A5] hover:text-[#333333] text-xl font-bold transition-colors"
              onClick={() => setShowCsatModal(false)}
            >
              ✕
            </button>
            <h2 className="text-xl font-bold text-[#1A1A1A]">Customer Satisfaction Survey</h2>
            <p className="text-sm text-[#6B6560]">
              Please collect the customer's satisfaction rating before marking the ticket as <span className="capitalize font-semibold text-[#333333]">{pendingStatus}</span>.
            </p>
            
            <div className="flex flex-col items-center py-4 space-y-2">
              <div className="flex gap-2">
                {[1, 2, 3, 4, 5].map((star) => (
                  <button
                    key={star}
                    type="button"
                    className="transition-transform active:scale-95 hover:scale-110"
                    onClick={() => setCsatRating(star)}
                  >
                    <Star 
                      className={`w-10 h-10 ${star <= csatRating ? "text-[#C8956C] fill-[#C8956C]" : "text-[#E8DFD5]"}`} 
                    />
                  </button>
                ))}
              </div>
              <span className="text-sm font-semibold text-[#333333]">
                {csatRating === 5 ? "Excellent (5/5)" :
                 csatRating === 4 ? "Very Good (4/5)" :
                 csatRating === 3 ? "Good (3/5)" :
                 csatRating === 2 ? "Fair (2/5)" :
                 "Poor (1/5)"}
              </span>
            </div>

            <div className="space-y-1">
              <label className="text-xs font-semibold text-[#6B6560] uppercase">Customer Feedback (Optional)</label>
              <textarea 
                className="w-full bg-white text-[#333333] border border-[#E8DFD5] rounded-lg p-3 min-h-[80px] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200 text-sm"
                placeholder="E.g., Customer was pleased with quick resolution..."
                value={csatFeedback}
                onChange={e => setCsatFeedback(e.target.value)}
              />
            </div>

            <div className="flex justify-end gap-3 pt-2">
              <button
                className="bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] px-4 py-2 rounded-lg font-semibold text-sm transition-colors duration-200"
                onClick={() => setShowCsatModal(false)}
              >
                Cancel
              </button>
              <button
                className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2 rounded-lg font-semibold text-sm transition-colors duration-200 flex items-center gap-2 active:scale-[0.98]"
                onClick={() => {
                  updateTicketMutation.mutate({
                    status: pendingStatus || undefined,
                    csat_rating: csatRating,
                    csat_feedback: csatFeedback || undefined
                  }, {
                    onSuccess: () => {
                      setShowCsatModal(false);
                    }
                  });
                }}
                disabled={updateTicketMutation.isPending}
              >
                {updateTicketMutation.isPending ? "Submitting..." : "Submit & Update"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
