"use client";

import React, { useEffect, useState } from "react";
import { Check, ShieldCheck } from "lucide-react";

interface IntegrationsState {
  googleSiteVerification: string;
  gtmId: string;
  gtmEnabled: boolean;
  ga4Id: string;
  ga4Enabled: boolean;
  metaPixelId: string;
  metaPixelEnabled: boolean;
  facebookDomainVerification: string;
  bingVerification: string;
  clarityId: string;
  clarityEnabled: boolean;
}

const INITIAL: IntegrationsState = {
  googleSiteVerification: "",
  gtmId: "",
  gtmEnabled: false,
  ga4Id: "",
  ga4Enabled: false,
  metaPixelId: "",
  metaPixelEnabled: false,
  facebookDomainVerification: "",
  bingVerification: "",
  clarityId: "",
  clarityEnabled: false,
};

export default function AdminIntegrationsPage() {
  const [form, setForm] = useState<IntegrationsState>(INITIAL);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/integrations")
      .then((r) => r.json())
      .then((data) => {
        if (data.config) {
          setForm({
            googleSiteVerification: data.config.googleSiteVerification || "",
            gtmId: data.config.gtmId || "",
            gtmEnabled: Boolean(data.config.gtmEnabled),
            ga4Id: data.config.ga4Id || "",
            ga4Enabled: Boolean(data.config.ga4Enabled),
            metaPixelId: data.config.metaPixelId || "",
            metaPixelEnabled: Boolean(data.config.metaPixelEnabled),
            facebookDomainVerification: data.config.facebookDomainVerification || "",
            bingVerification: data.config.bingVerification || "",
            clarityId: data.config.clarityId || "",
            clarityEnabled: Boolean(data.config.clarityEnabled),
          });
        }
      })
      .catch(() => {});
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setMessage(null);
    setError(null);

    const res = await fetch("/api/admin/integrations", {
      method: "PUT",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(form),
    });
    const data = await res.json();
    setSaving(false);

    if (!res.ok) {
      setError(data.error || "Failed to save settings");
      return;
    }
    setMessage("Verification tags & tracking pixels updated on live website!");
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-xl font-bold text-gray-900">Verification &amp; Analytics Pixels</h1>
        <p className="text-xs text-gray-500">
          Connect Google Search Console, Google Tag Manager, GA4, Meta/Facebook Pixel, Bing Webmaster, and Microsoft Clarity.
        </p>
      </div>

      {message && (
        <div className="px-4 py-3 rounded-xl bg-emerald-50 border border-emerald-200 text-xs font-medium text-emerald-800 flex items-center gap-2">
          <Check className="w-4 h-4 shrink-0" />
          <span>{message}</span>
        </div>
      )}
      {error && (
        <div className="px-4 py-3 rounded-xl bg-red-50 border border-red-200 text-xs font-medium text-red-700">
          {error}
        </div>
      )}

      <form onSubmit={handleSave} className="space-y-5 max-w-3xl text-xs">
        {/* Domain & Search Console Verification */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-4">
          <div className="flex items-center gap-2 text-sm font-bold text-gray-900">
            <ShieldCheck className="w-4 h-4 text-[#C5A059]" />
            <span>Search Engine &amp; Domain Verification Meta Tags</span>
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Google Search Console (`google-site-verification` content value)
            </label>
            <input
              value={form.googleSiteVerification}
              onChange={(e) => setForm({ ...form, googleSiteVerification: e.target.value })}
              placeholder="e.g. abc123XYZ_verification_token"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Facebook / Meta Domain Verification (`facebook-domain-verification`)
            </label>
            <input
              value={form.facebookDomainVerification}
              onChange={(e) => setForm({ ...form, facebookDomainVerification: e.target.value })}
              placeholder="e.g. 9f8a7b6c5d4e3f2a1b0c"
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono"
            />
          </div>

          <div>
            <label className="block font-semibold text-gray-700 mb-1">
              Bing Webmaster Tools (`msvalidate.01`)
            </label>
            <input
              value={form.bingVerification}
              onChange={(e) => setForm({ ...form, bingVerification: e.target.value })}
              placeholder="e.g. A1B2C3D4E5F6..."
              className="w-full px-3.5 py-2.5 rounded-xl border border-gray-200 font-mono"
            />
          </div>
        </div>

        {/* Analytics & Ad Pixels */}
        <div className="bg-white rounded-2xl border border-gray-200 p-6 shadow-sm space-y-5">
          <div className="text-sm font-bold text-gray-900">Tracking &amp; Conversion Pixels</div>

          {/* GTM */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Google Tag Manager (GTM)</span>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.gtmEnabled}
                  onChange={(e) => setForm({ ...form, gtmEnabled: e.target.checked })}
                />
                <span>Enabled</span>
              </label>
            </div>
            <input
              value={form.gtmId}
              onChange={(e) => setForm({ ...form, gtmId: e.target.value })}
              placeholder="GTM-XXXXXXX"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white font-mono"
            />
          </div>

          {/* GA4 */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Google Analytics 4 (GA4)</span>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.ga4Enabled}
                  onChange={(e) => setForm({ ...form, ga4Enabled: e.target.checked })}
                />
                <span>Enabled</span>
              </label>
            </div>
            <input
              value={form.ga4Id}
              onChange={(e) => setForm({ ...form, ga4Id: e.target.value })}
              placeholder="G-XXXXXXXXXX"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white font-mono"
            />
          </div>

          {/* Meta Pixel */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Meta / Facebook Pixel</span>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.metaPixelEnabled}
                  onChange={(e) => setForm({ ...form, metaPixelEnabled: e.target.checked })}
                />
                <span>Enabled</span>
              </label>
            </div>
            <input
              value={form.metaPixelId}
              onChange={(e) => setForm({ ...form, metaPixelId: e.target.value })}
              placeholder="Numeric Pixel ID (e.g. 123456789012345)"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white font-mono"
            />
          </div>

          {/* Microsoft Clarity */}
          <div className="p-4 rounded-xl bg-gray-50 border border-gray-100 space-y-2.5">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-gray-900">Microsoft Clarity</span>
              <label className="inline-flex items-center gap-2 cursor-pointer">
                <input
                  type="checkbox"
                  checked={form.clarityEnabled}
                  onChange={(e) => setForm({ ...form, clarityEnabled: e.target.checked })}
                />
                <span>Enabled</span>
              </label>
            </div>
            <input
              value={form.clarityId}
              onChange={(e) => setForm({ ...form, clarityId: e.target.value })}
              placeholder="Clarity Project ID"
              className="w-full px-3.5 py-2 rounded-xl border border-gray-200 bg-white font-mono"
            />
          </div>
        </div>

        <button
          type="submit"
          disabled={saving}
          className="px-6 py-3 rounded-xl bg-[#0B0E14] text-white font-semibold hover:bg-gray-800 cursor-pointer disabled:opacity-50"
        >
          {saving ? "Saving..." : "Save & Activate Integrations"}
        </button>
      </form>
    </div>
  );
}
