"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { API_BASE } from "@/lib/api";

export default function LoginPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE}/auth/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ username, password })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Login failed");
      }
      const data = await res.json();
      login(data);
      router.push("/");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F0EB]">
      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-2xl shadow-lg w-[420px] space-y-5 border border-[#E8DFD5]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">DeyVieLtech CRM</h1>
          <div className="w-8 h-0.5 bg-[#C8956C] mx-auto mt-2 rounded-full" />
          <p className="text-sm text-[#6B6560] mt-3">Sign in to your account</p>
        </div>
        {error && <div className="text-[#C0564F] text-sm text-center bg-red-50 p-2 rounded-lg">{error}</div>}
        <div>
          <label className="text-sm font-medium text-[#333333] block mb-1.5">Username</label>
          <input 
            type="text" 
            className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
            value={username}
            onChange={e => setUsername(e.target.value)}
          />
        </div>
        <div>
          <label className="text-sm font-medium text-[#333333] block mb-1.5">Password</label>
          <input 
            type="password" 
            className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
            value={password}
            onChange={e => setPassword(e.target.value)}
          />
        </div>
        <button type="submit" className="w-full bg-[#C8956C] hover:bg-[#B07D54] text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 active:scale-[0.98]">
          Log In
        </button>
        <div className="text-center text-sm text-[#6B6560]">
          Need an account? <a href="/register" className="text-[#5B8DB8] hover:underline font-medium">Create account</a>
        </div>
      </form>
    </div>
  );
}
