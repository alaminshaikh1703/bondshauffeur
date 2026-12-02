"use client";

import React, { useEffect, useState, useCallback } from "react";
import { Plus, Pencil, Trash2, X, Upload, Loader2 } from "lucide-react";

interface ServiceItem {
  id: string;
  slug: string;
  title: string;
  shortTitle: string;
  category: "transfers" | "concierge" | "tours" | "corporate";
  categoryLabel: string;
  badge: string;
  iconName: string;
  imageUrl: string;
  subtitle: string;
  description: string;
  highlights: string[];
  vehicleTypes: string;
  popularRoutes: string | null;
  showOnHome: boolean;
  isActive: boolean;
  sortOrder: number;
}

const ICONS = ["Plane", "Navigation", "Compass", "ShoppingBag", "ShieldCheck", "Mountain", "Briefcase", "HeartHandshake"];

const EMPTY_FORM = {
  title: "",
  shortTitle: "",
  category: "transfers" as "transfers" | "concierge" | "tours" | "corporate",
  categoryLabel: "Chauffeur Transfers",
  badge: "Signature",
  iconName: "Plane",
  imageUrl: "/lifestyle.webp",
  subtitle: "",
  description: "",
  highlightsText: "",
  vehicleTypes: "Mercedes-Benz S-Class, E-Class, V-Class",
  popularRoutes: "",
  showOnHome: false,
  isActive: true,
  sortOrder: 0,
};

export default function AdminServicesPage() {
  const [services, setServices] = useState<ServiceItem[]>([]);
  const [loading, setLoading] = useState(true);
  const [modalOpen, setModalOpen] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  const [form, setForm] = useState(EMPTY_FORM);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const loadServices = useCallback(async () => {
    setLoading(true);
    const res = await fetch("/api/admin/services");
    if (res.ok) {
      const data = await res.json();
      setServices(data.services || []);
    }
    setLoading(false);
  }, []);

  useEffect(() => {
    loadServices();
  }, [loadServices]);

  const openCreate = () => {
    setEditingId(null);
    setForm({ ...EMPTY_FORM, sortOrder: services.length + 1 });
    setError(null);
    setModalOpen(true);
  };

  const openEdit = (s: ServiceItem) => {
    setEditingId(s.id);
    setForm({
      title: s.title,
      shortTitle: s.shortTitle,
      category: s.category,
      categoryLabel: s.categoryLabel,
      badge: s.badge,
      iconName: s.iconName,
      imageUrl: s.imageUrl,
      subtitle: s.subtitle,
      description: s.description,
      highlightsText: (s.highlights || []).join("\n"),
      vehicleTypes: s.vehicleTypes,
      popularRoutes: s.popularRoutes || "",
      showOnHome: s.showOnHome,
      isActive: s.isActive,
      sortOrder: s.sortOrder,
    });
    setError(null);
    setModalOpen(true);
  };

  const handleUploadImage = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
    const data = await res.json();
    setUploading(false);
    if (res.ok && data.url) {
      setForm((prev) => ({ ...prev, imageUrl: data.url }));
    } else {
      setError(data.error || "Image upload failed");
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setError(null);

    const payload = {
      ...form,
      highlights: form.highlightsText
        .split("\n")
        .map((line) => line.trim())
        .filter(Boolean),
    };

    const url = editingId ? `/api/admin/services/${editingId}` : "/api/admin/services";
    const method = editingId ? "PATCH" : "POST";

    const res = await fetch(url, {
      method,
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Failed to save service");
      return;
    }

    setModalOpen(false);
    loadServices();
  };

  const handleDelete = async (id: string, title: string) => {
    if (!confirm(`Permanently delete "${title}"?`)) return;
    const res = await fetch(`/api/admin/services/${id}`, { method: "DELETE" });
    if (!res.ok) {
      const data = await res.json();
      alert(data.error || "Delete failed");
      return;
    }
    loadServices();
  };

  const toggleFlag = async (s: ServiceItem, field: "isActive" | "showOnHome") => {
    await fetch(`/api/admin/services/${s.id}`, {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ [field]: !s[field] }),
    });
    loadServices();
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Services Manager</h1>
          <p className="text-xs text-gray-500">Add, edit, toggle visibility, or remove Bond Chauffeur services.</p>
        </div>
        <button
          type="button"
          onClick={openCreate}
          className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-[#0B0E14] text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer self-start"
        >
          <Plus className="w-4 h-4" />
          <span>Add New Service</span>
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full py-12 text-center text-xs text-gray-400">Loading services...</div>
        ) : (
          services.map((s) => (
            <div
              key={s.id}
              className="bg-white rounded-2xl border border-gray-200 overflow-hidden shadow-sm flex flex-col justify-between"
            >
              <div>
                <div className="relative h-36 bg-gray-900">
                  <img src={s.imageUrl} alt={s.title} className="w-full h-full object-cover" />
                  <div className="absolute top-2.5 left-2.5 flex gap-1.5">
                    <span className="px-2 py-0.5 rounded-full bg-black/75 text-white text-[10px] font-medium">
                      {s.badge}
                    </span>
                    {!s.isActive && (
                      <span className="px-2 py-0.5 rounded-full bg-red-600 text-white text-[10px] font-semibold">
                        Hidden
                      </span>
                    )}
                  </div>
                </div>
                <div className="p-4">
                  <div className="text-[10px] uppercase tracking-wider text-gray-400 font-semibold">
                    {s.categoryLabel}
                  </div>
                  <h3 className="text-sm font-bold text-gray-900 mt-0.5">{s.title}</h3>
                  <p className="text-xs text-gray-500 line-clamp-2 mt-1">{s.subtitle}</p>
                </div>
              </div>

              <div className="px-4 py-3 border-t border-gray-100 flex items-center justify-between gap-2 text-xs">
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleFlag(s, "isActive")}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
                      s.isActive ? "bg-emerald-50 text-emerald-700" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {s.isActive ? "Active" : "Hidden"}
                  </button>
                  <button
                    type="button"
                    onClick={() => toggleFlag(s, "showOnHome")}
                    className={`px-2 py-1 rounded-lg text-[10px] font-semibold cursor-pointer ${
                      s.showOnHome ? "bg-amber-50 text-amber-800" : "bg-gray-100 text-gray-500"
                    }`}
                  >
                    {s.showOnHome ? "On Home" : "Services Only"}
                  </button>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    onClick={() => openEdit(s)}
                    className="p-1.5 rounded-lg hover:bg-gray-100 text-gray-700 cursor-pointer"
                    aria-label="Edit service"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                  </button>
                  <button
                    type="button"
                    onClick={() => handleDelete(s.id, s.title)}
                    className="p-1.5 rounded-lg hover:bg-red-50 text-red-600 cursor-pointer"
                    aria-label="Delete service"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add/Edit Modal */}
      {modalOpen && (
        <div data-lenis-prevent className="fixed inset-0 z-50 bg-black/60 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl max-w-2xl w-full max-h-[92vh] overflow-y-auto p-6 shadow-2xl">
            <div className="flex items-center justify-between pb-3 mb-4 border-b border-gray-100">
              <h2 className="text-base font-bold text-gray-900">
                {editingId ? "Edit Service" : "Add New Service"}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="p-1.5 rounded-lg hover:bg-gray-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {error && (
              <div className="mb-4 px-3 py-2 rounded-xl bg-red-50 border border-red-200 text-xs text-red-700">
                {error}
              </div>
            )}

            <form onSubmit={handleSubmit} className="space-y-4 text-xs">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Service Title *</label>
                  <input
                    required
                    value={form.title}
                    onChange={(e) => setForm({ ...form, title: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Badge Label *</label>
                  <input
                    required
                    value={form.badge}
                    onChange={(e) => setForm({ ...form, badge: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Category</label>
                  <select
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as ServiceItem["category"],
                      })
                    }
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                  >
                    <option value="transfers">Chauffeur Transfers</option>
                    <option value="concierge">Lifestyle &amp; Concierge</option>
                    <option value="tours">Bespoke Tours</option>
                    <option value="corporate">Corporate &amp; Family</option>
                  </select>
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Icon</label>
                  <select
                    value={form.iconName}
                    onChange={(e) => setForm({ ...form, iconName: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200 bg-white"
                  >
                    {ICONS.map((icon) => (
                      <option key={icon} value={icon}>{icon}</option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Service Image URL or Upload *</label>
                <div className="flex gap-2">
                  <input
                    required
                    value={form.imageUrl}
                    onChange={(e) => setForm({ ...form, imageUrl: e.target.value })}
                    className="flex-1 px-3 py-2 rounded-xl border border-gray-200"
                  />
                  <label className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-gray-200 hover:bg-gray-50 cursor-pointer shrink-0">
                    {uploading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : <Upload className="w-3.5 h-3.5" />}
                    <span>Upload</span>
                    <input type="file" accept="image/*" onChange={handleUploadImage} className="hidden" />
                  </label>
                </div>
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Short Subtitle *</label>
                <input
                  required
                  value={form.subtitle}
                  onChange={(e) => setForm({ ...form, subtitle: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Full Description *</label>
                <textarea
                  required
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div>
                <label className="block font-semibold text-gray-700 mb-1">Highlights (one per line)</label>
                <textarea
                  rows={3}
                  value={form.highlightsText}
                  onChange={(e) => setForm({ ...form, highlightsText: e.target.value })}
                  className="w-full px-3 py-2 rounded-xl border border-gray-200"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Vehicle Types</label>
                  <input
                    value={form.vehicleTypes}
                    onChange={(e) => setForm({ ...form, vehicleTypes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
                <div>
                  <label className="block font-semibold text-gray-700 mb-1">Popular Routes</label>
                  <input
                    value={form.popularRoutes}
                    onChange={(e) => setForm({ ...form, popularRoutes: e.target.value })}
                    className="w-full px-3 py-2 rounded-xl border border-gray-200"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6 pt-1">
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.isActive}
                    onChange={(e) => setForm({ ...form, isActive: e.target.checked })}
                  />
                  <span>Active (Visible on Website)</span>
                </label>
                <label className="inline-flex items-center gap-2 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={form.showOnHome}
                    onChange={(e) => setForm({ ...form, showOnHome: e.target.checked })}
                  />
                  <span>Feature on Homepage</span>
                </label>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-gray-100">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="px-4 py-2 rounded-xl border border-gray-200 cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="px-5 py-2 rounded-xl bg-[#0B0E14] text-white font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
                >
                  {saving ? "Saving..." : editingId ? "Save Changes" : "Create Service"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
