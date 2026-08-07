"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { API_BASE, fetchWithAuth } from "@/lib/api";

export default function ChangePasswordPage() {
  const router = useRouter();
  const { logout } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(false);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    if (form.newPassword !== form.confirmPassword) {
      setError("New passwords do not match.");
      setLoading(false);
      return;
    }

    try {
      const res = await fetchWithAuth("/auth/change-password", {
        method: "POST",
        body: JSON.stringify({
          current_password: form.currentPassword,
          new_password: form.newPassword
        })
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Failed to update password.");
      }

      setSuccess(true);
      setTimeout(() => {
        // Log out so they can log in with their new password
        logout();
      }, 2000);
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F0EB]">
      <div className="p-8 bg-white rounded-2xl shadow-lg w-[420px] space-y-5 border border-[#E8DFD5]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Change Password</h1>
          <div className="w-8 h-0.5 bg-[#C8956C] mx-auto mt-2 rounded-full" />
        </div>
        <p className="text-sm text-[#6B6560] text-center">
          You must change your password before continuing, as requested by the administrator.
        </p>

        {error && <div className="text-[#C0564F] text-sm text-center bg-red-50 p-2 rounded-lg">{error}</div>}
        {success && (
          <div className="text-[#4A9D6E] text-sm text-center font-semibold bg-green-50 p-2 rounded-lg">
            Password updated successfully! Logging you out to sign in again...
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm font-medium text-[#333333] block mb-1.5">Temporary/Current Password</label>
            <input 
              type="password" 
              required
              className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
              value={form.currentPassword}
              onChange={e => setForm({...form, currentPassword: e.target.value})}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#333333] block mb-1.5">New Password</label>
            <input 
              type="password" 
              required
              className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
              value={form.newPassword}
              onChange={e => setForm({...form, newPassword: e.target.value})}
            />
          </div>

          <div>
            <label className="text-sm font-medium text-[#333333] block mb-1.5">Confirm New Password</label>
            <input 
              type="password" 
              required
              className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
              value={form.confirmPassword}
              onChange={e => setForm({...form, confirmPassword: e.target.value})}
            />
          </div>

          <button 
            type="submit" 
            disabled={loading || success}
            className="w-full bg-[#C8956C] hover:bg-[#B07D54] disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 active:scale-[0.98]"
          >
            {loading ? "Updating..." : "Update Password"}
          </button>
        </form>
      </div>
    </div>
  );
}
