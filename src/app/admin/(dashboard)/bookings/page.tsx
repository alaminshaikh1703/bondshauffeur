"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Search, Download, X, RefreshCw } from "lucide-react";

interface BookingItem {
  id: string;
  referenceCode: string;
  mode: string;
  bookingIntent: string;
  status: string;
  firstName: string;
  lastName: string;
  countryCode: string;
  phone: string;
  email: string;
  serviceType: string;
  vehicleType: string;
  passengerCount: number;
  pickupAddress: string;
  dropoffAddress: string;
  rideDate: string;
  rideTime: string;
  returnTrip: string;
  returnDate: string | null;
  returnTime: string | null;
  babySeat: string;
  specialInstruction: string | null;
  internalNotes: string | null;
  createdAt: string;
}

const STATUSES = ["NEW", "QUOTED", "CONFIRMED", "COMPLETED", "CANCELLED"] as const;

export default function AdminBookingsPage() {
  const [bookings, setBookings] = useState<BookingItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("ALL");
  const [query, setQuery] = useState("");
  const [selected, setSelected] = useState<BookingItem | null>(null);
  const [editStatus, setEditStatus] = useState("");
  const [editNotes, setEditNotes] = useState("");
  const [saving, setSaving] = useState(false);

  const loadBookings = useCallback(async () => {
    setLoading(true);
    const params = new URLSearchParams();
    if (statusFilter !== "ALL") params.set("status", statusFilter);
    if (query.trim()) params.set("q", query.trim());
    const res = await fetch(`/api/admin/bookings?${params.toString()}`);
    if (res.ok) {
      const data = await res.json();
      setBookings(data.bookings || []);
    }
    setLoading(false);
  }, [statusFilter, query]);

  useEffect(() => {
    loadBookings();
  }, [loadBookings]);

  const openDetails = (b: BookingItem) => {
    setSelected(b);
    setEditStatus(b.status);
    setEditNotes(b.internalNotes || "");
  };

  const saveUpdate = async () => {
    if (!selected) return;
    setSaving(true);
    const res = await fetch(`/api/admin/bookings/${selected.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ status: editStatus, internalNotes: editNotes }),
    });
    setSaving(false);
    if (res.ok) {
      setSelected(null);
      loadBookings();
    }
  };

  const exportCsv = () => {
    const headers = [
      "Reference", "Status", "Intent", "Guest", "Phone", "Email",
      "Service", "Vehicle", "Guests", "Pickup", "Dropoff", "Date", "Time", "Notes",
    ];
    const rows = bookings.map((b) => [
      b.referenceCode, b.status, b.bookingIntent, `${b.firstName} ${b.lastName}`,
      `${b.countryCode} ${b.phone}`, b.email, b.serviceType, b.vehicleType,
      String(b.passengerCount), b.pickupAddress, b.dropoffAddress, b.rideDate, b.rideTime,
      b.internalNotes || "",
    ]);
    const csv = [headers, ...rows]
      .map((r) => r.map((v) => `"${String(v).replace(/"/g, '""')}"`).join(","))
      .join("\n");
    const blob = new Blob([csv], { type: "text/csv;charset=utf-8;" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = `bond-bookings-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Bookings &amp; Quotations</h1>
          <p className="text-xs text-gray-500">Manage ride reservations, quotes, and dispatch notes.</p>
        </div>
        <button
          type="button"
          onClick={exportCsv}
          className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-[#0B0E14] text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer self-start"
        >
          <Download className="w-3.5 h-3.5" />
          <span>Export CSV</span>
        </button>
      </div>

      {/* Filters */}
      <div className="bg-white rounded-2xl border border-gray-200 p-4 flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-gray-400 absolute left-3 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search by reference, name, email, phone, or address..."
            className="w-full pl-9 pr-3 py-2 rounded-xl border border-gray-200 text-xs focus:outline-none focus:border-gray-400"
          />
        </div>
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 rounded-xl border border-gray-200 text-xs bg-white"
        >
          <option value="ALL">All Statuses</option>
          {STATUSES.map((s) => (
            <option key={s} value={s}>{s}</option>
          ))}
        </select>
        <button
          type="button"
          onClick={loadBookings}
          className="inline-flex items-center justify-center gap-1.5 px-3.5 py-2 rounded-xl border border-gray-200 text-xs font-medium hover:bg-gray-50 cursor-pointer"
        >
          <RefreshCw className="w-3.5 h-3.5" />
          <span>Refresh</span>
        </button>
      </div>

      {/* Table */}
      <div className="bg-white rounded-2xl border border-gray-200 shadow-sm overflow-x-auto">
        <table className="w-full text-left border-collapse">
          <thead>
            <tr className="border-b border-gray-100 text-[11px] uppercase tracking-wider text-gray-500 bg-gray-50/70">
              <th className="py-3 px-4">Ref</th>
              <th className="py-3 px-4">Guest</th>
              <th className="py-3 px-4">Route</th>
              <th className="py-3 px-4">Schedule</th>
              <th className="py-3 px-4">Intent</th>
              <th className="py-3 px-4">Status</th>
              <th className="py-3 px-4 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100 text-xs">
            {loading ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400">Loading bookings...</td>
              </tr>
            ) : bookings.length === 0 ? (
              <tr>
                <td colSpan={7} className="py-10 text-center text-gray-400">No bookings found.</td>
              </tr>
            ) : (
              bookings.map((b) => (
                <tr key={b.id} className="hover:bg-gray-50/70">
                  <td className="py-3 px-4 font-mono font-semibold text-gray-900">{b.referenceCode}</td>
                  <td className="py-3 px-4">
                    <div className="font-semibold text-gray-900">{b.firstName} {b.lastName}</div>
                    <div className="text-[11px] text-gray-500">{b.countryCode} {b.phone}</div>
                  </td>
                  <td className="py-3 px-4 max-w-[260px]">
                    <div className="truncate text-gray-800">{b.pickupAddress}</div>
                    <div className="truncate text-[11px] text-gray-500">→ {b.dropoffAddress}</div>
                  </td>
                  <td className="py-3 px-4 whitespace-nowrap">
                    <div>{b.rideDate}</div>
                    <div className="text-[11px] text-gray-500">{b.rideTime}</div>
                  </td>
                  <td className="py-3 px-4 uppercase text-[10px] font-semibold text-gray-600">{b.bookingIntent}</td>
                  <td className="py-3 px-4">
                    <span className="px-2.5 py-1 rounded-full text-[10px] font-semibold bg-gray-100 text-gray-800">
                      {b.status}
                    </span>
                  </td>
                  <td className="py-3 px-4 text-right">
                    <button
                      type="button"
                      onClick={() => openDetails(b)}
                      className="px-3 py-1.5 rounded-lg bg-gray-900 text-white text-[11px] font-medium hover:bg-gray-700 cursor-pointer"
                    >
                      Manage
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {/* Detail Modal */}
      {selected && (
        <div data-lenis-prevent className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-xl w-full max-h-[90vh] overflow-y-auto p-6 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-gray-100 pb-3">
              <div>
                <h2 className="text-base font-bold text-gray-900">
                  Booking {selected.referenceCode}
                </h2>
                <p className="text-xs text-gray-500">
                  {selected.firstName} {selected.lastName} · {selected.email}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
                aria-label="Close"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs bg-gray-50 p-4 rounded-xl">
              <div><span className="text-gray-500 block">Phone</span><strong>{selected.countryCode} {selected.phone}</strong></div>
              <div><span className="text-gray-500 block">Service</span><strong>{selected.serviceType}</strong></div>
              <div><span className="text-gray-500 block">Vehicle</span><strong>{selected.vehicleType}</strong></div>
              <div><span className="text-gray-500 block">Guests / Baby Seat</span><strong>{selected.passengerCount} · Baby seat: {selected.babySeat}</strong></div>
              <div className="col-span-2"><span className="text-gray-500 block">Pickup</span><strong>{selected.pickupAddress}</strong></div>
              <div className="col-span-2"><span className="text-gray-500 block">Drop-off</span><strong>{selected.dropoffAddress}</strong></div>
              <div><span className="text-gray-500 block">Ride Schedule</span><strong>{selected.rideDate} at {selected.rideTime}</strong></div>
              <div><span className="text-gray-500 block">Return Trip</span><strong>{selected.returnTrip === "yes" ? `${selected.returnDate || ""} ${selected.returnTime || ""}` : "No"}</strong></div>
              {selected.specialInstruction && (
                <div className="col-span-2"><span className="text-gray-500 block">Special Instructions</span><strong>{selected.specialInstruction}</strong></div>
              )}
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Status</label>
                <select
                  value={editStatus}
                  onChange={(e) => setEditStatus(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
                >
                  {STATUSES.map((s) => (
                    <option key={s} value={s}>{s}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-xs font-semibold text-gray-700 mb-1">Internal Dispatch Notes</label>
                <textarea
                  rows={3}
                  value={editNotes}
                  onChange={(e) => setEditNotes(e.target.value)}
                  placeholder="Assigned chauffeur, flight number, quoted fare..."
                  className="w-full px-3 py-2 rounded-xl border border-gray-200 text-xs"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setSelected(null)}
                className="px-4 py-2 rounded-xl border border-gray-200 text-xs font-medium cursor-pointer"
              >
                Cancel
              </button>
              <button
                type="button"
                disabled={saving}
                onClick={saveUpdate}
                className="px-5 py-2 rounded-xl bg-[#0B0E14] text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
              >
                {saving ? "Saving..." : "Save Changes"}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
