"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Mail, Lock, Eye, EyeOff, ArrowRight, ShieldCheck, Layers } from "lucide-react";

export default function AdminLoginPage() {
  const router = useRouter();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const res = await fetch("/api/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ identifier, password }),
      });

      const data = await res.json();
      if (!res.ok) {
        setError(data.error || "Invalid credentials");
        setLoading(false);
        return;
      }

      router.push("/admin");
      router.refresh();
    } catch {
      setError("Network error. Please try again.");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full bg-[#F3F4F6] flex items-center justify-center p-4 sm:p-6 lg:p-10 font-sans">
      <div className="w-full max-w-[960px] bg-white rounded-[24px] shadow-[0_24px_60px_-15px_rgba(11,14,20,0.16)] overflow-hidden grid grid-cols-1 md:grid-cols-12 border border-black/[0.06]">
        {/* Left Dark Panel (matches reference layout) */}
        <div className="md:col-span-5 bg-gradient-to-b from-[#15181F] via-[#101319] to-[#0B0D12] text-white p-7 sm:p-9 flex flex-col justify-between gap-8">
          <div>
            {/* Brand Emblem */}
            <div className="flex items-center gap-2.5 mb-8">
              <svg
                viewBox="0 0 246 148"
                className="h-6 w-auto fill-[#C5A059] shrink-0"
                xmlns="http://www.w3.org/2000/svg"
                aria-hidden="true"
              >
                <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
              </svg>
              <span className="text-sm font-semibold tracking-[0.22em] uppercase text-white/95">
                BOND CHAUFFEUR
              </span>
            </div>

            <h1 className="text-2xl sm:text-[28px] font-semibold tracking-tight leading-[1.2] text-white mb-3.5">
              Executive fleet &amp; concierge dispatch control.
            </h1>

            <p className="text-xs sm:text-[13px] text-white/60 leading-relaxed font-light">
              Manage live bookings, concierge leads, Hero media, signature services, SEO metadata, and analytics pixels from one secure workspace.
            </p>
          </div>

          {/* 2 Info Cards */}
          <div className="space-y-3">
            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
              <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                <ShieldCheck className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>Protected Workspace</span>
              </div>
              <p className="text-[11px] text-white/55 leading-relaxed">
                Sign in with your Admin or Moderator ID and password. Role-based permissions protect sensitive settings and accounts.
              </p>
            </div>

            <div className="p-4 rounded-2xl bg-white/[0.04] border border-white/[0.08]">
              <div className="flex items-center gap-2 text-xs font-semibold text-white mb-1.5">
                <Layers className="w-4 h-4 text-[#C5A059] shrink-0" />
                <span>Live Site &amp; SQLite Sync</span>
              </div>
              <p className="text-[11px] text-white/55 leading-relaxed">
                Updates to Hero videos, Services, SEO tags, and Meta/Google tracking pixels publish directly to your VPS server.
              </p>
            </div>
          </div>
        </div>

        {/* Right Clean White Sign-In Panel */}
        <div className="md:col-span-7 bg-white p-7 sm:p-11 lg:p-14 flex flex-col justify-center">
          <div className="max-w-sm w-full mx-auto">
            <h2 className="text-2xl sm:text-[28px] font-bold text-[#111827] tracking-tight mb-1.5">
              Sign In
            </h2>
            <p className="text-xs sm:text-sm text-[#6B7280] mb-7">
              Enter your Admin or Moderator ID / email and dashboard password to access Bond Chauffeur.
            </p>

            {error && (
              <div className="mb-5 px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-5">
              <div>
                <label
                  htmlFor="admin-identifier"
                  className="block text-xs font-semibold text-[#374151] mb-1.5"
                >
                  Admin ID / Email
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 pointer-events-none" />
                  <input
                    id="admin-identifier"
                    type="text"
                    required
                    autoComplete="username"
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="Enter your ID or email"
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10 transition-all"
                  />
                </div>
              </div>

              <div>
                <label
                  htmlFor="admin-password"
                  className="block text-xs font-semibold text-[#374151] mb-1.5"
                >
                  Dashboard Password
                </label>
                <div className="relative flex items-center">
                  <Lock className="w-4 h-4 text-[#9CA3AF] absolute left-3.5 pointer-events-none" />
                  <input
                    id="admin-password"
                    type={showPassword ? "text" : "password"}
                    required
                    autoComplete="current-password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter dashboard password"
                    className="w-full pl-10 pr-11 py-3 rounded-xl border border-[#E5E7EB] bg-white text-sm text-[#111827] placeholder-[#9CA3AF] focus:outline-none focus:border-[#111827] focus:ring-2 focus:ring-[#111827]/10 transition-all"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((prev) => !prev)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 p-1 text-[#9CA3AF] hover:text-[#374151] transition-colors cursor-pointer"
                  >
                    {showPassword ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-3.5 px-6 rounded-full bg-gradient-to-r from-[#111827] via-[#1F2937] to-[#374151] hover:from-[#0B0E14] hover:to-[#1F2937] text-white font-semibold text-sm flex items-center justify-center gap-2 shadow-lg shadow-black/15 active:scale-[0.99] transition-all cursor-pointer disabled:opacity-60"
              >
                <span>{loading ? "Signing In..." : "Sign In"}</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
