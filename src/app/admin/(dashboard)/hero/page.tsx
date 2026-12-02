"use client";

import React, { useEffect, useState } from "react";
import { Upload, Film, Image as ImageIcon, Check, Loader2 } from "lucide-react";

interface HeroConfigItem {
  pageKey: "home" | "services";
  mediaType: "image" | "video";
  mediaUrl: string;
  posterUrl: string;
  headline: string;
  subheadline: string;
  overlayOpacity: number;
}

const DEFAULTS: Record<"home" | "services", HeroConfigItem> = {
  home: {
    pageKey: "home",
    mediaType: "image",
    mediaUrl: "/hero-bg.webp",
    posterUrl: "",
    headline: "Every journey. Considered.",
    subheadline: "Seamless airport transfers, hourly private standby, and handcrafted New Zealand escapes.",
    overlayOpacity: 40,
  },
  services: {
    pageKey: "services",
    mediaType: "image",
    mediaUrl: "/images/services-hero-bg.jpg",
    posterUrl: "",
    headline: "What we curate, discreetly.",
    subheadline: "Where your time is honoured, your comfort is curated, and every journey across New Zealand is quietly exceptional.",
    overlayOpacity: 35,
  },
};

export default function AdminHeroPage() {
  const [activeKey, setActiveKey] = useState<"home" | "services">("home");
  const [configs, setConfigs] = useState<Record<"home" | "services", HeroConfigItem>>(DEFAULTS);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/hero")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.configs)) {
          setConfigs((prev) => {
            const next = { ...prev };
            for (const c of data.configs) {
              if (c.pageKey === "home" || c.pageKey === "services") {
                next[c.pageKey as "home" | "services"] = {
                  pageKey: c.pageKey,
                  mediaType: c.mediaType === "video" ? "video" : "image",
                  mediaUrl: c.mediaUrl || prev[c.pageKey as "home" | "services"].mediaUrl,
                  posterUrl: c.posterUrl || "",
                  headline: c.headline || "",
                  subheadline: c.subheadline || "",
                  overlayOpacity: typeof c.overlayOpacity === "number" ? c.overlayOpacity : 40,
                };
              }
            }
            return next;
          });
        }
      })
      .catch(() => {});
  }, []);

  const current = configs[activeKey];

  const updateCurrent = (patch: Partial<HeroConfigItem>) => {
    setConfigs((prev) => ({
      ...prev,
      [activeKey]: { ...prev[activeKey], ...patch },
    }));
  };

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setMessage(null);

    const formData = new FormData();
    formData.append("file", file);

    try {
      const res = await fetch("/api/admin/upload", {
        method: "POST",
        body: formData,
      });
      const data = await res.json();
      if (!res.ok) {
        setMessage(data.error || "Upload failed");
      } else {
        updateCurrent({
          mediaUrl: data.url,
          mediaType: data.mediaType === "video" ? "video" : "image",
        });
        setMessage(`Uploaded ${data.mediaType} successfully. Click Save to publish.`);
      }
    } catch {
      setMessage("Upload failed. Please try again.");
    } finally {
      setUploading(false);
    }
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);

    const res = await fetch("/api/admin/hero", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(current),
    });
    const data = await res.json();
    setSaving(false);
    setMessage(res.ok ? "Hero settings published to live site!" : data.error || "Save failed");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">Hero Media &amp; Copy</h1>
          <p className="text-xs text-gray-500">
            Switch between Hero Image or Video (MP4/WebM), upload files to your VPS disk, and update hero copy.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-gray-200 p-1 self-start">
          {(["home", "services"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setActiveKey(k);
                setMessage(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer transition-colors ${
                activeKey === k ? "bg-[#0B0E14] text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {k} Hero
            </button>
          ))}
        </div>
      </div>

      {message && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        {/* Form */}
        <form
          onSubmit={handleSave}
          className="lg:col-span-7 bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5"
        >
          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-2">Media Type</label>
            <div className="grid grid-cols-2 gap-3">
              <button
                type="button"
                onClick={() => updateCurrent({ mediaType: "image" })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  current.mediaType === "image"
                    ? "bg-[#0B0E14] text-white border-[#0B0E14]"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                <ImageIcon className="w-4 h-4" />
                <span>Hero Image</span>
              </button>
              <button
                type="button"
                onClick={() => updateCurrent({ mediaType: "video" })}
                className={`flex items-center justify-center gap-2 py-2.5 rounded-xl border text-xs font-semibold cursor-pointer ${
                  current.mediaType === "video"
                    ? "bg-[#0B0E14] text-white border-[#0B0E14]"
                    : "bg-white text-gray-700 border-gray-200 hover:bg-gray-50"
                }`}
              >
                <Film className="w-4 h-4" />
                <span>Hero Video (MP4/WebM)</span>
              </button>
            </div>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">
              Upload Image or Video (JPG, PNG, WebP up to 10MB · MP4/WebM up to 50MB)
            </label>
            <label className="flex items-center justify-center gap-2 w-full py-3.5 px-4 rounded-xl border-2 border-dashed border-gray-300 hover:border-gray-500 bg-gray-50 cursor-pointer text-xs font-medium text-gray-700 transition-colors">
              {uploading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Upload className="w-4 h-4" />}
              <span>{uploading ? "Uploading to server..." : "Choose image or video file"}</span>
              <input
                type="file"
                accept="image/jpeg,image/png,image/webp,image/avif,video/mp4,video/webm"
                onChange={handleFileUpload}
                className="hidden"
              />
            </label>
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Media URL</label>
            <input
              type="text"
              required
              value={current.mediaUrl}
              onChange={(e) => updateCurrent({ mediaUrl: e.target.value })}
              placeholder="/hero-bg.webp or /api/uploads/videos/..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Headline</label>
            <input
              type="text"
              required
              value={current.headline}
              onChange={(e) => updateCurrent({ headline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold text-gray-700 mb-1.5">Subheadline</label>
            <textarea
              rows={2}
              required
              value={current.subheadline}
              onChange={(e) => updateCurrent({ subheadline: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 text-xs"
            />
          </div>

          <div>
            <div className="flex justify-between text-xs font-semibold text-gray-700 mb-1">
              <label>Dark Overlay Opacity</label>
              <span>{current.overlayOpacity}%</span>
            </div>
            <input
              type="range"
              min={0}
              max={85}
              value={current.overlayOpacity}
              onChange={(e) => updateCurrent({ overlayOpacity: Number(e.target.value) })}
              className="w-full"
            />
          </div>

          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#0B0E14] text-white text-xs font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
          >
            {saving ? "Publishing..." : "Save & Publish Hero"}
          </button>
        </form>

        {/* Live Preview */}
        <div className="lg:col-span-5 bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3">
          <div className="text-xs font-semibold text-gray-700">Live Preview</div>
          <div className="relative rounded-xl overflow-hidden aspect-[16/10] bg-[#0B0E14] flex items-end p-5">
            {current.mediaType === "video" ? (
              <video
                key={current.mediaUrl}
                src={current.mediaUrl}
                autoPlay
                muted
                loop
                playsInline
                className="absolute inset-0 w-full h-full object-cover"
              />
            ) : (
              <img
                src={current.mediaUrl}
                alt="Hero preview"
                className="absolute inset-0 w-full h-full object-cover"
              />
            )}
            <div
              className="absolute inset-0 bg-black"
              style={{ opacity: current.overlayOpacity / 100 }}
            />
            <div className="relative z-10 text-white">
              <h3 className="text-lg font-serif leading-tight">{current.headline}</h3>
              <p className="text-[11px] text-white/80 mt-1 line-clamp-2">{current.subheadline}</p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
