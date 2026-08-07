"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { fetchWithAuth } from "@/lib/api";
import Link from "next/link";
import { useDebounce } from "use-debounce";
import { format } from "date-fns";

export default function KnowledgeBasePage() {
  const [searchTerm, setSearchTerm] = useState("");
  const [debouncedSearch] = useDebounce(searchTerm, 500);

  const { data: articles, isLoading } = useQuery({
    queryKey: ["kb_articles", debouncedSearch],
    queryFn: async () => {
      const params = new URLSearchParams({ page_size: "50" });
      if (debouncedSearch) params.append("q", debouncedSearch);

      const res = await fetchWithAuth(`/kb/articles?${params.toString()}`);
      if (!res.ok) throw new Error("Failed to load articles");
      return res.json();
    }
  });

  const { data: categories } = useQuery({
    queryKey: ["kb_categories"],
    queryFn: async () => {
      const res = await fetchWithAuth("/kb/categories");
      if (!res.ok) throw new Error("Failed to load categories");
      return res.json();
    }
  });

  return (
    <div className="max-w-5xl mx-auto space-y-8 h-full">
      <div className="text-center space-y-4 py-8">
        <h1 className="text-4xl font-bold text-[#1A1A1A]">How can we help?</h1>
        <p className="text-[#6B6560] text-lg">Search the knowledge base for guides, SOPs, and troubleshooting steps.</p>
        <div className="max-w-2xl mx-auto relative mt-6">
          <input
            type="text"
            placeholder="Search articles..."
            className="w-full bg-white border-2 border-[#E8DFD5] text-[#333333] rounded-full px-6 py-4 text-lg placeholder:text-[#C4B5A5] focus:outline-none focus:border-[#C8956C] focus:ring-4 focus:ring-[#C8956C]/15 shadow-sm transition-all duration-200"
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
          />
        </div>
      </div>

      {!debouncedSearch && categories && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {categories.map((cat: any) => (
            <div key={cat.id} className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm hover:shadow-md hover:border-[#C8956C]/50 transition-all duration-200 cursor-pointer text-center">
              <h3 className="font-bold text-[#1A1A1A] mb-2">{cat.name}</h3>
              <p className="text-xs text-[#6B6560]">{cat.description}</p>
            </div>
          ))}
        </div>
      )}

      <div>
        <h2 className="text-xl font-bold text-[#1A1A1A] mb-4">
          {debouncedSearch ? "Search Results" : "Latest Articles"}
        </h2>
        {isLoading ? (
          <div className="text-[#6B6560]">Loading articles...</div>
        ) : articles?.length === 0 ? (
          <div className="text-[#C4B5A5]">No articles found matching your query.</div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {articles?.map((article: any) => (
              <Link href={`/kb/${article.id}`} key={article.id}>
                <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm hover:shadow-md hover:border-[#C8956C]/50 transition-all duration-200 h-full flex flex-col">
                  <h3 className="text-lg font-bold text-[#C8956C] mb-2">{article.title}</h3>
                  <p className="text-[#6B6560] text-sm line-clamp-2 mb-4 flex-1">
                    {article.body.replace(/[#*`>]/g, '').substring(0, 150)}...
                  </p>
                  <div className="flex justify-between items-center text-xs text-[#C4B5A5] mt-auto pt-4 border-t border-[#E8DFD5]">
                    <div className="flex gap-2">
                      {article.tags?.slice(0,2).map((tag: string) => (
                        <span key={tag} className="bg-[#FAFAFA] px-2 py-1 rounded-md text-[#6B6560] border border-[#E8DFD5]">#{tag}</span>
                      ))}
                    </div>
                    <span>{article.view_count} views • {format(new Date(article.updated_at), "MMM d")}</span>
                  </div>
                </div>
              </Link>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
