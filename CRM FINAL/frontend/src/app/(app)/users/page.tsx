"use client";

import { useAuth } from "@/lib/auth";

export default function UsersPage() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return <div className="text-[#C0564F] p-8 bg-red-50 rounded-xl border border-red-200">Unauthorized. Admin access only.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-2xl font-bold text-[#1A1A1A]">Manage Users</h1>
        <button className="bg-[#C8956C] hover:bg-[#B07D54] text-white px-5 py-2.5 rounded-lg font-semibold transition-colors duration-200 active:scale-[0.98]">
          Invite User
        </button>
      </div>
      <div className="bg-white rounded-xl border border-[#E8DFD5] shadow-sm p-8 text-center text-[#C4B5A5]">
        User table with role management and password reset actions will render here.
      </div>
    </div>
  );
}
