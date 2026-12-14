"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  LayoutDashboard,
  CalendarCheck,
  MessageSquare,
  Film,
  Briefcase,
  CarFront,
  FileImage,
  Search,
  Code2,
  Users,
  LogOut,
  ExternalLink,
  Menu,
  X,
  Shield,
} from "lucide-react";
import type { SessionPayload } from "@/lib/auth";

interface NavItem {
  label: string;
  href: string;
  icon: React.ElementType;
  adminOnly?: boolean;
}

const NAV_ITEMS: NavItem[] = [
  { label: "Overview", href: "/admin", icon: LayoutDashboard },
  { label: "Bookings", href: "/admin/bookings", icon: CalendarCheck },
  { label: "Leads & Inquiries", href: "/admin/leads", icon: MessageSquare },
  { label: "Hero Media", href: "/admin/hero", icon: Film },
  { label: "Services", href: "/admin/services", icon: Briefcase },
  { label: "Fleet & Vehicles", href: "/admin/fleet", icon: CarFront },
  { label: "Page Content & Images", href: "/admin/content", icon: FileImage },
  { label: "SEO Settings", href: "/admin/seo", icon: Search },
  { label: "Verification & Pixels", href: "/admin/integrations", icon: Code2, adminOnly: true },
  { label: "Team & Roles", href: "/admin/users", icon: Users, adminOnly: true },
];

export function AdminShell({
  user,
  children,
}: {
  user: SessionPayload;
  children: React.ReactNode;
}) {
  const pathname = usePathname();
  const router = useRouter();
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const visibleNav = NAV_ITEMS.filter((item) => !item.adminOnly || user.role === "ADMIN");

  const handleLogout = async () => {
    await fetch("/api/auth/logout", { method: "POST" });
    router.push("/admin/login");
    router.refresh();
  };

  return (
    <div className="min-h-screen bg-[#F4F5F7] text-[#111827] flex font-sans">
      {/* Mobile Sidebar Backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 bg-black/50 z-40 lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <aside
        className={`fixed lg:sticky top-0 left-0 z-50 h-screen w-64 bg-[#141C1A] text-white flex flex-col justify-between transition-transform duration-200 ${
          sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0"
        }`}
      >
        <div className="p-5 overflow-y-auto" data-lenis-prevent>
          <div className="flex items-center justify-between pb-5 mb-5 border-b border-[#DDE8E7]/12">
            <Link href="/admin" className="flex items-center gap-2.5">
              <svg
                viewBox="0 0 246 148"
                className="h-5 w-auto fill-[#DDE8E7] shrink-0"
                xmlns="http://www.w3.org/2000/svg"
              >
                <path d="M0 0 L173 0 L221 48 L197 72 L246 122 L222 148 L208 148 L231 124 L124 124 L74 74 L183 74 L207 49 L48 48 Z" />
              </svg>
              <div>
                <div className="text-sm font-semibold tracking-wide text-[#F6F9F8] leading-none">
                  Bond Admin
                </div>
                <div className="text-[10px] text-[#DDE8E7]/80 tracking-widest uppercase mt-0.5">
                  Control Panel
                </div>
              </div>
            </Link>
            <button
              type="button"
              onClick={() => setSidebarOpen(false)}
              className="lg:hidden p-1.5 text-white/70 hover:text-white"
              aria-label="Close sidebar"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <nav className="space-y-1">
            {visibleNav.map((item) => {
              const Icon = item.icon;
              const active =
                item.href === "/admin"
                  ? pathname === "/admin"
                  : pathname.startsWith(item.href);

              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setSidebarOpen(false)}
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-xs font-medium transition-colors ${
                    active
                      ? "bg-[#DDE8E7] text-[#141C1A] font-semibold shadow-sm"
                      : "text-[#B7C8C4] hover:text-white hover:bg-[#DDE8E7]/10"
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{item.label}</span>
                </Link>
              );
            })}
          </nav>
        </div>

        {/* Bottom User Card */}
        <div className="p-4 border-t border-[#DDE8E7]/12 space-y-2.5">
          <div className="flex items-center gap-2.5 px-2">
            <div className="w-8 h-8 rounded-full bg-[#1F4D3F] border border-[#DDE8E7]/30 flex items-center justify-center text-[#DDE8E7] shrink-0">
              <Shield className="w-4 h-4" />
            </div>
            <div className="min-w-0 flex-1">
              <div className="text-xs font-semibold text-[#F6F9F8] truncate">{user.name}</div>
              <div className="text-[10px] uppercase tracking-wider text-[#DDE8E7]/80">
                {user.role} · @{user.username}
              </div>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-2">
            <Link
              href="/"
              target="_blank"
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-white/5 hover:bg-white/10 text-[11px] text-white/80 hover:text-white transition-colors"
            >
              <ExternalLink className="w-3.5 h-3.5" />
              <span>Live Site</span>
            </Link>
            <button
              type="button"
              onClick={handleLogout}
              className="flex items-center justify-center gap-1.5 px-2.5 py-2 rounded-lg bg-red-500/15 hover:bg-red-500/25 text-[11px] text-red-300 hover:text-red-200 transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <div className="flex-1 min-w-0 flex flex-col">
        <header className="sticky top-0 z-30 h-14 bg-white/95 backdrop-blur border-b border-gray-200 px-4 sm:px-6 flex items-center justify-between">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setSidebarOpen(true)}
              className="lg:hidden p-2 rounded-lg text-gray-600 hover:bg-gray-100"
              aria-label="Open menu"
            >
              <Menu className="w-5 h-5" />
            </button>
            <span className="text-sm font-semibold text-gray-900">
              {visibleNav.find((n) =>
                n.href === "/admin" ? pathname === "/admin" : pathname.startsWith(n.href)
              )?.label || "Dashboard"}
            </span>
          </div>

          <div className="flex items-center gap-2 text-xs text-gray-500">
            <span className="hidden sm:inline">Signed in as</span>
            <span className="px-2.5 py-1 rounded-full bg-gray-100 text-gray-800 font-semibold">
              {user.role}
            </span>
          </div>
        </header>

        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl w-full mx-auto">
          {children}
        </main>
      </div>
    </div>
  );
}
