"use client";

import React, { useEffect, useState } from "react";
import { Upload, Check, Loader2, Plus, Trash2, ImageOff } from "lucide-react";
import type { SiteContentMap, SiteSectionKey } from "@/lib/siteContent";

type ContentTab = "approach" | "partners" | "destinations" | "footer";

const TABS: { key: ContentTab; label: string }[] = [
  { key: "approach", label: "The Bond Approach" },
  { key: "partners", label: "Partners" },
  { key: "destinations", label: "Destinations & Map" },
  { key: "footer", label: "Footer & Contact" },
];

export default function AdminContentPage() {
  const [activeTab, setActiveTab] = useState<ContentTab>("approach");
  const [content, setContent] = useState<SiteContentMap | null>(null);
  const [uploadingKey, setUploadingKey] = useState<string | null>(null);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetch("/api/admin/content")
      .then((r) => r.json())
      .then((d) => {
        if (d?.content) setContent(d.content);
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
        setMessage("Image uploaded. Click Save Changes to publish.");
      } else {
        setMessage(data.error || "Upload failed.");
      }
    } catch {
      setMessage("Upload error. Please try again.");
    } finally {
      setUploadingKey(null);
    }
  };

  const handleSave = async (sectionKey: SiteSectionKey) => {
    if (!content) return;
    setSaving(true);
    setMessage(null);
    try {
      const res = await fetch("/api/admin/content", {
        method: "PUT",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ sectionKey, data: content[sectionKey] }),
      });
      if (res.ok) {
        setMessage("Changes saved and published live.");
      } else {
        const d = await res.json();
        setMessage(d.error || "Save failed.");
      }
    } catch {
      setMessage("Network error while saving.");
    } finally {
      setSaving(false);
    }
  };

  if (!content) {
    return (
      <div className="flex items-center gap-2 text-sm text-gray-500 py-12">
        <Loader2 className="w-4 h-4 animate-spin" />
        <span>Loading page content...</span>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900">
            Page Content &amp; Images
          </h1>
          <p className="text-xs sm:text-sm text-gray-500 mt-0.5">
            Edit headlines, descriptions, destination photos, map backdrop, and footer contact details without touching code.
          </p>
        </div>

        <button
          type="button"
          onClick={() => handleSave(activeTab)}
          disabled={saving}
          className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-[#1F4D3F] hover:bg-[#173B30] text-white text-xs font-semibold tracking-wide transition-colors cursor-pointer disabled:opacity-60"
        >
          {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="w-4 h-4" />}
          <span>{saving ? "Saving..." : "Save Section"}</span>
        </button>
      </div>

      {/* Tabs */}
      <div className="flex flex-wrap gap-2">
        {TABS.map((t) => (
          <button
            key={t.key}
            type="button"
            onClick={() => {
              setActiveTab(t.key);
              setMessage(null);
            }}
            className={`px-4 py-2 rounded-xl text-xs font-semibold transition-colors cursor-pointer ${
              activeTab === t.key
                ? "bg-[#1F4D3F] text-white"
                : "bg-white border border-gray-200 text-gray-700 hover:bg-gray-50"
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {message && (
        <div className="px-4 py-3 rounded-xl bg-[#E4EEEC] border border-[#1F4D3F]/20 text-xs font-medium text-[#1F4D3F]">
          {message}
        </div>
      )}

      {/* TAB 1: THE BOND APPROACH */}
      {activeTab === "approach" && (
        <div className="space-y-5">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-gray-900">Section Header</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={content.approach.eyebrow}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      approach: { ...content.approach, eyebrow: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Heading</label>
                <input
                  type="text"
                  value={content.approach.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      approach: { ...content.approach, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Subtitle</label>
                <textarea
                  rows={2}
                  value={content.approach.subtitle}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      approach: { ...content.approach, subtitle: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm resize-none"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {content.approach.cards.map((card, idx) => (
              <div
                key={idx}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3"
              >
                <div className="text-xs font-semibold uppercase tracking-wider text-[#1F4D3F]">
                  Pillar {idx + 1}
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Title</label>
                  <input
                    type="text"
                    value={card.title}
                    onChange={(e) => {
                      const cards = content.approach.cards.map((c, i) =>
                        i === idx ? { ...c, title: e.target.value } : c
                      );
                      setContent({ ...content, approach: { ...content.approach, cards } });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Lead Line</label>
                  <input
                    type="text"
                    value={card.lead || ""}
                    onChange={(e) => {
                      const cards = content.approach.cards.map((c, i) =>
                        i === idx ? { ...c, lead: e.target.value } : c
                      );
                      setContent({ ...content, approach: { ...content.approach, cards } });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                  <textarea
                    rows={3}
                    value={card.description}
                    onChange={(e) => {
                      const cards = content.approach.cards.map((c, i) =>
                        i === idx ? { ...c, description: e.target.value } : c
                      );
                      setContent({ ...content, approach: { ...content.approach, cards } });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm resize-none"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 2: PARTNERS */}
      {activeTab === "partners" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-semibold text-gray-900">Partners Section Header</h2>
              <button
                type="button"
                onClick={() => {
                  if (content.partners.items.length >= 16) return;
                  setContent({
                    ...content,
                    partners: {
                      ...content.partners,
                      items: [
                        ...content.partners.items,
                        {
                          id: `partner-${Date.now()}`,
                          name: "New Partner",
                          logoUrl: "",
                          websiteUrl: "",
                        },
                      ],
                    },
                  });
                }}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl bg-[#E4EEEC] hover:bg-[#DDE8E7] text-[#1F4D3F] text-xs font-semibold transition-colors cursor-pointer"
              >
                <Plus className="w-3.5 h-3.5" />
                <span>Add Partner</span>
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Eyebrow (optional)</label>
                <input
                  type="text"
                  value={content.partners.eyebrow}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      partners: { ...content.partners, eyebrow: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Section Title</label>
                <input
                  type="text"
                  value={content.partners.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      partners: { ...content.partners, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
            {content.partners.items.map((partner, idx) => (
              <div
                key={partner.id || idx}
                className="bg-white rounded-2xl border border-gray-200 p-5 shadow-sm space-y-3.5"
              >
                <div className="flex items-center justify-between border-b border-gray-100 pb-2.5">
                  <span className="text-xs font-semibold uppercase tracking-wider text-[#1F4D3F]">
                    Partner {idx + 1}
                  </span>
                  <button
                    type="button"
                    onClick={() => {
                      setContent({
                        ...content,
                        partners: {
                          ...content.partners,
                          items: content.partners.items.filter((_, i) => i !== idx),
                        },
                      });
                    }}
                    className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200/70 transition-colors cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    <span>Delete</span>
                  </button>
                </div>

                {/* Logo Preview + Upload + Remove */}
                <div className="flex items-center gap-4 p-3 rounded-xl bg-[#F6F9F8] border border-gray-200">
                  <div className="w-28 h-14 rounded-lg bg-white border border-gray-200 flex items-center justify-center p-2 shrink-0">
                    {partner.logoUrl ? (
                      <img
                        src={partner.logoUrl}
                        alt={partner.name}
                        className="max-w-full max-h-full object-contain"
                      />
                    ) : (
                      <ImageOff className="w-4 h-4 text-gray-400" />
                    )}
                  </div>
                  <div className="flex-1 flex flex-wrap items-center gap-2">
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#1F4D3F] hover:bg-[#173B30] text-white text-xs font-medium cursor-pointer transition-colors">
                      {uploadingKey === `partner-${partner.id}` ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>{partner.logoUrl ? "Replace Logo" : "Upload Logo"}</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadImage(f, `partner-${partner.id}`, (url) => {
                              setContent((prev) => {
                                if (!prev) return prev;
                                const items = prev.partners.items.map((p, i) =>
                                  i === idx ? { ...p, logoUrl: url } : p
                                );
                                return { ...prev, partners: { ...prev.partners, items } };
                              });
                            });
                          }
                          e.target.value = "";
                        }}
                      />
                    </label>
                    {partner.logoUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          const items = content.partners.items.map((p, i) =>
                            i === idx ? { ...p, logoUrl: "" } : p
                          );
                          setContent({ ...content, partners: { ...content.partners, items } });
                        }}
                        className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-lg text-xs font-medium text-red-600 hover:bg-red-50 border border-red-200 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        <span>Remove Logo</span>
                      </button>
                    )}
                  </div>
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">Partner Name</label>
                  <input
                    type="text"
                    value={partner.name}
                    onChange={(e) => {
                      const items = content.partners.items.map((p, i) =>
                        i === idx ? { ...p, name: e.target.value } : p
                      );
                      setContent({ ...content, partners: { ...content.partners, items } });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-sm"
                  />
                </div>

                <div>
                  <label className="block text-xs font-medium text-gray-600 mb-1">
                    Website URL (optional)
                  </label>
                  <input
                    type="text"
                    value={partner.websiteUrl || ""}
                    placeholder="https://partner-website.co.nz"
                    onChange={(e) => {
                      const items = content.partners.items.map((p, i) =>
                        i === idx ? { ...p, websiteUrl: e.target.value } : p
                      );
                      setContent({ ...content, partners: { ...content.partners, items } });
                    }}
                    className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono"
                  />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 3: DESTINATIONS & MAP */}
      {activeTab === "destinations" && (
        <div className="space-y-6">
          <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-4">
            <h2 className="text-sm font-semibold text-gray-900">Header &amp; Map Background</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Eyebrow</label>
                <input
                  type="text"
                  value={content.destinations.eyebrow}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      destinations: { ...content.destinations, eyebrow: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs font-medium text-gray-600 mb-1">Button Text</label>
                <input
                  type="text"
                  value={content.destinations.buttonText}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      destinations: { ...content.destinations, buttonText: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Main Heading</label>
                <input
                  type="text"
                  value={content.destinations.title}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      destinations: { ...content.destinations, title: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
                <textarea
                  rows={2}
                  value={content.destinations.description}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      destinations: { ...content.destinations, description: e.target.value },
                    })
                  }
                  className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm resize-none"
                />
              </div>
              <div className="md:col-span-2">
                <label className="block text-xs font-medium text-gray-600 mb-1.5">
                  Map Section Background Image
                </label>
                <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                  <img
                    src={content.destinations.mapBgImage}
                    alt="Map backdrop"
                    className="w-40 h-24 rounded-lg object-cover border border-gray-200"
                  />
                  <div className="flex-1 w-full space-y-2">
                    <input
                      type="text"
                      value={content.destinations.mapBgImage}
                      onChange={(e) =>
                        setContent({
                          ...content,
                          destinations: { ...content.destinations, mapBgImage: e.target.value },
                        })
                      }
                      className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium cursor-pointer">
                      {uploadingKey === "mapBg" ? (
                        <Loader2 className="w-3.5 h-3.5 animate-spin" />
                      ) : (
                        <Upload className="w-3.5 h-3.5" />
                      )}
                      <span>Upload Map Background</span>
                      <input
                        type="file"
                        accept="image/*"
                        className="hidden"
                        onChange={(e) => {
                          const f = e.target.files?.[0];
                          if (f) {
                            uploadImage(f, "mapBg", (url) =>
                              setContent((p) =>
                                p
                                  ? { ...p, destinations: { ...p.destinations, mapBgImage: url } }
                                  : p
                              )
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

          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-5">
            {content.destinations.cards.map((card, idx) => (
              <div
                key={card.id}
                className="bg-white rounded-2xl border border-gray-200 p-4 shadow-sm space-y-3"
              >
                <div className="relative h-32 rounded-xl overflow-hidden bg-gray-100">
                  <img
                    src={card.image}
                    alt={card.title}
                    className="w-full h-full object-cover"
                  />
                  <label className="absolute bottom-2 right-2 inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-black/75 hover:bg-black text-white text-[11px] font-medium cursor-pointer">
                    {uploadingKey === `dest-${card.id}` ? (
                      <Loader2 className="w-3 h-3 animate-spin" />
                    ) : (
                      <Upload className="w-3 h-3" />
                    )}
                    <span>Change Photo</span>
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const f = e.target.files?.[0];
                        if (f) {
                          uploadImage(f, `dest-${card.id}`, (url) => {
                            setContent((p) => {
                              if (!p) return p;
                              const cards = p.destinations.cards.map((c, i) =>
                                i === idx ? { ...c, image: url } : c
                              );
                              return { ...p, destinations: { ...p.destinations, cards } };
                            });
                          });
                        }
                      }}
                    />
                  </label>
                </div>

                <input
                  type="text"
                  value={card.title}
                  onChange={(e) => {
                    const cards = content.destinations.cards.map((c, i) =>
                      i === idx ? { ...c, title: e.target.value } : c
                    );
                    setContent({ ...content, destinations: { ...content.destinations, cards } });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-sm font-semibold"
                />
                <input
                  type="text"
                  value={card.subtitle}
                  onChange={(e) => {
                    const cards = content.destinations.cards.map((c, i) =>
                      i === idx ? { ...c, subtitle: e.target.value } : c
                    );
                    setContent({ ...content, destinations: { ...content.destinations, cards } });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs text-gray-600"
                />
                <textarea
                  rows={2}
                  value={card.highlights}
                  onChange={(e) => {
                    const cards = content.destinations.cards.map((c, i) =>
                      i === idx ? { ...c, highlights: e.target.value } : c
                    );
                    setContent({ ...content, destinations: { ...content.destinations, cards } });
                  }}
                  className="w-full px-3 py-1.5 rounded-lg border border-gray-200 text-xs resize-none"
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* TAB 4: FOOTER & CONTACT */}
      {activeTab === "footer" && (
        <div className="bg-white rounded-2xl border border-gray-200 p-5 sm:p-6 shadow-sm space-y-5">
          <div>
            <label className="block text-xs font-medium text-gray-600 mb-1.5">
              Footer Background Photo
            </label>
            <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
              <img
                src={content.footer.bgImage}
                alt="Footer background"
                className="w-44 h-24 rounded-lg object-cover border border-gray-200"
              />
              <div className="flex-1 w-full space-y-2">
                <input
                  type="text"
                  value={content.footer.bgImage}
                  onChange={(e) =>
                    setContent({
                      ...content,
                      footer: { ...content.footer, bgImage: e.target.value },
                    })
                  }
                  className="w-full px-3 py-2 rounded-lg border border-gray-200 text-xs font-mono"
                />
                <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-gray-100 hover:bg-gray-200 text-xs font-medium cursor-pointer">
                  {uploadingKey === "footerBg" ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Upload className="w-3.5 h-3.5" />
                  )}
                  <span>Upload Footer Photo</span>
                  <input
                    type="file"
                    accept="image/*"
                    className="hidden"
                    onChange={(e) => {
                      const f = e.target.files?.[0];
                      if (f) {
                        uploadImage(f, "footerBg", (url) =>
                          setContent((p) =>
                            p ? { ...p, footer: { ...p.footer, bgImage: url } } : p
                          )
                        );
                      }
                    }}
                  />
                </label>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Eyebrow</label>
              <input
                type="text"
                value={content.footer.eyebrow}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, eyebrow: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Headline</label>
              <input
                type="text"
                value={content.footer.headline}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, headline: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div className="md:col-span-2">
              <label className="block text-xs font-medium text-gray-600 mb-1">Description</label>
              <textarea
                rows={2}
                value={content.footer.description}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, description: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm resize-none"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">CTA Button Text</label>
              <input
                type="text"
                value={content.footer.ctaLabel}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, ctaLabel: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Location Badge</label>
              <input
                type="text"
                value={content.footer.locationLabel}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: { ...content.footer, locationLabel: e.target.value },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Phone Number</label>
              <input
                type="text"
                value={content.footer.phoneDisplay}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: {
                      ...content.footer,
                      phoneDisplay: e.target.value,
                      phoneHref: `tel:${e.target.value.replace(/\s+/g, "")}`,
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
            <div>
              <label className="block text-xs font-medium text-gray-600 mb-1">Concierge Email</label>
              <input
                type="email"
                value={content.footer.email}
                onChange={(e) =>
                  setContent({
                    ...content,
                    footer: {
                      ...content.footer,
                      email: e.target.value,
                      emailHref: `mailto:${e.target.value}`,
                    },
                  })
                }
                className="w-full px-3.5 py-2 rounded-lg border border-gray-200 text-sm"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
