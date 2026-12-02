import React from "react";
import Link from "next/link";
import {
  CalendarCheck,
  Clock,
  CheckCircle2,
  MessageSquare,
  Briefcase,
  ArrowRight,
} from "lucide-react";
import { prisma } from "@/lib/prisma";

export const dynamic = "force-dynamic";

export default async function AdminOverviewPage() {
  const [
    totalBookings,
    pendingBookings,
    confirmedBookings,
    totalLeads,
    newLeads,
    activeServices,
    recentBookings,
    recentLeads,
  ] = await Promise.all([
    prisma.booking.count(),
    prisma.booking.count({ where: { status: { in: ["NEW", "QUOTED"] } } }),
    prisma.booking.count({ where: { status: "CONFIRMED" } }),
    prisma.lead.count(),
    prisma.lead.count({ where: { status: "NEW" } }),
    prisma.service.count({ where: { isActive: true } }),
    prisma.booking.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
    prisma.lead.findMany({ orderBy: { createdAt: "desc" }, take: 5 }),
  ]);

  const cards = [
    { label: "Total Bookings", value: totalBookings, icon: CalendarCheck, accent: "text-blue-600 bg-blue-50" },
    { label: "Pending Action", value: pendingBookings, icon: Clock, accent: "text-amber-600 bg-amber-50" },
    { label: "Confirmed Rides", value: confirmedBookings, icon: CheckCircle2, accent: "text-emerald-600 bg-emerald-50" },
    { label: "New Concierge Leads", value: `${newLeads} / ${totalLeads}`, icon: MessageSquare, accent: "text-purple-600 bg-purple-50" },
    { label: "Active Services", value: activeServices, icon: Briefcase, accent: "text-slate-700 bg-slate-100" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Dashboard Overview</h1>
        <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
          Real-time snapshot of Bond Chauffeur bookings, concierge leads, and live site content.
        </p>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-5 gap-4">
        {cards.map((c) => {
          const Icon = c.icon;
          return (
            <div
              key={c.label}
              className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm flex flex-col justify-between gap-3"
            >
              <div className={`w-9 h-9 rounded-xl flex items-center justify-center ${c.accent}`}>
                <Icon className="w-4 h-4" />
              </div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{c.value}</div>
                <div className="text-xs text-gray-500 mt-0.5">{c.label}</div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Tables */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Recent Bookings */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Recent Bookings</h2>
            <Link
              href="/admin/bookings"
              className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentBookings.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">
              No bookings submitted yet. Submissions from the website appear here automatically.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentBookings.map((b) => (
                <div key={b.id} className="px-5 py-3.5 flex items-center justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-900 truncate">
                      {b.firstName} {b.lastName}{" "}
                      <span className="font-mono text-[11px] text-gray-400 ml-1">
                        {b.referenceCode}
                      </span>
                    </div>
                    <div className="text-[11px] text-gray-500 truncate mt-0.5">
                      {b.pickupAddress} → {b.dropoffAddress}
                    </div>
                    <div className="text-[11px] text-gray-400 mt-0.5">
                      {b.rideDate} at {b.rideTime}
                    </div>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-700 shrink-0">
                    {b.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Recent Leads */}
        <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-hidden">
          <div className="px-5 py-4 border-b border-gray-100 flex items-center justify-between">
            <h2 className="text-sm font-semibold text-gray-900">Recent Concierge Leads</h2>
            <Link
              href="/admin/leads"
              className="text-xs font-medium text-blue-600 hover:underline flex items-center gap-1"
            >
              <span>View all</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>
          {recentLeads.length === 0 ? (
            <div className="p-8 text-center text-xs text-gray-400">
              No concierge inquiries yet.
            </div>
          ) : (
            <div className="divide-y divide-gray-100">
              {recentLeads.map((l) => (
                <div key={l.id} className="px-5 py-3.5 flex items-start justify-between gap-3">
                  <div className="min-w-0">
                    <div className="text-xs font-semibold text-gray-900 truncate">{l.email}</div>
                    <p className="text-[11px] text-gray-500 line-clamp-2 mt-0.5">{l.message}</p>
                  </div>
                  <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-amber-50 text-amber-700 shrink-0">
                    {l.status}
                  </span>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
