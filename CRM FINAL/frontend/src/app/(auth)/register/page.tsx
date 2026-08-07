"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { API_BASE } from "@/lib/api";

export default function RegisterPage() {
  const router = useRouter();
  const { login } = useAuth();
  const [form, setForm] = useState({ username: "", email: "", full_name: "", password: "" });
  const [error, setError] = useState("");

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    try {
      const res = await fetch(`${API_BASE}/auth/register`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(form)
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.error?.message || "Registration failed");
      }
      const data = await res.json();
      login(data);
      if (data.user.role === "admin") {
        alert("You are the first registered user and have been designated as the Admin.");
      }
      router.push("/");
    } catch (err: any) {
      setError(err.message);
    }
  };

  return (
    <div className="flex items-center justify-center min-h-screen bg-[#F5F0EB]">
      <form onSubmit={handleSubmit} className="p-8 bg-white rounded-2xl shadow-lg w-[420px] space-y-5 border border-[#E8DFD5]">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-[#1A1A1A]">Create Account</h1>
          <div className="w-8 h-0.5 bg-[#C8956C] mx-auto mt-2 rounded-full" />
          <p className="text-sm text-[#6B6560] mt-3">Join DeyVieLtech CRM</p>
        </div>
        {error && <div className="text-[#C0564F] text-sm text-center bg-red-50 p-2 rounded-lg">{error}</div>}
        {["username", "email", "full_name", "password"].map(field => (
          <div key={field}>
            <label className="text-sm font-medium text-[#333333] block mb-1.5 capitalize">{field.replace("_", " ")}</label>
            <input 
              type={field === "password" ? "password" : field === "email" ? "email" : "text"} 
              className="w-full bg-white border border-[#E8DFD5] rounded-lg px-4 py-2.5 text-[#333333] placeholder:text-[#C4B5A5] focus:outline-none focus:ring-2 focus:ring-[#C8956C]/30 focus:border-[#C8956C] transition-all duration-200" 
              value={(form as any)[field]}
              onChange={e => setForm({...form, [field]: e.target.value})}
            />
          </div>
        ))}
        <button type="submit" className="w-full bg-[#C8956C] hover:bg-[#B07D54] text-white font-semibold py-2.5 rounded-lg transition-colors duration-200 active:scale-[0.98]">
          Register
        </button>
        <div className="text-center text-sm text-[#6B6560]">
          Already have an account? <a href="/login" className="text-[#5B8DB8] hover:underline font-medium">Log in</a>
        </div>
      </form>
    </div>
  );
}
