"use client";

import { useState } from "react";
import { useAuth } from "@/lib/auth";
import { fetchWithAuth } from "@/lib/api";

export default function ProfilePage() {
  const { user } = useAuth();
  const [form, setForm] = useState({ currentPassword: "", newPassword: "", confirmPassword: "" });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");
  const [loading, setLoading] = useState(false);

  const handlePasswordChange = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setSuccess("");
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
        throw new Error(err.error?.message || "Failed to change password.");
      }

      setSuccess("Password updated successfully!");
      setForm({ currentPassword: "", newPassword: "", confirmPassword: "" });
    } catch (err: any) {
      setError(err.message);
    } finally {
      setLoading(false);
    }
  };

  if (!user) return <div className="text-[#6B6560]">Loading profile...</div>;

  return (
    <div className="space-y-6 max-w-4xl">
      <h1 className="text-2xl font-bold text-[#1A1A1A]">My Profile</h1>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Profile Info Card */}
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm space-y-4">
          <h2 className="text-xl font-semibold text-[#1A1A1A]">Account Details</h2>
          
          <div className="space-y-3">
            <div>
              <span className="text-xs text-[#C4B5A5] block uppercase font-medium">Full Name</span>
              <span className="text-lg text-[#333333] font-medium">{user.full_name}</span>
            </div>
            
            <div>
              <span className="text-xs text-[#C4B5A5] block uppercase font-medium">Username</span>
              <span className="text-lg text-[#333333] font-medium">{user.username}</span>
            </div>

            <div>
              <span className="text-xs text-[#C4B5A5] block uppercase font-medium">Email Address</span>
              <span className="text-lg text-[#333333] font-medium">{user.email}</span>
            </div>

            <div>
              <span className="text-xs text-[#C4B5A5] block uppercase font-medium">Role</span>
              <span className="inline-block bg-[#F7EDE3] text-[#C8956C] border border-[#C8956C]/20 px-2.5 py-0.5 rounded-full text-sm capitalize font-medium">
                {user.role}
              </span>
            </div>

            <div>
              <span className="text-xs text-[#C4B5A5] block uppercase font-medium">Member Since</span>
              <span className="text-[#6B6560] text-sm">
                {new Date(user.created_at).toLocaleDateString(undefined, {
                  year: 'numeric',
                  month: 'long',
                  day: 'numeric'
                })}
              </span>
            </div>
          </div>
        </div>

        {/* Change Password Card */}
        <div className="bg-white p-6 rounded-xl border border-[#E8DFD5] shadow-sm space-y-4">
          <h2 className="text-xl font-semibold text-[#1A1A1A]">Update Password</h2>
          
          {error && <div className="text-[#C0564F] text-sm bg-red-50 p-2 rounded-lg">{error}</div>}
          {success && <div className="text-[#4A9D6E] text-sm font-semibold bg-green-50 p-2 rounded-lg">{success}</div>}

          <form onSubmit={handlePasswordChange} className="space-y-3">
            <div>
              <label className="text-sm font-medium text-[#333333] block mb-1.5">Current Password</label>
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
              disabled={loading}
              className="w-full bg-[#C8956C] hover:bg-[#B07D54] disabled:opacity-50 text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 active:scale-[0.98]"
            >
              {loading ? "Updating..." : "Change Password"}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
