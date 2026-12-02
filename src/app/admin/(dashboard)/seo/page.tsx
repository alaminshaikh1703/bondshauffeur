"use client";

import React, { useEffect, useState } from "react";
import { Check } from "lucide-react";

type PageKey = "global" | "home" | "services";

interface SeoItem {
  pageKey: PageKey;
  metaTitle: string;
  metaDescription: string;
  keywords: string;
  canonicalUrl: string;
  ogTitle: string;
  ogDescription: string;
  ogImageUrl: string;
  noIndex: boolean;
}

const EMPTY_SEO = (pageKey: PageKey): SeoItem => ({
  pageKey,
  metaTitle: "",
  metaDescription: "",
  keywords: "",
  canonicalUrl: "",
  ogTitle: "",
  ogDescription: "",
  ogImageUrl: "",
  noIndex: false,
});

export default function AdminSeoPage() {
  const [activeKey, setActiveKey] = useState<PageKey>("global");
  const [configs, setConfigs] = useState<Record<PageKey, SeoItem>>({
    global: EMPTY_SEO("global"),
    home: EMPTY_SEO("home"),
    services: EMPTY_SEO("services"),
  });
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/seo")
      .then((r) => r.json())
      .then((data) => {
        if (Array.isArray(data.configs)) {
          setConfigs((prev) => {
            const next = { ...prev };
            for (const c of data.configs) {
              if (c.pageKey === "global" || c.pageKey === "home" || c.pageKey === "services") {
                next[c.pageKey as PageKey] = {
                  pageKey: c.pageKey,
                  metaTitle: c.metaTitle || "",
                  metaDescription: c.metaDescription || "",
                  keywords: c.keywords || "",
                  canonicalUrl: c.canonicalUrl || "",
                  ogTitle: c.ogTitle || "",
                  ogDescription: c.ogDescription || "",
                  ogImageUrl: c.ogImageUrl || "",
                  noIndex: Boolean(c.noIndex),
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
  const update = (patch: Partial<SeoItem>) =>
    setConfigs((prev) => ({ ...prev, [activeKey]: { ...prev[activeKey], ...patch } }));

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    const res = await fetch("/api/admin/seo", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(current),
    });
    const data = await res.json();
    setSaving(false);
    setMessage(res.ok ? `SEO settings for "${activeKey}" published!` : data.error || "Save failed");
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div>
          <h1 className="text-xl font-bold text-gray-900">SEO Implementation</h1>
          <p className="text-xs text-gray-500">
            Configure meta titles, descriptions, OpenGraph tags, canonical URLs, and indexing rules.
          </p>
        </div>

        <div className="inline-flex rounded-xl bg-white border border-gray-200 p-1 self-start">
          {(["global", "home", "services"] as const).map((k) => (
            <button
              key={k}
              type="button"
              onClick={() => {
                setActiveKey(k);
                setMessage(null);
              }}
              className={`px-4 py-1.5 rounded-lg text-xs font-semibold capitalize cursor-pointer ${
                activeKey === k ? "bg-[#0B0E14] text-white" : "text-gray-600 hover:text-gray-900"
              }`}
            >
              {k}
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

      <form
        onSubmit={handleSave}
        className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4 text-xs max-w-3xl"
      >
        <div>
          <label className="block font-semibold text-gray-700 mb-1">Meta Title *</label>
          <input
            required
            value={current.metaTitle}
            onChange={(e) => update({ metaTitle: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">Meta Description *</label>
          <textarea
            required
            rows={3}
            value={current.metaDescription}
            onChange={(e) => update({ metaDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Keywords (comma-separated)</label>
            <input
              value={current.keywords}
              onChange={(e) => update({ keywords: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">Canonical URL</label>
            <input
              value={current.canonicalUrl}
              onChange={(e) => update({ canonicalUrl: e.target.value })}
              placeholder="https://bondchauffeur.co.nz"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="block font-semibold text-gray-700 mb-1">OpenGraph Title</label>
            <input
              value={current.ogTitle}
              onChange={(e) => update({ ogTitle: e.target.value })}
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
          <div>
            <label className="block font-semibold text-gray-700 mb-1">OpenGraph Image URL</label>
            <input
              value={current.ogImageUrl}
              onChange={(e) => update({ ogImageUrl: e.target.value })}
              placeholder="/hero-bg.webp"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
            />
          </div>
        </div>

        <div>
          <label className="block font-semibold text-gray-700 mb-1">OpenGraph Description</label>
          <textarea
            rows={2}
            value={current.ogDescription}
            onChange={(e) => update({ ogDescription: e.target.value })}
            className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200"
          />
        </div>

        <label className="inline-flex items-center gap-2 cursor-pointer pt-1">
          <input
            type="checkbox"
            checked={current.noIndex}
            onChange={(e) => update({ noIndex: e.target.checked })}
          />
          <span className="font-medium text-gray-700">Set robots noindex, nofollow (hide from search engines)</span>
        </label>

        <div className="pt-2">
          <button
            type="submit"
            disabled={saving}
            className="px-6 py-2.5 rounded-xl bg-[#0B0E14] text-white font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
          >
            {saving ? "Saving..." : "Save SEO Settings"}
          </button>
        </div>
      </form>
    </div>
  );
}
