"use client";

import { useAuth } from "@/lib/auth";

export default function UsersPage() {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return <div className="text-red-500 p-8">Unauthorized. Admin access only.</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex justify-between items-center">
        <h1 className="text-3xl font-bold text-white">Manage Users</h1>
        <button className="bg-indigo-600 hover:bg-indigo-700 text-white px-4 py-2 rounded font-semibold transition-colors">
          Invite User
        </button>
      </div>
      <div className="bg-slate-800 rounded-lg border border-slate-700 p-8 text-center text-slate-400">
        User table with role management and password reset actions will render here.
      </div>
    </div>
  );
}
