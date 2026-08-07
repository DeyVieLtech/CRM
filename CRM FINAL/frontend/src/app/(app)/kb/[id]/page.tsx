"use client";

import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { format } from "date-fns";

export default function ArticleReadingPage({ params }: { params: { id: string } }) {
  const { data: article, isLoading } = useQuery({
    queryKey: ["kb_article", params.id],
    queryFn: async () => {
      const res = await fetchWithAuth(`/kb/articles/${params.id}`);
      if (!res.ok) throw new Error("Failed to load article");
      return res.json();
    }
  });

  if (isLoading) {
    return <div className="max-w-4xl mx-auto py-8 text-[#6B6560]">Loading article...</div>;
  }

  if (!article) {
    return <div className="max-w-4xl mx-auto py-8 text-[#6B6560]">Article not found.</div>;
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 h-full py-8">
      <Link href="/kb" className="text-[#C8956C] hover:text-[#B07D54] hover:underline mb-8 inline-block font-medium">
        ← Back to Knowledge Base
      </Link>

      <div className="bg-white p-10 rounded-xl border border-[#E8DFD5] shadow-sm">
        <h1 className="text-4xl font-bold text-[#1A1A1A] mb-6">{article.title}</h1>
        
        <div className="flex items-center gap-6 text-sm text-[#6B6560] border-b border-[#E8DFD5] pb-6 mb-8">
          <div>
            <span className="font-semibold text-[#333333]">Last updated:</span> {format(new Date(article.updated_at), "PPP")}
          </div>
          <div>
            <span className="font-semibold text-[#333333]">Views:</span> {article.view_count}
          </div>
          <div className="flex gap-2">
            {article.tags?.map((tag: string) => (
              <span key={tag} className="bg-[#FAFAFA] px-2 py-0.5 rounded-md border border-[#E8DFD5] text-[#6B6560]">#{tag}</span>
            ))}
          </div>
        </div>

        <div className="prose max-w-none">
           {/* In a real app we would use a markdown parser like ReactMarkdown here */}
           <div className="whitespace-pre-wrap text-[#333333] leading-relaxed text-lg">
             {article.body}
           </div>
        </div>
      </div>
    </div>
  );
}
