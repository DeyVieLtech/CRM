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
    <div className="flex items-center justify-center min-h-screen bg-slate-900">
      <form onSubmit={handleSubmit} className="p-8 bg-slate-800 rounded-lg shadow-xl w-96 space-y-4">
        <h1 className="text-2xl font-bold text-white text-center">Create Account</h1>
        {error && <div className="text-red-500 text-sm">{error}</div>}
        {["username", "email", "full_name", "password"].map(field => (
          <div key={field}>
            <label className="text-sm text-slate-300 block mb-1 capitalize">{field.replace("_", " ")}</label>
            <input 
              type={field === "password" ? "password" : field === "email" ? "email" : "text"} 
              className="w-full bg-slate-700 text-white rounded p-2 outline-none border border-slate-600 focus:border-indigo-500" 
              value={(form as any)[field]}
              onChange={e => setForm({...form, [field]: e.target.value})}
            />
          </div>
        ))}
        <button type="submit" className="w-full bg-indigo-600 hover:bg-indigo-700 text-white font-semibold py-2 rounded transition-colors">
          Register
        </button>
        <div className="text-center text-sm text-slate-400">
          Already have an account? <a href="/login" className="text-indigo-400 hover:underline">Log in</a>
        </div>
      </form>
    </div>
  );
}
