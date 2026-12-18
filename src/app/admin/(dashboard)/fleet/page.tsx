"use client";

import React, { useEffect, useState } from "react";
import { Upload, Check, Loader2, CarFront, Plus, Trash2, ImageOff } from "lucide-react";
import type { FleetContent, FleetVehicleContent } from "@/lib/siteContent";

export default function AdminFleetPage() {
  const [fleet, setFleet] = useState<FleetContent | null>(null);
  const [activeCatIdx, setActiveCatIdx] = useState(0);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((d) => {
        if (d?.content?.fleet) setFleet(d.content.fleet);
      })
      .catch(() => {});
  }, []);

  const uploadImage = async (file: File, key: string, onSuccess: (url: string) => void) => {
    setUploadingKey(key);
    setMessage(null);
    const fd = new FormData();
    fd.append("file", file);
    try {
      const res = await fetch("/api/admin/upload", { method: "POST", body: fd });
      const data = await res.json();
      if (res.ok && data.url) {
        onSuccess(data.url);
        setMessage("Image uploaded. Click Save Fleet Changes to publish.");
      } else {
        setMessage(data.error || "Image upload failed.");
      }
    } catch {
      setMessage("Upload error. Please try again.");
    } finally {
      setUploadingKey(null);
    }
  };

  const updateVehicle = (
    catIdx: number,
    vehIdx: number,
    patch: Partial<FleetVehicleContent>
  ) => {
    setFleet((prev) => {
      if (!prev) return prev;
      const categories = prev.categories.map((c, ci) => {
        if (ci !== catIdx) return c;
        return {
          ...c,
          vehicles: c.vehicles.map((v, vi) => (vi === vehIdx ? { ...v, ...patch } : v)),
        };
      });
      return { ...prev, categories };
    });
  };

  const addVehicleSlide = (catIdx: number) => {
    setFleet((prev) => {
      if (!prev) return prev;
      const categories = prev.categories.map((c, ci) => {
        if (ci !== catIdx || c.vehicles.length >= 6) return c;
        const template = c.vehicles[0];
        const newSlide: FleetVehicleContent = {
          id: `${c.id}-${Date.now()}`,
          name: template?.name || c.label,
          description: template?.description || "",
          guests: template?.guests || 3,
          luggage: template?.luggage || 3,
          passengersLabel: template?.passengersLabel,
          luggageLabel: template?.luggageLabel,
          isEco: false,
          image: "",
          modalValue: template?.modalValue || "Executive Sedan",
          features: template?.features || [],
        };
        return { ...c, vehicles: [...c.vehicles, newSlide] };
      });
      return { ...prev, categories };
    });
    setMessage("New car slide added. Upload a car image and click Save Fleet Changes to publish.");
  };

  const deleteVehicleSlide = (catIdx: number, vehIdx: number) => {
    setFleet((prev) => {
      if (!prev) return prev;
      const categories = prev.categories.map((c, ci) => {
        if (ci !== catIdx || c.vehicles.length <= 1) return c;
        return {
          ...c,
          vehicles: c.vehicles.filter((_, vi) => vi !== vehIdx),
        };
      });
      return { ...prev, categories };
    });
    setMessage("Car slide removed. Click Save Fleet Changes to publish.");
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!fleet) return;

    const missingImage = fleet.categories.some((cat) =>
      cat.vehicles.some((v) => !v.image || !v.image.trim())
    );
    if (missingImage) {
      setMessage("Please upload or enter an image for every car slide (or delete empty slides) before saving.");
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey: "fleet", data: fleet }),
      });
      if (res.ok) {
        setMessage("Fleet changes published live.");
      } else {
        const d = await res.json();
        setMessage(d.error || "Failed to save fleet.");
      }
    } catch {
      setMessage("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (!fleet) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500 py-12">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading fleet configuration...</span>
      </div>
    );
  }

  const activeCategory = fleet.categories[activeCatIdx] || fleet.categories[0];

  return (
    <form onSubmit={handleSave} className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">Fleet &amp; Vehicles</h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Update vehicle photos, names, descriptions, capacities, and studio backdrop without touching code.
          </p>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F4D3F] hover:bg-[#173B30] text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{saving ? "Saving..." : "Save Fleet Changes"}</span>
        </button>
      </div>

      {message && (
        <div className="px-4 py-3 rounded-xl bg-[#E4EEEC] border border-[#1F4D3F]/20 text-xs font-medium text-[#1F4D3F]">
          {message}
        </div>
      )}

      {/* Section Header & Studio Backdrop */}
      <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
        <h2 className="text-sm font-semibold text-gray-900">Section Heading &amp; Studio Backdrop</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Eyebrow Label</label>
            <input
              type="text"
              value={fleet.eyebrow}
              onChange={(e) => setFleet({ ...fleet, eyebrow: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
            />
          </div>
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1">Section Title</label>
            <input
              type="text"
              value={fleet.title}
              onChange={(e) => setFleet({ ...fleet, title: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1">Subtitle</label>
            <input
              type="text"
              value={fleet.subtitle}
              onChange={(e) => setFleet({ ...fleet, subtitle: e.target.value })}
              className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
            />
          </div>
          <div className="md:col-span-2">
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Studio Stage Background Image
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <div className="w-40 h-20 rounded-lg overflow-hidden bg-[#141C1A] border border-gray-200 shrink-0">
                <img
                  src={fleet.studioBgImage}
                  alt="Studio backdrop"
                  className="w-full h-full object-cover"
                />
              </div>
              <div className="flex-1 w-full space-y-2">
                <input
                  type="text"
                  value={fleet.studioBgImage}
                  onChange={(e) => setFleet({ ...fleet, studioBgImage: e.target.value })}
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-xs font-mono text-gray-800"
                />
                <label className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium text-gray-800 cursor-pointer transition-colors">
                  {uploadingKey === "studioBg" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload New Backdrop</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadImage(f, "studioBg", (url) =>
                          setFleet((p) => (p ? { ...p, studioBgImage: url } : p))
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>
        </div>
      </div>

      {/* Category Tabs + Add Car Slide */}
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          {fleet.categories.map((cat, idx) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => setActiveCatIdx(idx)}
              className={`px-4 py-2 rounded-xl text-xs font-semibold uppercase tracking-wider transition-colors cursor-pointer ${
                activeCatIdx === idx
                  ? "bg-[#1F4D3F] text-white"
                  : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
              }`}
            >
              {cat.label} ({cat.vehicles.length})
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => addVehicleSlide(activeCatIdx)}
          disabled={activeCategory.vehicles.length >= 6}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-[#E4EEEC] border border-[#1F4D3F]/25 text-[#1F4D3F] text-xs font-semibold transition-colors cursor-pointer disabled:opacity-45 disabled:cursor-not-allowed"
        >
          <Plus className="w-3.5 h-3.5" />
          <span>Add Car Image / Slide</span>
        </button>
      </div>

      {/* Vehicles in Active Category */}
      <div className="grid grid-cols-1 xl:grid-cols-2 gap-6">
        {activeCategory.vehicles.map((veh, vehIdx) => (
          <div
            key={veh.id}
            className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4"
          >
            <div className="flex items-center justify-between border-b border-gray-100 pb-3 gap-2">
              <div className="flex items-center gap-2">
                <CarFront className="w-4 h-4 text-[#1F4D3F]" />
                <span className="text-sm font-semibold text-gray-900">
                  Slide {vehIdx + 1}: {veh.name}
                </span>
              </div>
              <div className="flex items-center gap-3">
                <label className="inline-flex items-center gap-1.5 text-xs text-gray-600 cursor-pointer">
                  <input
                    type="checkbox"
                    checked={Boolean(veh.isEco)}
                    onChange={(e) =>
                      updateVehicle(activeCatIdx, vehIdx, { isEco: e.target.checked })
                    }
                  />
                  <span>Eco Badge</span>
                </label>
                {activeCategory.vehicles.length > 1 && (
                  <button
                    type="button"
                    onClick={() => deleteVehicleSlide(activeCatIdx, vehIdx)}
                    title="Delete this car slide"
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/70 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete Slide</span>
                  </button>
                )}
              </div>
            </div>

            {/* Image Preview, Upload & Delete */}
            <div className="flex flex-col sm:flex-row items-center gap-4 p-3 rounded-xl bg-[#141C1A] border border-gray-200">
              <div className="w-44 h-24 flex items-center justify-center shrink-0 rounded-lg bg-white/[0.04] border border-white/10">
                {veh.image ? (
                  <img
                    src={veh.image}
                    alt={veh.name}
                    className="max-w-full max-h-full object-contain"
                  />
                ) : (
                  <div className="flex flex-col items-center gap-1 text-white/45 text-[11px]">
                    <ImageOff className="w-5 h-5" />
                    <span>No image</span>
                  </div>
                )}
              </div>
              <div className="flex-1 w-full space-y-2">
                <input
                  type="text"
                  value={veh.image}
                  placeholder="/images/... or upload below"
                  onChange={(e) =>
                    updateVehicle(activeCatIdx, vehIdx, { image: e.target.value })
                  }
                  className="w-full px-3 py-1.5 rounded-lg bg-white/10 border border-white/15 text-xs font-mono text-white placeholder-white/40"
                />
                <div className="flex flex-wrap items-center gap-2">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#DDE8E7] hover:bg-white text-[#141C1A] text-xs font-semibold cursor-pointer transition-colors">
                    {uploadingKey === veh.id ? (
                      <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    ) : (
                      <Upload className="w-3.5 h-3.5" />
                    )}
                    <span>{veh.image ? "Replace Image" : "Upload Car Image"}</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadImage(f, veh.id, (url) =>
                            updateVehicle(activeCatIdx, vehIdx, { image: url })
                          );
                        }
                        e.target.value = "";
                      }}
                    />
                  </label>
                  {veh.image && (
                    <button
                      type="button"
                      onClick={() => updateVehicle(activeCatIdx, vehIdx, { image: "" })}
                      className="inline-flex items-center gap-1 px-3 py-1.5 rounded-lg bg-red-500/15 hover:bg-red-500/25 border border-red-400/35 text-red-200 text-xs font-medium cursor-pointer transition-colors"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                      <span>Remove Image</span>
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div className="sm:col-span-3">
                <label className="block text-xs font-medium text-gray-600 mb-1">Vehicle Title</label>
                <input
                  type="text"
                  value={veh.name}
                  onChange={(e) =>
                    updateVehicle(activeCatIdx, vehIdx, { name: e.target.value })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Passengers</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={veh.guests}
                  onChange={(e) =>
                    updateVehicle(activeCatIdx, vehIdx, { guests: Number(e.target.value) || 1 })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Luggage</label>
                <input
                  type="number"
                  min={1}
                  max={20}
                  value={veh.luggage}
                  onChange={(e) =>
                    updateVehicle(activeCatIdx, vehIdx, { luggage: Number(e.target.value) || 1 })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Booking Class</label>
                <select
                  value={veh.modalValue}
                  onChange={(e) =>
                    updateVehicle(activeCatIdx, vehIdx, { modalValue: e.target.value })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 bg-white"
                >
                  <option value="Executive Sedan">Executive Sedan</option>
                  <option value="Luxury SUV">Luxury SUV</option>
                  <option value="Executive Van">Executive Van</option>
                </select>
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <textarea
                rows={3}
                value={veh.description}
                onChange={(e) =>
                  updateVehicle(activeCatIdx, vehIdx, { description: e.target.value })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm text-gray-900 resize-none"
              />
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">
                Highlights (one per line)
              </label>
              <textarea
                rows={3}
                value={veh.features.map((f) => f.text).join("\n")}
                onChange={(e) => {
                  const lines = e.target.value.split("\n");
                  const icons: Array<"car" | "globe" | "amenities" | "eco"> = [
                    "car",
                    "globe",
                    "amenities",
                    "eco",
                  ];
                  updateVehicle(activeCatIdx, vehIdx, {
                    features: lines.map((text, idx) => ({
                      icon: veh.features[idx]?.icon || icons[idx % icons.length],
                      text,
                    })),
                  });
                }}
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-xs text-gray-900"
              />
            </div>
          </div>
        ))}
      </div>
    </form>
  );
}
