"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";

export default function PlansPage() {
  const { data: plans, isLoading } = useQuery({
    queryKey: ["plans"],
    queryFn: async () => {
      const res = await fetchWithAuth("/plans");
      if (!res.ok) throw new Error("Failed to load plans");
      return res.json();
    }
  });

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Service Plans</h1>
        <button className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]">
          Add New Plan
        </button>
      </div>

      {isLoading ? (
        <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-8 text-center text-[#6B6560]">
          Loading plans...
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {plans?.map((plan: any) => (
            <div key={plan.id} className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm flex flex-col overflow-hidden hover:shadow-md hover:border-[#C8956C]/50 transition-all duration-200">
              <div className="p-6 border-b border-[#E8DFD5] bg-[#FAFAFA]">
                <div className="flex justify-between items-start mb-2">
                  <h3 className="text-xl font-bold text-[#1A1A1A]">{plan.name}</h3>
                  <span className="px-2.5 py-1 bg-[#F7EDE3] text-[#C8956C] rounded-full text-xs uppercase font-bold tracking-wider">{plan.plan_type}</span>
                </div>
                <p className="text-[#6B6560] text-sm h-10">{plan.description}</p>
                <div className="mt-6 flex items-baseline gap-1">
                  <span className="text-4xl font-bold text-[#C8956C]">${plan.monthly_price}</span>
                  <span className="text-[#6B6560]">/mo</span>
                </div>
              </div>
              <div className="p-6 flex-1 flex flex-col">
                <div className="space-y-4 flex-1">
                  {plan.speed_mbps && (
                    <div className="flex items-center gap-3 text-[#333333]">
                      <span className="text-[#4A9D6E]">✓</span>
                      <span>Up to <strong className="text-[#1A1A1A]">{plan.speed_mbps} Mbps</strong></span>
                    </div>
                  )}
                  {plan.data_cap_gb ? (
                    <div className="flex items-center gap-3 text-[#333333]">
                      <span className="text-[#4A9D6E]">✓</span>
                      <span><strong className="text-[#1A1A1A]">{plan.data_cap_gb} GB</strong> Data Cap</span>
                    </div>
                  ) : (
                    <div className="flex items-center gap-3 text-[#333333]">
                      <span className="text-[#4A9D6E]">✓</span>
                      <span><strong>Unlimited</strong> Data</span>
                    </div>
                  )}
                  {plan.voice_minutes && (
                    <div className="flex items-center gap-3 text-[#333333]">
                      <span className="text-[#4A9D6E]">✓</span>
                      <span><strong className="text-[#1A1A1A]">{plan.voice_minutes}</strong> Voice Minutes</span>
                    </div>
                  )}
                  <div className="flex items-center gap-3 text-[#333333]">
                    <span className="text-[#4A9D6E]">✓</span>
                    <span>{plan.contract_months}-month contract</span>
                  </div>
                </div>
                <button className="mt-8 w-full py-2.5 bg-white border border-[#E8DFD5] hover:bg-[#F5F0EB] text-[#333333] rounded-lg font-semibold transition-colors duration-200">
                  Edit Plan
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
