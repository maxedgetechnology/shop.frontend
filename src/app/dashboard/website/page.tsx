"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import {
  Save, Upload, Globe, Eye, Monitor, Smartphone, Loader2, AlertCircle, Film, LayoutTemplate, CheckCircle2, Leaf, Search
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

type ThemePalette = "classic" | "warm" | "dark";
type PreviewDevice = "mobile" | "desktop";

const isValidImageSrc = (src?: string): boolean => {
  if (!src) return false;
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:image/") || src.startsWith("/");
};

export default function WebsitePage() {
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [device, setDevice] = useState<PreviewDevice>("mobile");

  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [heroTitle, setHeroTitle] = useState("");
  const [heroSubtitle, setHeroSubtitle] = useState("");
  const [coverImg, setCoverImg] = useState("");
  const [logoImg, setLogoImg] = useState("");
  const [palette, setPalette] = useState<ThemePalette>("classic");
  const [fontFamily, setFontFamily] = useState("Playfair Display");
  const [primaryColor, setPrimaryColor] = useState("");
  const [template, setTemplate] = useState<"default" | "fresh-market" | "verde-market">("default");
  const [comingSoon, setComingSoon] = useState(false);
  const [comingSoonMessage, setComingSoonMessage] = useState("");
  const [themeType, setThemeType] = useState<"classic" | "fashion" | "minimal">("classic");
  const [borderRadius, setBorderRadius] = useState<"none" | "rounded" | "pill">("rounded");
  const [backgroundColor, setBackgroundColor] = useState("");
  const [showHero, setShowHero] = useState(true);
  const [heroBgType, setHeroBgType] = useState<"color" | "image">("image");
  const [heroDesign, setHeroDesign] = useState<"centered" | "split" | "minimal">("centered");
  const [subdomain, setSubdomain] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [metaTitle, setMetaTitle] = useState("");
  const [metaDesc, setMetaDesc] = useState("");
  const [keywords, setKeywords] = useState("");
  const [slug, setSlug] = useState("");
  const [products, setProducts] = useState<any[]>([]);

  // Business Name from Settings Page (to display in navbar preview)
  const [businessName, setBusinessName] = useState("My Store");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch settings & website config on mount
  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);
      try {
        const headers = getHeaders();

        // 1. Fetch website config
        const webRes = await fetch(apiUrl("/website"), { headers });
        if (!webRes.ok) throw new Error("Failed to load website configuration");
        const webData = await webRes.json();

        setHeroTitle(webData.heroTitle ?? "");
        setHeroSubtitle(webData.heroSubtitle ?? "");
        setCoverImg(webData.coverImg ?? "");
        setLogoImg(webData.logoImg ?? "");
        setPalette(webData.palette ?? "classic");
        setFontFamily(webData.fontFamily ?? "Playfair Display");
        setPrimaryColor(webData.primaryColor ?? "");
        setTemplate(
          webData.template === "fresh-market"
            ? "fresh-market"
            : webData.template === "verde-market"
            ? "verde-market"
            : "default"
        );
        setComingSoon(Boolean(webData.comingSoon));
        setComingSoonMessage(webData.comingSoonMessage ?? "");
        setThemeType(webData.themeType ?? "classic");
        setBorderRadius(webData.borderRadius ?? "rounded");
        setBackgroundColor(webData.backgroundColor ?? "");
        setShowHero(webData.showHero !== false);
        setHeroBgType(webData.heroBgType ?? "image");
        setHeroDesign(webData.heroDesign ?? "centered");
        setSubdomain(webData.subdomain ?? "");
        setCustomDomain(webData.customDomain ?? "");
        setMetaTitle(webData.metaTitle ?? "");
        setMetaDesc(webData.metaDesc ?? "");
        setKeywords(webData.keywords ?? "");
        setSlug(webData.slug ?? "");

        // 2. Fetch businessName from settings (fail silently if errors)
        try {
          const settingsRes = await fetch(apiUrl("/settings"), { headers });
          if (settingsRes.ok) {
            const settingsData = await settingsRes.json();
            if (settingsData.businessName) {
              setBusinessName(settingsData.businessName);
            }
          }
        } catch (e) {
          console.error("Settings load failed", e);
        }

        // 3. Fetch products from /api/products/products (fail silently if errors)
        try {
          const productsRes = await fetch(apiUrl("/products/products"), { headers });
          if (productsRes.ok) {
            const productsData = await productsRes.json();
            if (Array.isArray(productsData)) {
              setProducts(productsData);
            }
          }
        } catch (e) {
          console.error("Products load failed", e);
        }

      } catch (err: any) {
        triggerToast(err.message || "Error loading settings");
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, []);

  const handleLogoChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setLogoImg(reader.result as string);
        triggerToast("Logo uploaded successfully");
      };
      reader.readAsDataURL(file);
    }
  };

  const handleCoverChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setCoverImg(reader.result as string);
        triggerToast("Wallpaper uploaded successfully");
      };
      reader.readAsDataURL(file);
    }
  };

  // Save/Publish Live
  const handleSave = async () => {
    setSaving(true);
    try {
      const headers = getHeaders();
      const payload = {
        heroTitle,
        heroSubtitle,
        coverImg,
        logoImg,
        palette,
        fontFamily,
        subdomain,
        customDomain,
        metaTitle,
        metaDesc,
        keywords,
        primaryColor,
        template,
        comingSoon,
        comingSoonMessage,
        themeType,
        borderRadius,
        backgroundColor,
        showHero,
        heroBgType,
        heroDesign,
      };

      const res = await fetch(apiUrl("/website"), {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to update website settings");

      const saved = await res.json();
      // Cache the slug so the sidebar Live Website link updates immediately
      if (saved?.slug) {
        setSlug(saved.slug);
        localStorage.setItem("website_slug", saved.slug);
      }

      const origin = typeof window !== "undefined" ? window.location.origin : "https://my247.shop";
      const liveUrl = saved?.slug ? `${origin}/${saved.slug}` : "your site";
      triggerToast(`Published! Live at ${liveUrl}`);
    } catch (err: any) {
      triggerToast(err.message || "Error saving website settings");
    } finally {
      setSaving(false);
    }
  };

  // Preview styling mapping based on palette selection
  const getPaletteColors = (selected: ThemePalette) => {
    switch (selected) {
      case "warm":
        return {
          bg: "bg-[#FFFBF5]",
          headerBg: "bg-[#F7EFE5]",
          textForest: "text-[#674188]",
          textMuted: "text-[#C3ACD0]",
          buttonBg: "bg-[#674188]",
          buttonText: "text-white",
          border: "border-[#E2BFB3]",
        };
      case "dark":
        return {
          bg: "bg-[#0F172A]",
          headerBg: "bg-[#1E293B]",
          textForest: "text-[#F8FAFC]",
          textMuted: "text-[#94A3B8]",
          buttonBg: "bg-[#10B981]",
          buttonText: "text-white",
          border: "border-[#334155]",
        };
      case "classic":
      default:
        return {
          bg: "bg-[#FAF9F5]",
          headerBg: "bg-[#F3EFE0]",
          textForest: "text-[#1B4235]",
          textMuted: "text-[#7A8A85]",
          buttonBg: "bg-[#1B4235]",
          buttonText: "text-[#FAF9F5]",
          border: "border-[#E1DDD0]",
        };
    }
  };

  const colors = getPaletteColors(palette);

  return (
    <div className="p-6 space-y-6 w-full font-sans">

      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-bark">Website Builder</h1>
          <p className="text-xs text-text-secondary">Design your public-facing storefront, configure custom domains, and tune SEO meta tags.</p>
        </div>
        <div className="flex items-center gap-3">
          {!slug && (
            <span className="text-xs bg-amber-500/10 text-amber-600 border border-amber-500/20 px-3 py-1 rounded-full font-medium">
              Not Published
            </span>
          )}
          {slug && (
            <>
              <span className="text-xs bg-emerald-500/10 text-emerald-600 border border-emerald-500/20 px-3 py-1 rounded-full font-medium">
                Published
              </span>
              <a
                href={`/${slug}/gallery`}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full border border-gray-300 bg-white hover:bg-gray-50 text-gray-700 font-medium transition-colors shadow-xs"
              >
                <Film className="w-3.5 h-3.5 text-blue-600" />
                View Video Gallery
              </a>
            </>
          )}
          <Button
            variant="contained"
            size="md"
            startIcon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            onClick={handleSave}
            disabled={loading || saving}
          >
            {saving ? "Publishing..." : "Publish Live"}
          </Button>
        </div>
      </div>

      {!loading && !slug && (
        <div className="bg-amber-50 border border-amber-200 text-amber-800 text-xs p-4 rounded-xl flex items-center gap-2">
          <AlertCircle className="w-4 h-4 text-amber-600 shrink-0" />
          <span>Your website is currently <strong>not published</strong>. It will not be accessible to customers until you click "Publish Live".</span>
        </div>
      )}

      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading website configurations...</p>
        </div>
      )}

      {/* Grid container */}
      {!loading && (
        <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start">

          {/* Left Side: Editor Form (3 Cols) */}
          <div className="xl:col-span-3 space-y-6">

            {/* Section 0: Storefront Template Selector */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5">
                  <LayoutTemplate className="w-4 h-4 text-forest" /> Storefront Template
                </h2>
                <span className="text-[10px] font-semibold text-bark/50">
                  Switch templates anytime without losing your catalog
                </span>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                {[
                  {
                    id: "default" as const,
                    name: "Default Storefront",
                    badge: "Default",
                    badgeClass: "bg-forest/10 text-forest",
                    desc: "All-purpose storefront template with Classic, Fashion Editorial, and Modern Minimalist aesthetics.",
                    accentPreview: "from-[#1B4235] to-[#2c5e4d]",
                    tagLine: "Hero · Featured · Reviews",
                  },
                  {
                    id: "fresh-market" as const,
                    name: "Fresh Market",
                    badge: "Grocery",
                    badgeClass: "bg-emerald-600 text-white",
                    desc: "Supermarket & grocery template featuring an aisle navigation bar, live search, bento hero, quick-add steppers, and filterable catalog.",
                    accentPreview: "from-emerald-900 via-emerald-700 to-teal-700",
                    tagLine: "Aisles · Search · Basket",
                  },
                  {
                    id: "verde-market" as const,
                    name: "Verde Market",
                    badge: "New",
                    badgeClass: "bg-[#E84A27] text-white",
                    desc: "Bold neo-brutalist editorial supermarket template with forest & citrus-lime accents, dual marquees, aisle cards, and 3-view catalog.",
                    accentPreview: "from-[#143627] via-[#143627] to-[#C6E853]",
                    tagLine: "Editorial · Marquee · Aisles",
                  },
                ].map((tpl) => {
                  const active = template === tpl.id;
                  return (
                    <button
                      key={tpl.id}
                      type="button"
                      onClick={() => setTemplate(tpl.id)}
                      disabled={saving}
                      className={`group rounded-2xl border p-4 text-left transition-all cursor-pointer flex flex-col justify-between gap-3 ${
                        active
                          ? "border-forest bg-forest/5 ring-2 ring-forest/20 shadow-sm"
                          : "border-sand/20 bg-ivory hover:border-forest/40 hover:bg-sand/5"
                      }`}
                    >
                      <div className="space-y-2.5">
                        <div className={`h-14 w-full rounded-xl bg-gradient-to-r ${tpl.accentPreview} p-2.5 flex items-end justify-between`}>
                          <span className="text-[10px] font-bold text-white/95 tracking-wide">
                            {tpl.tagLine}
                          </span>
                          {active && (
                            <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full bg-white text-forest text-[9px] font-extrabold shadow-xs">
                              <CheckCircle2 className="w-3 h-3" /> Active
                            </span>
                          )}
                        </div>
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-sm font-bold text-bark">{tpl.name}</span>
                          <span className={`text-[9px] font-extrabold uppercase tracking-wider px-2 py-0.5 rounded-full ${tpl.badgeClass}`}>
                            {tpl.badge}
                          </span>
                        </div>
                        <p className="text-[11px] text-bark/65 leading-relaxed">{tpl.desc}</p>
                      </div>
                    </button>
                  );
                })}
              </div>
            </section>

            {/* Section 0.5: Coming Soon Mode */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between gap-4">
                <div>
                  <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider">Coming Soon Mode</h2>
                  <p className="text-[11px] text-bark/60 mt-0.5">
                    Display a branded &ldquo;Coming Soon&rdquo; landing page to visitors while your store is being prepared.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => setComingSoon(!comingSoon)}
                  disabled={saving}
                  className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                    comingSoon ? "bg-amber-500" : "bg-neutral-300"
                  }`}
                >
                  <span
                    className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                      comingSoon ? "translate-x-5" : "translate-x-0"
                    }`}
                  />
                </button>
              </div>
              {comingSoon && (
                <TextField
                  label="Custom Coming Soon Message (Optional)"
                  type="textarea"
                  rows={2}
                  value={comingSoonMessage}
                  onChange={e => setComingSoonMessage(e.target.value)}
                  disabled={saving}
                  placeholder="e.g. We are putting the final touches on our online shop — launching very soon!"
                />
              )}
            </section>

            {/* Section 1: Hero Banner */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider border-b border-sand/10 pb-2">Hero Banner</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <div className="space-y-4">
                  <TextField label="Headline" value={heroTitle} onChange={e => setHeroTitle(e.target.value)} disabled={saving} />
                  <TextField label="Sub-headline / Description" type="textarea" rows={3} value={heroSubtitle} onChange={e => setHeroSubtitle(e.target.value)} disabled={saving} />
                </div>

                <div className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1">Cover Wallpaper URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={coverImg}
                        onChange={e => setCoverImg(e.target.value)}
                        disabled={saving}
                        className="flex-1 bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-forest text-bark"
                      />
                      <input
                        type="file"
                        id="cover-img-file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleCoverChange}
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById("cover-img-file")?.click()}
                        disabled={saving}
                        className="bg-ivory border border-sand/20 hover:bg-sand/10 px-3 rounded-lg text-xs font-bold text-forest cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>

                  <div>
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1">Brand Logo URL</label>
                    <div className="flex gap-2">
                      <input
                        type="text"
                        value={logoImg}
                        onChange={e => setLogoImg(e.target.value)}
                        disabled={saving}
                        className="flex-1 bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-forest text-bark"
                      />
                      <input
                        type="file"
                        id="logo-img-file"
                        accept="image/*"
                        className="hidden"
                        onChange={handleLogoChange}
                      />
                      <button
                        type="button"
                        onClick={() => document.getElementById("logo-img-file")?.click()}
                        disabled={saving}
                        className="bg-ivory border border-sand/20 hover:bg-sand/10 px-3 rounded-lg text-xs font-bold text-forest cursor-pointer"
                      >
                        <Upload className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 2: Theme Settings */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider border-b border-sand/10 pb-2">Theme Aesthetics</h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

                {/* Palette Selectors */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Color Palette</label>
                  <div className="grid grid-cols-3 gap-2">
                    <button
                      onClick={() => setPalette("classic")}
                      disabled={saving}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${palette === "classic" ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                    >
                      <div className="flex justify-center gap-1 mb-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#FAF9F5] border border-sand/30" />
                        <span className="w-3 h-3 rounded-full bg-[#1B4235]" />
                        <span className="w-3 h-3 rounded-full bg-[#7A8A85]" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider block">Classic</span>
                    </button>

                    <button
                      onClick={() => setPalette("warm")}
                      disabled={saving}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${palette === "warm" ? "border-[#674188] bg-[#674188]/5 text-[#674188]" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                    >
                      <div className="flex justify-center gap-1 mb-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#FFFBF5] border border-sand/30" />
                        <span className="w-3 h-3 rounded-full bg-[#674188]" />
                        <span className="w-3 h-3 rounded-full bg-[#C3ACD0]" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider block">Warm Sunset</span>
                    </button>

                    <button
                      onClick={() => setPalette("dark")}
                      disabled={saving}
                      className={`p-3 rounded-xl border text-center transition-all cursor-pointer ${palette === "dark" ? "border-[#10B981] bg-[#10B981]/5 text-[#10B981]" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                        }`}
                    >
                      <div className="flex justify-center gap-1 mb-1.5">
                        <span className="w-3 h-3 rounded-full bg-[#0F172A]" />
                        <span className="w-3 h-3 rounded-full bg-[#10B981]" />
                        <span className="w-3 h-3 rounded-full bg-[#94A3B8]" />
                      </div>
                      <span className="text-[10px] font-bold uppercase tracking-wider block">Midnight Dark</span>
                    </button>
                  </div>
                </div>

                {/* Font Options */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Typography Family</label>
                  <div className="grid grid-cols-2 gap-2">
                    {["Playfair Display", "Outfit", "Inter", "Lora"].map(f => (
                      <button
                        key={f}
                        onClick={() => setFontFamily(f)}
                        disabled={saving}
                        className={`py-2 px-3 rounded-lg border text-xs font-semibold text-center cursor-pointer transition-all ${fontFamily === f ? "border-forest bg-forest/5 text-forest" : "border-sand/20 bg-ivory text-bark/60 hover:bg-ivory-dark"
                          }`}
                        style={{ fontFamily: f }}
                      >
                        {f}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Theme Type Selector */}
                <div className="col-span-1 md:col-span-2 space-y-2 pt-4 border-t border-sand/10">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Theme Design Layout</label>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
                    {[
                      { type: "classic", title: "Classic Gourmet", desc: "Warm serif fonts, elegant curves, centered titles. Great for restaurants, bakeries, and food brands." },
                      { type: "fashion", title: "Fashion Editorial", desc: "Bold typography, editorial vertical layouts, clean uppercase style. Ideal for boutiques, designers, and apparel." },
                      { type: "minimal", title: "Modern Minimalist", desc: "Clean sans-serif fonts, flat shadowless design elements. Perfect for tech, digital assets, and minimal storefronts." }
                    ].map(item => (
                      <button
                        key={item.type}
                        type="button"
                        onClick={() => {
                          setThemeType(item.type as any);
                          if (item.type === "fashion") setFontFamily("Outfit");
                          else if (item.type === "minimal") setFontFamily("Inter");
                          else setFontFamily("Playfair Display");
                        }}
                        disabled={saving}
                        className={`p-4 rounded-xl border text-left transition-all cursor-pointer flex flex-col justify-between h-28 ${
                          themeType === item.type 
                            ? "border-forest bg-forest/5 text-forest" 
                            : "border-sand/20 bg-ivory text-bark/85 hover:bg-sand/5"
                        }`}
                      >
                        <div>
                          <span className="text-[11px] font-bold block">{item.title}</span>
                          <span className="text-[9px] text-bark/60 leading-normal block mt-1">{item.desc}</span>
                        </div>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Primary Branding Color */}
                <div className="col-span-1 md:col-span-2 space-y-2 pt-4 border-t border-sand/10">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Primary Branding Color</label>
                    {primaryColor && (
                      <button 
                        onClick={() => setPrimaryColor("")} 
                        className="text-[9px] font-bold text-[#FF3B30] hover:underline cursor-pointer"
                      >
                        Reset to Default
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {[
                      { hex: "#1B4235", label: "Forest Green" },
                      { hex: "#674188", label: "Sunset Purple" },
                      { hex: "#EAA542", label: "Warm Gold" },
                      { hex: "#10B981", label: "Emerald" },
                      { hex: "#4F46E5", label: "Indigo" },
                      { hex: "#E63946", label: "Crimson" },
                      { hex: "#000000", label: "Deep Obsidian" }
                    ].map(preset => (
                      <button
                        key={preset.hex}
                        type="button"
                        onClick={() => setPrimaryColor(preset.hex)}
                        title={preset.label}
                        className={`w-6 h-6 rounded-full border transition-all cursor-pointer hover:scale-110 ${
                          primaryColor === preset.hex ? "ring-2 ring-forest ring-offset-2" : "border-sand/30"
                        }`}
                        style={{ backgroundColor: preset.hex }}
                      />
                    ))}
                    
                    <div className="w-px bg-sand/20 h-6 mx-1" />

                    <div className="flex items-center gap-2 bg-ivory border border-sand/15 rounded-lg px-2 py-1">
                      <input 
                        type="color" 
                        value={primaryColor || "#1B4235"} 
                        onChange={e => setPrimaryColor(e.target.value)}
                        className="w-5 h-5 rounded-md border-0 outline-none cursor-pointer bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={primaryColor} 
                        onChange={e => setPrimaryColor(e.target.value)}
                        placeholder="Custom Hex (e.g. #FF5733)"
                        className="bg-transparent text-[10px] font-mono outline-none border-0 w-24 text-bark"
                      />
                    </div>
                  </div>
                </div>

                {/* Border Radius (Corner Roundness) */}
                <div className="col-span-1 md:col-span-2 space-y-2 pt-4 border-t border-sand/10">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Corner Roundness Style</label>
                  <div className="flex gap-2">
                    {[
                      { value: "none", label: "Sharp Corners (0px)" },
                      { value: "rounded", label: "Soft Rounded (Default)" },
                      { value: "pill", label: "Extra Round (Pill)" }
                    ].map(styleOpt => (
                      <button
                        key={styleOpt.value}
                        type="button"
                        onClick={() => setBorderRadius(styleOpt.value as any)}
                        disabled={saving}
                        className={`flex-1 py-2.5 px-3 rounded-xl border text-xs font-bold text-center cursor-pointer transition-all ${
                          borderRadius === styleOpt.value 
                            ? "border-forest bg-forest/5 text-forest" 
                            : "border-sand/20 bg-ivory text-bark/60 hover:bg-sand/5"
                        }`}
                      >
                        {styleOpt.label}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Store Background Color */}
                <div className="col-span-1 md:col-span-2 space-y-2 pt-4 border-t border-sand/10">
                  <div className="flex justify-between items-center">
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Website Background Color</label>
                    {backgroundColor && (
                      <button 
                        onClick={() => setBackgroundColor("")} 
                        className="text-[9px] font-bold text-[#FF3B30] hover:underline cursor-pointer"
                      >
                        Reset to Default
                      </button>
                    )}
                  </div>
                  <div className="flex flex-wrap items-center gap-3">
                    {[
                      { hex: "#FAF9F5", label: "Classic Ivory" },
                      { hex: "#FFFBF5", label: "Warm Sand" },
                      { hex: "#FFFFFF", label: "Pure White" },
                      { hex: "#F3F4F6", label: "Cool Gray" },
                      { hex: "#0F172A", label: "Midnight Dark" }
                    ].map(bgPreset => (
                      <button
                        key={bgPreset.hex}
                        type="button"
                        onClick={() => setBackgroundColor(bgPreset.hex)}
                        title={bgPreset.label}
                        className={`w-6 h-6 rounded-full border transition-all cursor-pointer hover:scale-110 ${
                          backgroundColor === bgPreset.hex ? "ring-2 ring-forest ring-offset-2" : "border-sand/30"
                        }`}
                        style={{ backgroundColor: bgPreset.hex }}
                      />
                    ))}
                    
                    <div className="w-px bg-sand/20 h-6 mx-1" />

                    <div className="flex items-center gap-2 bg-ivory border border-sand/15 rounded-lg px-2 py-1">
                      <input 
                        type="color" 
                        value={backgroundColor || "#FAF9F5"} 
                        onChange={e => setBackgroundColor(e.target.value)}
                        className="w-5 h-5 rounded-md border-0 outline-none cursor-pointer bg-transparent"
                      />
                      <input 
                        type="text" 
                        value={backgroundColor} 
                        onChange={e => setBackgroundColor(e.target.value)}
                        placeholder="Custom Hex (e.g. #FAF9F5)"
                        className="bg-transparent text-[10px] font-mono outline-none border-0 w-24 text-bark"
                      />
                    </div>
                  </div>
                </div>

                {/* Hero Visibility & Background Style */}
                <div className="col-span-1 md:col-span-2 space-y-4 pt-4 border-t border-sand/10">
                  <div className="flex justify-between items-center bg-ivory p-3 rounded-xl border border-sand/10">
                    <div>
                      <span className="text-xs font-bold text-bark block">Show Hero Banner Section</span>
                      <span className="text-[9px] text-bark/60 block mt-0.5">Toggle to display or hide the primary landing block.</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => setShowHero(!showHero)}
                      className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer rounded-full border-2 border-transparent transition-colors duration-200 ease-in-out outline-none ${
                        showHero ? "bg-forest" : "bg-neutral-300"
                      }`}
                    >
                      <span
                        className={`pointer-events-none inline-block h-5 w-5 transform rounded-full bg-white shadow ring-0 transition duration-200 ease-in-out ${
                          showHero ? "translate-x-5" : "translate-x-0"
                        }`}
                      />
                    </button>
                  </div>

                  {showHero && (
                    <div className="space-y-4 pt-2 border-t border-sand/5">
                      <div className="space-y-2">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Hero Background Style</label>
                        <div className="flex gap-2">
                          {[
                            { value: "image", label: "Cover Wallpaper Backdrop" },
                            { value: "color", label: "Solid Background Color" }
                          ].map(bgOpt => (
                            <button
                              key={bgOpt.value}
                              type="button"
                              onClick={() => setHeroBgType(bgOpt.value as any)}
                              disabled={saving}
                              className={`flex-1 py-2 px-3 rounded-xl border text-[10px] font-bold text-center cursor-pointer transition-all ${
                                heroBgType === bgOpt.value 
                                  ? "border-forest bg-forest/5 text-forest" 
                                  : "border-sand/20 bg-ivory text-bark/60 hover:bg-sand/5"
                              }`}
                            >
                                {bgOpt.label}
                            </button>
                          ))}
                        </div>
                      </div>

                      <div className="space-y-2 pt-2 border-t border-sand/5">
                        <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Hero Design Layout</label>
                        <div className="grid grid-cols-3 gap-2">
                          {[
                            { value: "centered", label: "Centered" },
                            { value: "split", label: "Split Screen" },
                            { value: "minimal", label: "Minimalist" }
                          ].map(designOpt => (
                            <button
                              key={designOpt.value}
                              type="button"
                              onClick={() => setHeroDesign(designOpt.value as any)}
                              disabled={saving}
                              className={`py-2 px-1 rounded-xl border text-[10px] font-bold text-center cursor-pointer transition-all ${
                                heroDesign === designOpt.value 
                                  ? "border-forest bg-forest/5 text-forest" 
                                  : "border-sand/20 bg-ivory text-bark/60 hover:bg-sand/5"
                              }`}
                            >
                              {designOpt.label}
                            </button>
                          ))}
                        </div>
                      </div>
                    </div>
                  )}
                </div>

              </div>
            </section>

            {/* Section 3: Domain Management */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider border-b border-sand/10 pb-2 flex items-center gap-1.5">
                <Globe className="w-4 h-4 text-forest" /> Domain Configuration
              </h2>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="space-y-4">
                  <TextField label="Free Subdomain" value={subdomain} onChange={e => setSubdomain(e.target.value)} disabled={saving} endAdornment={<span className="text-[10px] font-bold text-forest bg-forest/10 px-2 py-0.5 rounded">Active</span>} />
                  <TextField label="Connect Custom Domain" placeholder="e.g. mystore.com" value={customDomain} onChange={e => setCustomDomain(e.target.value)} disabled={saving} />
                </div>

                {/* DNS Instructions Panel */}
                <div className="bg-ivory/50 rounded-xl p-3 border border-sand/10 space-y-3">
                  <h3 className="text-[10px] font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1">
                    <AlertCircle className="w-3.5 h-3.5 text-forest" /> DNS Setup Guide
                  </h3>
                  <p className="text-[10px] text-text-secondary leading-relaxed">
                    Map your domain by logging into your DNS provider (GoDaddy, Namecheap) and publishing these records:
                  </p>
                  <div className="space-y-1.5 text-[9px] font-mono text-bark/70">
                    <div className="flex justify-between border-b border-sand/5 pb-1">
                      <span>Type: <strong>A</strong></span>
                      <span>Host: <strong>@</strong></span>
                      <span>Points: <strong>76.76.21.21</strong></span>
                    </div>
                    <div className="flex justify-between">
                      <span>Type: <strong>CNAME</strong></span>
                      <span>Host: <strong>www</strong></span>
                      <span>Points: <strong>cname.my247shop.com</strong></span>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Section 4: SEO Settings */}
            <section className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-4">
              <h2 className="text-xs font-bold text-text-secondary uppercase tracking-wider border-b border-sand/10 pb-2">Search Engine Optimization (SEO)</h2>
              <div className="space-y-4">
                <TextField label="Meta Title" value={metaTitle} onChange={e => setMetaTitle(e.target.value)} disabled={saving} maxLength={60} endAdornment={<span className="text-[9px] text-bark/30">{metaTitle.length}/60</span>} />
                <TextField label="Meta Description" type="textarea" rows={2} value={metaDesc} onChange={e => setMetaDesc(e.target.value)} disabled={saving} maxLength={160} endAdornment={<span className="text-[9px] text-bark/30">{metaDesc.length}/160</span>} />
                <TextField label="Focus Keywords (comma separated)" value={keywords} onChange={e => setKeywords(e.target.value)} disabled={saving} />
              </div>
            </section>

          </div>

          {/* Right Side: Visual Device Preview (2 Cols) */}
          <div className="xl:col-span-2 space-y-4 xl:sticky xl:top-6">
            <div className="flex items-center justify-between bg-cream border border-sand/15 rounded-xl px-4 py-2.5 shadow-sm">
              <span className="text-xs font-bold text-text-secondary flex items-center gap-1.5"><Eye className="w-4 h-4 text-forest" /> Live Preview</span>
              <div className="flex gap-1.5 bg-ivory rounded-lg p-0.5 border border-sand/10">
                <button
                  onClick={() => setDevice("mobile")}
                  className={`p-1.5 rounded transition-all cursor-pointer ${device === "mobile" ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"}`}
                >
                  <Smartphone className="w-3.5 h-3.5" />
                </button>
                <button
                  onClick={() => setDevice("desktop")}
                  className={`p-1.5 rounded transition-all cursor-pointer ${device === "desktop" ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"}`}
                >
                  <Monitor className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>

            {/* Preview Container Frame */}
            <div className="flex justify-center">
              <div className={`transition-all duration-300 w-full bg-[#1A1A1A] p-3 rounded-[32px] border-4 border-neutral-800 shadow-xl ${device === "mobile" ? "max-w-[340px] h-[580px]" : "max-w-full h-[400px]"
                } overflow-hidden flex flex-col relative`}>

                {/* Device Notch/Top-bar */}
                {device === "mobile" && (
                  <div className="w-24 h-4 bg-neutral-800 rounded-b-xl mx-auto absolute top-0 left-1/2 -translate-x-1/2 z-20 flex items-center justify-center">
                    <span className="w-2.5 h-2.5 bg-neutral-900 rounded-full" />
                  </div>
                )}

                {/* Website Mock Contents */}
                {template === "fresh-market" ? (
                  <div className="w-full h-full overflow-y-auto overflow-x-hidden flex flex-col relative text-xs scrollbar-none pt-4 bg-[#F7FAF8] text-slate-900">
                    {/* Utility strip */}
                    <div className="bg-emerald-950 text-emerald-100 px-3 py-1.5 text-[8px] font-semibold flex items-center justify-between">
                      <span className="truncate">Fresh Market · Fast Fulfillment</span>
                      <span className="text-amber-300 font-extrabold shrink-0">Browse Store</span>
                    </div>
                    {/* Sticky Market Header */}
                    <header className="bg-white border-b border-slate-200 px-3 py-2 space-y-1.5">
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-1.5 min-w-0">
                          {logoImg && isValidImageSrc(logoImg) ? (
                            <img src={logoImg} alt="Logo" className="w-5 h-5 rounded-lg object-cover shrink-0" />
                          ) : (
                            <span
                              className="w-5 h-5 rounded-lg bg-emerald-600 text-white flex items-center justify-center shrink-0"
                              style={{ backgroundColor: primaryColor || undefined }}
                            >
                              <Leaf className="w-3 h-3" />
                            </span>
                          )}
                          <span className="font-serif font-bold text-[11px] text-slate-900 truncate">{businessName}</span>
                        </div>
                        <span
                          className="px-2 py-1 rounded-lg bg-emerald-600 text-white text-[8px] font-extrabold shrink-0"
                          style={{ backgroundColor: primaryColor || undefined }}
                        >
                          Basket (0)
                        </span>
                      </div>
                      <div className="flex items-center gap-1.5 bg-slate-100 border border-slate-200 rounded-lg px-2 py-1 text-[9px] text-slate-400">
                        <Search className="w-2.5 h-2.5" />
                        <span className="truncate">Search aisles &amp; products...</span>
                      </div>
                    </header>
                    {/* Bento Hero */}
                    {showHero && (
                      <div className="p-2.5">
                        <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-3.5 space-y-1.5">
                          {coverImg && isValidImageSrc(coverImg) && (
                            <img src={coverImg} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-30 mix-blend-overlay" />
                          )}
                          <span className="relative z-10 inline-block px-2 py-0.5 rounded-full bg-amber-400 text-slate-950 text-[7px] font-extrabold uppercase">
                            Fresh Market
                          </span>
                          <h3 className="relative z-10 font-serif text-xs font-bold leading-snug">
                            {heroTitle || `Welcome to ${businessName}`}
                          </h3>
                          <p className="relative z-10 text-[8px] text-emerald-100/90 line-clamp-2">
                            {heroSubtitle || "Fresh groceries, pantry staples, and everyday essentials."}
                          </p>
                          <span className="relative z-10 inline-block mt-1 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[8px] font-extrabold">
                            Start Shopping →
                          </span>
                        </div>
                      </div>
                    )}
                    {/* Aisle pills */}
                    <div className="px-2.5 pb-2 flex gap-1.5 overflow-x-auto scrollbar-none">
                      {["All Aisles", "Produce", "Bakery", "Drinks"].map((label, i) => (
                        <span
                          key={label}
                          className={`px-2 py-1 rounded-lg text-[8px] font-bold shrink-0 ${
                            i === 0 ? "bg-emerald-600 text-white" : "bg-white border border-slate-200 text-slate-700"
                          }`}
                          style={i === 0 && primaryColor ? { backgroundColor: primaryColor } : undefined}
                        >
                          {label}
                        </span>
                      ))}
                    </div>
                    {/* Product cards */}
                    <div className="px-2.5 pb-3 grid grid-cols-2 gap-2 flex-1">
                      {(products.length > 0 ? products.slice(0, 4) : [
                        { name: "Fresh Essentials", price: 4.5 },
                        { name: "Market Favorite", price: 6.99 },
                      ]).map((item: any, idx: number) => (
                        <div key={idx} className="bg-white rounded-xl border border-slate-200 p-2 flex flex-col justify-between gap-1.5">
                          <div className="h-12 rounded-lg bg-emerald-50 overflow-hidden">
                            {item.img && isValidImageSrc(item.img) ? (
                              <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                            ) : null}
                          </div>
                          <p className="text-[9px] font-extrabold text-slate-900 truncate">{item.name}</p>
                          <div className="flex items-center justify-between">
                            <span className="text-[8px] font-bold text-emerald-700">
                              {item.price > 0 ? `£${Number(item.price).toFixed(2)}` : "Chat"}
                            </span>
                            <span className="px-1.5 py-0.5 rounded bg-emerald-50 text-emerald-700 text-[7px] font-extrabold border border-emerald-200">
                              + Add
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <footer className="bg-slate-950 text-slate-400 p-2.5 text-center text-[8px]">
                      © {new Date().getFullYear()} {businessName}
                    </footer>
                  </div>
                ) : template === "verde-market" ? (
                  <div className="w-full h-full overflow-y-auto overflow-x-hidden flex flex-col relative text-xs scrollbar-none pt-4 bg-[#FAF7F0] text-[#143627]">
                    {/* Top Forest Bar */}
                    <div className="bg-[#143627] text-[#FAF7F0] px-3 py-1.5 text-[7px] font-mono uppercase tracking-widest flex items-center justify-between">
                      <span className="truncate">● FRESH DAILY GROCER</span>
                      <span className="text-[#C6E853] font-bold shrink-0">OPEN DAILY</span>
                    </div>
                    {/* Sharp Bordered Header */}
                    <header className="bg-[#FAF7F0] border-b-2 border-[#143627] px-3 py-2 flex items-center justify-between">
                      <div className="flex items-center gap-1.5 min-w-0">
                        <span className="w-5 h-5 bg-[#143627] text-[#C6E853] flex items-center justify-center font-serif text-xs font-bold shrink-0">
                          {businessName.slice(0, 1).toUpperCase()}
                        </span>
                        <span className="font-bold text-[9px] uppercase tracking-wider truncate">{businessName}</span>
                      </div>
                      <span className="bg-[#143627] text-[#C6E853] px-2 py-0.5 font-mono text-[7px] font-bold uppercase shrink-0">
                        Basket 00
                      </span>
                    </header>
                    {/* Editorial Hero */}
                    {showHero && (
                      <div className="p-3 border-b-2 border-[#143627] space-y-2">
                        <span className="inline-block bg-[#C6E853] border border-[#143627] px-2 py-0.5 font-mono text-[7px] font-bold uppercase">
                          ✦ FRESH DAILY
                        </span>
                        <h3 className="font-serif text-base leading-none text-[#143627]">
                          {heroTitle || businessName} <em className="italic text-[#E84A27]">Market.</em>
                        </h3>
                        <p className="text-[8px] text-[#56635B] line-clamp-2">
                          {heroSubtitle || "Authentic groceries & daily essentials."}
                        </p>
                        <div className="flex gap-1.5">
                          <span className="bg-[#143627] text-[#FAF7F0] px-2.5 py-1 font-mono text-[7px] uppercase font-bold">
                            Walk Aisles ↗
                          </span>
                          <span className="border border-[#143627] bg-[#FAF7F0] px-2.5 py-1 font-mono text-[7px] uppercase font-bold">
                            Picks
                          </span>
                        </div>
                      </div>
                    )}
                    {/* Dual Marquee Strip */}
                    <div className="bg-[#143627] text-[#C6E853] py-1 px-2 font-mono text-[7px] uppercase tracking-widest truncate">
                      FRESH PRODUCE ✦ PANTRY STAPLES ✦ AUTHENTIC GOODS ✦
                    </div>
                    <div className="bg-[#C6E853] text-[#143627] py-1 px-2 font-mono text-[7px] font-bold uppercase tracking-widest truncate border-b-2 border-[#143627]">
                      {businessName.toUpperCase()} ■ SHOP ALL AISLES ■
                    </div>
                    {/* Aisle Blocks */}
                    <div className="p-2.5 grid grid-cols-3 gap-1.5">
                      {[
                        { label: "Aisle 01", bg: "bg-[#C6E853] text-[#143627]" },
                        { label: "Aisle 02", bg: "bg-[#F2B705] text-[#143627]" },
                        { label: "Aisle 03", bg: "bg-[#143627] text-[#FAF7F0]" },
                      ].map((a) => (
                        <div key={a.label} className={`border border-[#143627] p-2 ${a.bg}`}>
                          <span className="block font-mono text-[6px] uppercase font-bold">{a.label}</span>
                          <span className="block font-serif text-[10px] mt-1">Groceries</span>
                        </div>
                      ))}
                    </div>
                    {/* Bracketed Products */}
                    <div className="px-2.5 pb-3 grid grid-cols-2 gap-2 flex-1">
                      {(products.length > 0 ? products.slice(0, 2) : [
                        { name: "Market Pick", price: 5.5 },
                        { name: "Daily Staple", price: 8.99 },
                      ]).map((item: any, idx: number) => (
                        <div key={idx} className="border-2 border-[#143627] bg-[#FAF7F0] p-1.5 flex flex-col justify-between gap-1">
                          <div className="h-10 bg-[#EFECE2] border border-[#143627] overflow-hidden">
                            {item.img && isValidImageSrc(item.img) ? (
                              <img src={item.img} alt={item.name} className="w-full h-full object-cover" />
                            ) : null}
                          </div>
                          <p className="font-serif text-[10px] text-[#143627] truncate">{item.name}</p>
                          <div className="flex items-center justify-between">
                            <span className="font-mono text-[7px] font-bold">
                              {item.price > 0 ? `£${Number(item.price).toFixed(2)}` : "CHAT"}
                            </span>
                            <span className="bg-[#C6E853] border border-[#143627] px-1.5 py-0.5 font-mono text-[6px] font-bold">
                              ADD +
                            </span>
                          </div>
                        </div>
                      ))}
                    </div>
                    <footer className="bg-[#143627] text-[#C6E853] p-2.5 text-center font-serif text-xs uppercase">
                      {businessName}
                    </footer>
                  </div>
                ) : (
                <div 
                  className={`w-full h-full overflow-y-auto overflow-x-hidden flex flex-col relative text-xs scrollbar-none pt-4`}
                  style={{ 
                    backgroundColor: backgroundColor || (palette === "warm" ? "#FFFBF5" : palette === "dark" ? "#0F172A" : "#FAF9F5"),
                    fontFamily: `${fontFamily}, sans-serif`,
                    borderRadius: borderRadius === "none" ? "0px" : undefined
                  }}
                >

                  {/* Navbar */}
                  <header 
                    className={`px-3 py-2 flex items-center justify-between border-b ${colors.border} ${colors.headerBg}`}
                    style={{ 
                      borderRadius: borderRadius === "none" ? "0px" : undefined 
                    }}
                  >
                    <div className="flex items-center gap-1.5">
                      {logoImg ? (
                        isValidImageSrc(logoImg) ? (
                          <img src={logoImg} alt="Logo" className="w-5 h-5 rounded-full object-cover border border-sand/20" />
                        ) : (
                          <div 
                            className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${colors.buttonBg} ${colors.buttonText} border border-sand/20`}
                            style={{ 
                              backgroundColor: primaryColor || undefined,
                              borderRadius: borderRadius === "none" ? "0px" : borderRadius === "pill" ? "9999px" : "8px" 
                            }}
                          >
                            {logoImg}
                          </div>
                        )
                      ) : (
                        <div 
                          className={`w-5 h-5 rounded-full flex items-center justify-center text-[10px] font-bold ${colors.buttonBg} ${colors.buttonText}`}
                          style={{ 
                            backgroundColor: primaryColor || undefined,
                            borderRadius: borderRadius === "none" ? "0px" : borderRadius === "pill" ? "9999px" : "8px" 
                          }}
                        >
                          {businessName.slice(0, 1)}
                        </div>
                      )}
                      <span 
                        className={`font-serif font-bold text-[10px] ${colors.textForest}`}
                        style={{ 
                          color: primaryColor || undefined,
                          fontFamily: themeType === "fashion" ? "Outfit" : themeType === "minimal" ? "Inter" : fontFamily,
                          textTransform: themeType === "fashion" ? "uppercase" : "none"
                        }}
                      >
                        {businessName}
                      </span>
                    </div>
                    <nav className="flex gap-2 text-[9px] font-bold text-bark/60">
                      <span>Menu</span>
                      <span>Reviews</span>
                      <span>Location</span>
                    </nav>
                  </header>

                  {/* Cover Hero Banner */}
                  {showHero && (() => {
                    if (heroDesign === "split") {
                      return (
                        <div 
                          className="w-full p-3 flex items-center border-b shrink-0 bg-white/10 gap-2.5"
                          style={{ borderColor: colors.border }}
                        >
                          <div className="flex-1 text-left space-y-1 min-w-0">
                            <h3 
                              className="font-bold leading-tight text-[10px] truncate"
                              style={{ 
                                color: primaryColor || (palette === "warm" ? "#674188" : palette === "dark" ? "#10B981" : "#1B4235"),
                                fontFamily: themeType === "fashion" ? "Outfit" : themeType === "minimal" ? "Inter" : fontFamily,
                                textTransform: themeType === "fashion" ? "uppercase" : "none"
                              }}
                            >
                              {heroTitle || "Headline Title"}
                            </h3>
                            <p className="text-bark/60 text-[8px] line-clamp-2 leading-relaxed">
                              {heroSubtitle || "Subtitle placeholder text."}
                            </p>
                          </div>
                          <div 
                            className="w-14 h-18 shrink-0 overflow-hidden border bg-neutral-900"
                            style={{ 
                              borderColor: colors.border,
                              borderRadius: borderRadius === "none" ? "0px" : "8px"
                            }}
                          >
                            <img 
                              src={coverImg || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=120&q=80"} 
                              alt="Split Preview" 
                              className="w-full h-full object-cover opacity-80" 
                            />
                          </div>
                        </div>
                      );
                    }

                    if (heroDesign === "minimal") {
                      return (
                        <div className="w-full p-4 flex flex-col items-start text-left border-b shrink-0 bg-transparent space-y-1">
                          <span 
                            className="text-[7px] font-bold tracking-widest uppercase"
                            style={{ color: primaryColor || (palette === "warm" ? "#674188" : palette === "dark" ? "#10B981" : "#1B4235") }}
                          >
                            WELCOME
                          </span>
                          <h3 
                            className="font-bold leading-tight text-xs"
                            style={{ 
                              color: primaryColor || (palette === "warm" ? "#674188" : palette === "dark" ? "#10B981" : "#1B4235"),
                              fontFamily: themeType === "fashion" ? "Outfit" : themeType === "minimal" ? "Inter" : fontFamily,
                              textTransform: themeType === "fashion" ? "uppercase" : "none"
                            }}
                          >
                            {heroTitle || "Headline Title"}
                          </h3>
                          <p className="text-bark/50 text-[8px] line-clamp-1">
                            {heroSubtitle || "Subtitle placeholder text."}
                          </p>
                        </div>
                      );
                    }

                    // Centered Default
                    return (
                      <div 
                        className="relative w-full h-36 overflow-hidden flex items-center justify-center shrink-0"
                        style={{ 
                          backgroundColor: heroBgType === "color" 
                            ? (primaryColor || (palette === "warm" ? "#674188" : palette === "dark" ? "#10B981" : "#1B4235")) 
                            : "#1A1A1A" 
                        }}
                      >
                        {heroBgType === "image" && coverImg && (
                          <img src={coverImg} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-50" />
                        )}
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                        <div className={`relative z-10 text-center px-4 space-y-1 ${themeType === "fashion" ? "text-left items-start" : ""}`}>
                          <h3 
                            className="text-white font-bold leading-tight drop-shadow-md text-sm" 
                            style={{ 
                              fontFamily: themeType === "fashion" ? "Outfit" : themeType === "minimal" ? "Inter" : fontFamily,
                              textTransform: themeType === "fashion" ? "uppercase" : "none"
                            }}
                          >
                            {heroTitle || "Headline Title"}
                          </h3>
                          <p className="text-white/80 text-[9px] line-clamp-2 max-w-[240px] mx-auto">
                            {heroSubtitle || "Subtitle placeholder text."}
                          </p>
                        </div>
                      </div>
                    );
                  })()}

                  {/* Mock Website Menu Items Section */}
                  <div className="p-4 space-y-3 flex-1">
                    <h4 
                      className={`text-[10px] font-bold uppercase tracking-wider ${colors.textForest} border-b ${colors.border} pb-1`}
                      style={{ color: primaryColor || undefined }}
                    >
                      Top Sellers
                    </h4>
                    <div className="space-y-2">
                      {products.length > 0 ? (
                        products.slice(0, 2).map((item, i) => (
                          <div 
                            key={i} 
                            className={`flex justify-between items-center p-2 bg-white/40 border ${colors.border}`}
                            style={{ 
                              borderRadius: borderRadius === "none" ? "0px" : borderRadius === "pill" ? "16px" : "12px" 
                            }}
                          >
                            <div className="min-w-0 flex-1 pr-2">
                              <p className={`font-bold ${colors.textForest} text-[10px] truncate`}>{item.name}</p>
                              <p className="text-[8px] text-bark/40 truncate">{item.desc || "Product item"}</p>
                            </div>
                            <span className={`font-bold ${colors.textForest} shrink-0`}>
                              {typeof item.price === "number" ? `₦${item.price.toFixed(2)}` : `₦${item.price}`}
                            </span>
                          </div>
                        ))
                      ) : (
                        <div 
                          className="text-center py-4 text-[10px] text-bark/40 border border-dashed"
                          style={{ borderRadius: borderRadius === "none" ? "0px" : "12px" }}
                        >
                          No products added yet
                        </div>
                      )}
                    </div>

                    <div className="pt-2 text-center">
                      <button 
                        className={`w-full py-2 font-bold text-[9px] uppercase tracking-wider shadow-sm transition-all text-white`}
                        style={{ 
                          backgroundColor: primaryColor || (palette === "warm" ? "#674188" : palette === "dark" ? "#10B981" : "#1B4235"),
                          borderRadius: borderRadius === "none" ? "0px" : borderRadius === "pill" ? "9999px" : "8px"
                        }}
                      >
                        Place Order Online
                      </button>
                    </div>
                  </div>

                  {/* Footer info */}
                  <footer className={`p-3 text-center text-[8px] text-bark/40 border-t ${colors.border} ${colors.headerBg}`}>
                    <p>© {new Date().getFullYear()} {businessName}. Powered by 247Shop</p>
                  </footer>

                </div>
                )}

              </div>
            </div>

          </div>

        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
