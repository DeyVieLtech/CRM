"use client";

import { useAuth } from "@/lib/auth";
import { useRouter, usePathname } from "next/navigation";
import { useEffect } from "react";
import Link from "next/link";
import { LayoutDashboard, Ticket, Users, FileText, CreditCard, BookOpen, LogOut, Search, UserCog } from "lucide-react";

const navItems = [
  { href: "/", label: "Dashboard", icon: LayoutDashboard },
  { href: "/tickets", label: "Tickets", icon: Ticket },
  { href: "/customers", label: "Customers", icon: Users },
  { href: "/billing", label: "Billing", icon: CreditCard },
  { href: "/plans", label: "Plans & Addons", icon: FileText },
  { href: "/kb", label: "Knowledge Base", icon: BookOpen },
];

export default function AppLayout({ children }: { children: React.ReactNode }) {
  const { user, loading, logout } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading && !user) {
      router.push("/login");
    }
    if (user?.must_change_password) {
      router.push("/change-password");
    }
  }, [user, loading, router]);

  if (loading || !user) return (
    <div className="min-h-screen bg-[#F5F0EB] flex items-center justify-center text-[#6B6560]">
      <div className="flex flex-col items-center gap-3">
        <div className="w-8 h-8 rounded-full border-2 border-[#C8956C] border-t-transparent animate-spin" />
        <span className="text-sm font-medium">Loading...</span>
      </div>
    </div>
  );

  const isActive = (href: string) => {
    if (href === "/") return pathname === "/";
    return pathname.startsWith(href);
  };

  return (
    <div className="flex h-screen bg-[#F5F0EB] text-[#333333]">
      {/* Sidebar */}
      <aside className="w-[260px] bg-[#FAFAFA] border-r border-[#E8DFD5] flex flex-col">
        <div className="p-6 border-b border-[#E8DFD5]">
          <h1 className="text-lg font-bold text-[#1A1A1A] tracking-tight">DeyVieLtech CRM</h1>
          <div className="w-8 h-0.5 bg-[#C8956C] mt-1.5 rounded-full" />
        </div>
        <nav className="flex-1 p-4 space-y-1">
          {navItems.map(({ href, label, icon: Icon }) => (
            <Link
              key={href}
              href={href}
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive(href)
                  ? "text-[#C8956C] bg-[#F7EDE3] border-l-[3px] border-l-[#C8956C] pl-[9px]"
                  : "text-[#6B6560] hover:text-[#333333] hover:bg-[#F5F0EB]"
              }`}
            >
              <Icon size={18} className={isActive(href) ? "text-[#C8956C]" : "text-[#C4B5A5]"} />
              {label}
            </Link>
          ))}
          {user.role === "admin" && (
            <Link
              href="/users"
              className={`flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-200 ${
                isActive("/users")
                  ? "text-[#C8956C] bg-[#F7EDE3] border-l-[3px] border-l-[#C8956C] pl-[9px]"
                  : "text-[#6B6560] hover:text-[#333333] hover:bg-[#F5F0EB]"
              }`}
            >
              <UserCog size={18} className={isActive("/users") ? "text-[#C8956C]" : "text-[#C4B5A5]"} />
              Manage Users
            </Link>
          )}
        </nav>
        <div className="p-4 border-t border-[#E8DFD5] flex items-center justify-between">
          <Link href="/profile" className="group cursor-pointer">
            <div className="font-semibold text-sm text-[#333333] group-hover:text-[#C8956C] transition-colors">{user.full_name}</div>
            <div className="text-xs text-[#C4B5A5] capitalize">{user.role}</div>
          </Link>
          <button onClick={logout} className="text-[#C4B5A5] hover:text-[#C0564F] transition-colors" title="Log Out">
            <LogOut size={18} />
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 border-b border-[#E8DFD5] bg-white flex items-center px-8">
          <div className="flex-1">
            <div className="relative w-96">
              <Search className="absolute left-3.5 top-2.5 text-[#C4B5A5]" size={16} />
              <input 
                type="text" 
                placeholder="Search customers, tickets..." 
                className="w-full bg-white border border-[#E8DFD5] rounded-full py-2 pl-10 pr-4 text-sm text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200"
              />
            </div>
          </div>
        </header>
        <div className="flex-1 overflow-auto p-8 animate-page-in">
          {children}
        </div>
      </main>
    </div>
  );
}
