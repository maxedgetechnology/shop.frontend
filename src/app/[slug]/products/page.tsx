"use client";

import React, { useState, useMemo, useEffect, useRef, Suspense } from "react";
import { useParams, useRouter } from "next/navigation";
import {
  Search, ShoppingBag, Plus, X, SlidersHorizontal,
  MessageCircle, Star, ChevronRight, ArrowUp, Filter,
} from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import CleanUsersChatPage from "../../chat/page";
import FreshMarketShop from "../templates/fresh-market/FreshMarketShop";
import VerdeMarketShop from "../templates/verde-market/VerdeMarketShop";

const imgUrl = (img: string) => {
  if (!img) return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80";
  return img.startsWith("http") || img.startsWith("data:")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

// How many days old a product counts as "New"
const NEW_DAYS = 14;

// Star rating display
function StarRating({ rating, count, theme }: { rating: number; count: number; theme: any }) {
  const full = Math.floor(rating);
  const half = rating - full >= 0.5;
  return (
    <div className="flex items-center gap-1">
      <div className="flex items-center gap-0.5">
        {[1, 2, 3, 4, 5].map((i) => (
          <Star
            key={i}
            className="w-3 h-3"
            style={{
              fill: i <= full ? theme.accent : i === full + 1 && half ? theme.accent : "none",
              color: theme.accent,
              opacity: i <= full || (i === full + 1 && half) ? 1 : 0.3,
            }}
          />
        ))}
      </div>
      {count > 0 && (
        <span style={{ color: theme.textMuted }} className="text-[10px] font-medium">
          ({count})
        </span>
      )}
    </div>
  );
}

export default function StorefrontProductsPage() {
  const params = useParams();
  const router = useRouter();
  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  const slugLower = rawSlug.toLowerCase();
  const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

  if (slugLower && RESERVED_SLUGS.includes(slugLower)) {
    if (slugLower === "chat") return <CleanUsersChatPage />;
    if (typeof window !== "undefined") window.location.href = `/${slugLower}`;
    return null;
  }

  const {
    categories,
    products,
    reviews,
    addToCart,
    selectedTheme,
    currencySymbol,
    merchantIsPremium,
    setSelectedProductForDetails,
    config,
    paymentSettings,
    cartCount,
    cartTotal,
    setCartOpen,
    slug,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [sortOpen, setSortOpen] = useState(false);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [sortBy, setSortBy] = useState<"default" | "price_asc" | "price_desc" | "featured">("default");
  const [showBackTop, setShowBackTop] = useState(false);

  // Price range filter state
  const allPrices = products.filter((p) => p.price > 0).map((p) => p.price);
  const globalMax = allPrices.length ? Math.ceil(Math.max(...allPrices)) : 100000;
  const [priceMax, setPriceMax] = useState(globalMax);

  // Sync priceMax if products load after mount
  useEffect(() => {
    setPriceMax(globalMax);
  }, [globalMax]);

  // Back-to-top scroll detection
  useEffect(() => {
    const onScroll = () => setShowBackTop(window.scrollY > 500);
    window.addEventListener("scroll", onScroll, { passive: true });
    return () => window.removeEventListener("scroll", onScroll);
  }, []);

  // Build review stats per product
  const reviewStats = useMemo(() => {
    const map: Record<string, { avg: number; count: number }> = {};
    for (const r of reviews) {
      const pid = r.productId || r.product;
      if (!pid) continue;
      if (!map[pid]) map[pid] = { avg: 0, count: 0 };
      map[pid].avg += r.rating || 0;
      map[pid].count += 1;
    }
    for (const pid in map) {
      map[pid].avg = Math.round((map[pid].avg / map[pid].count) * 10) / 10;
    }
    return map;
  }, [reviews]);

  const isFashion = config?.themeType === "fashion";
  const radius = config?.borderRadius === "none" ? "0px" : config?.borderRadius === "pill" ? "999px" : "10px";
  const cardRadius = config?.borderRadius === "none" ? "0px" : "16px";

  const filteredProducts = useMemo(() => {
    const now = Date.now();
    let list = products.filter((prod) => {
      const matchesCategory = activeCategory === "all" || prod.categoryId === activeCategory;
      const matchesSearch =
        prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (prod.desc && prod.desc.toLowerCase().includes(searchQuery.toLowerCase()));
      const matchesPrice = !showPrices || !prod.price || prod.price === 0 || prod.price <= priceMax;
      return matchesCategory && matchesSearch && matchesPrice;
    });
    if (sortBy === "price_asc") list = [...list].sort((a, b) => a.price - b.price);
    if (sortBy === "price_desc") list = [...list].sort((a, b) => b.price - a.price);
    if (sortBy === "featured") list = [...list].sort((a, b) => (b.featured ? 1 : 0) - (a.featured ? 1 : 0));
    return list;
  }, [products, activeCategory, searchQuery, sortBy, priceMax, showPrices]);

  const totalAll = products.length;
  const hasActiveFilters = activeCategory !== "all" || searchQuery || (showPrices && priceMax < globalMax);

  const sortLabels: Record<string, string> = {
    default: "Default",
    featured: "Featured",
    price_asc: "Price ↑",
    price_desc: "Price ↓",
  };

  const clearAllFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
    setPriceMax(globalMax);
    setSortBy("default");
  };

  const activeCategoryName = activeCategory === "all"
    ? "All Products"
    : categories.find((c) => c._id === activeCategory)?.name || "Products";

  if (config?.template === "fresh-market") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F7FAF8]" />}>
        <FreshMarketShop />
      </Suspense>
    );
  }
  if (config?.template === "verde-market") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#FAF7F0]" />}>
        <VerdeMarketShop />
      </Suspense>
    );
  }

  return (
    <div style={{ backgroundColor: selectedTheme.bg, minHeight: "100vh" }} className="pb-24 md:pb-32">

      {/* ── BREADCRUMB ─────────────────────────── */}
      <div style={{ borderBottomColor: selectedTheme.border }} className="border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-8 pt-5 pb-3">
          <nav className="flex items-center gap-1.5 text-[11px]">
            <button
              onClick={() => router.push(`/${slug}`)}
              style={{ color: selectedTheme.textMuted }}
              className="hover:opacity-70 transition-opacity cursor-pointer font-medium"
            >
              Home
            </button>
            <ChevronRight className="w-3 h-3" style={{ color: selectedTheme.textMuted }} />
            <button
              onClick={() => setActiveCategory("all")}
              style={{ color: activeCategory === "all" ? selectedTheme.textForest : selectedTheme.textMuted }}
              className="hover:opacity-70 transition-opacity cursor-pointer font-medium"
            >
              Products
            </button>
            {activeCategory !== "all" && (
              <>
                <ChevronRight className="w-3 h-3" style={{ color: selectedTheme.textMuted }} />
                <span style={{ color: selectedTheme.textForest }} className="font-semibold">
                  {activeCategoryName}
                </span>
              </>
            )}
          </nav>
        </div>
      </div>

      {/* ── PAGE HEADER ─────────────────────────── */}
      <div style={{ borderBottomColor: selectedTheme.border }} className="border-b">
        <div className="max-w-7xl mx-auto px-4 md:px-8 py-5 md:py-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4">

            {/* Title block */}
            <div>
              <p style={{ color: selectedTheme.accent }} className="text-[10px] font-bold uppercase tracking-[0.22em] mb-2">
                {activeCategoryName}
              </p>
              <h1
                style={{ color: selectedTheme.textForest }}
                className={`text-2xl md:text-5xl font-bold leading-tight ${isFashion ? "uppercase tracking-tight font-sans" : "font-serif"}`}
              >
                Our Catalog
              </h1>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs md:text-sm mt-1">
                <span style={{ color: selectedTheme.textForest }} className="font-semibold">{filteredProducts.length}</span>
                {" "}of {totalAll} products
              </p>
            </div>

            {/* Search */}
            <div className="relative w-full md:w-72 shrink-0">
              <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-4 h-4" style={{ color: selectedTheme.textMuted }} />
              <input
                type="text"
                placeholder="Search products..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                style={{
                  backgroundColor: selectedTheme.cardBg,
                  borderColor: selectedTheme.border,
                  color: selectedTheme.textForest,
                }}
                className="w-full pl-11 pr-10 py-2.5 md:py-3 border rounded-xl text-xs md:text-sm focus:outline-none transition-colors placeholder:opacity-50"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-3 top-1/2 -translate-y-1/2 cursor-pointer"
                  style={{ color: selectedTheme.textMuted }}
                >
                  <X className="w-4 h-4" />
                </button>
              )}
            </div>
          </div>
        </div>
      </div>

      {/* ── BODY ───────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 md:px-8">
        <div className="flex gap-8 pt-8">

          {/* ── DESKTOP SIDEBAR ─────────────────── */}
          <aside className="hidden lg:block w-52 shrink-0">
            <div className="sticky top-24 space-y-8">

              {/* Category list */}
              <div>
                <p style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                  Category
                </p>
                <div className="space-y-0.5">
                  {[{ _id: "all", name: "All Products" }, ...categories].map((c) => {
                    const isActive = activeCategory === c._id;
                    const count = c._id === "all" ? totalAll : products.filter((p) => p.categoryId === c._id).length;
                    return (
                      <button
                        key={c._id}
                        onClick={() => setActiveCategory(c._id)}
                        style={{
                          backgroundColor: isActive ? selectedTheme.buttonBg : "transparent",
                          color: isActive ? selectedTheme.buttonText : selectedTheme.textForest,
                        }}
                        className="w-full flex items-center justify-between text-left px-3 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                      >
                        <span>{c.name}</span>
                        <span className="text-xs font-normal opacity-60 ml-1">({count})</span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Price range */}
              {showPrices && globalMax > 0 && (
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <p style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-[0.2em]">
                      Price Range
                    </p>
                    <span style={{ color: selectedTheme.accent }} className="text-[10px] font-bold">
                      {currencySymbol}{priceMax.toLocaleString()}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={0}
                    max={globalMax}
                    step={Math.ceil(globalMax / 100)}
                    value={priceMax}
                    onChange={(e) => setPriceMax(Number(e.target.value))}
                    style={{ accentColor: selectedTheme.buttonBg }}
                    className="w-full cursor-pointer"
                  />
                  <div className="flex justify-between mt-1">
                    <span style={{ color: selectedTheme.textMuted }} className="text-[10px]">{currencySymbol}0</span>
                    <span style={{ color: selectedTheme.textMuted }} className="text-[10px]">{currencySymbol}{globalMax.toLocaleString()}</span>
                  </div>
                </div>
              )}

              {/* Sort */}
              <div>
                <p style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-[0.2em] mb-3">
                  Sort By
                </p>
                <div className="space-y-0.5">
                  {((showPrices ? ["default", "featured", "price_asc", "price_desc"] : ["default", "featured"]) as ("default" | "featured" | "price_asc" | "price_desc")[]).map((opt) => (
                    <button
                      key={opt}
                      onClick={() => setSortBy(opt)}
                      style={{
                        backgroundColor: sortBy === opt ? selectedTheme.buttonBg : "transparent",
                        color: sortBy === opt ? selectedTheme.buttonText : selectedTheme.textForest,
                      }}
                      className="w-full text-left px-3 py-2 rounded-lg text-sm font-semibold transition-all cursor-pointer"
                    >
                      {opt === "default" ? "Default" : opt === "featured" ? "Featured First" : opt === "price_asc" ? "Price: Low → High" : "Price: High → Low"}
                    </button>
                  ))}
                </div>
              </div>

              {/* Clear filters */}
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  style={{ color: selectedTheme.accent, borderColor: selectedTheme.border }}
                  className="w-full border text-xs font-bold py-2 rounded-lg cursor-pointer hover:opacity-75 transition-opacity"
                >
                  Clear All Filters
                </button>
              )}

              {/* Premium promo codes */}
              {merchantIsPremium && (
                <div className="space-y-3 pt-2">
                  {[
                    { label: "New Arrivals", code: "NEWITEMS", sub: "Save on new arrivals" },
                    { label: "Seasonal Deal", code: "SEASONAL", sub: "Seasonal specials" },
                  ].map(({ label, code, sub }) => (
                    <div
                      key={code}
                      style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.tagBg }}
                      className="border rounded-xl p-4"
                    >
                      <p style={{ color: selectedTheme.accent }} className="text-[9px] font-bold uppercase tracking-widest mb-1">{label}</p>
                      <code
                        style={{ color: selectedTheme.accent, borderColor: selectedTheme.border, backgroundColor: selectedTheme.cardBg }}
                        className="block text-xs font-mono font-bold px-2 py-1 border rounded mt-1"
                      >
                        {code}
                      </code>
                      <p style={{ color: selectedTheme.textMuted }} className="text-[10px] mt-1">{sub}</p>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </aside>

          {/* ── MAIN PRODUCT AREA ───────────────── */}
          <div className="flex-1 min-w-0">

            {/* Mobile filter / sort bar */}
            <div className="space-y-2.5 mb-5 lg:hidden">
              {/* Category pills horizontal scroll */}
              <div className="flex gap-2 overflow-x-auto scrollbar-none pb-1 -mx-4 px-4 sm:mx-0 sm:px-0">
                {[{ _id: "all", name: "All Products" }, ...categories].map((c) => {
                  const isActive = activeCategory === c._id;
                  return (
                    <button
                      key={c._id}
                      onClick={() => setActiveCategory(c._id)}
                      style={{
                        backgroundColor: isActive ? selectedTheme.buttonBg : selectedTheme.cardBg,
                        color: isActive ? selectedTheme.buttonText : selectedTheme.textForest,
                        borderColor: selectedTheme.border,
                      }}
                      className="flex-shrink-0 px-3.5 py-1.5 border text-xs font-semibold rounded-full transition-all cursor-pointer whitespace-nowrap shadow-xs"
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>

              {/* Action buttons row: Filters Modal trigger + Quick Sort dropdown */}
              <div className="flex items-center justify-between gap-2">
                <button
                  onClick={() => setMobileFiltersOpen(true)}
                  style={{ borderColor: selectedTheme.border, color: selectedTheme.textForest, backgroundColor: selectedTheme.cardBg }}
                  className="flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-semibold cursor-pointer shadow-xs"
                >
                  <Filter className="w-3.5 h-3.5" style={{ color: selectedTheme.accent }} />
                  <span>Filters</span>
                  {(priceMax < globalMax || activeCategory !== "all") && (
                    <span
                      style={{ backgroundColor: selectedTheme.accent }}
                      className="w-2 h-2 rounded-full inline-block"
                    />
                  )}
                </button>

                <div className="relative">
                  <button
                    onClick={() => setSortOpen(!sortOpen)}
                    style={{ borderColor: selectedTheme.border, color: selectedTheme.textForest, backgroundColor: selectedTheme.cardBg }}
                    className="flex items-center gap-1.5 px-3 py-1.5 border rounded-full text-xs font-semibold cursor-pointer whitespace-nowrap shadow-xs"
                  >
                    <SlidersHorizontal className="w-3.5 h-3.5" />
                    <span>{sortLabels[sortBy]}</span>
                  </button>
                  {sortOpen && (
                    <div
                      style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                      className="absolute right-0 top-full mt-1 border rounded-xl overflow-hidden z-30 w-44 shadow-xl"
                    >
                      {((showPrices ? ["default", "featured", "price_asc", "price_desc"] : ["default", "featured"]) as ("default" | "featured" | "price_asc" | "price_desc")[]).map((opt) => (
                        <button
                          key={opt}
                          onClick={() => { setSortBy(opt); setSortOpen(false); }}
                          style={{
                            backgroundColor: sortBy === opt ? selectedTheme.buttonBg : "transparent",
                            color: sortBy === opt ? selectedTheme.buttonText : selectedTheme.textForest,
                          }}
                          className="w-full text-left px-4 py-2.5 text-xs font-semibold transition-colors cursor-pointer"
                        >
                          {opt === "default" ? "Default" : opt === "featured" ? "Featured First" : opt === "price_asc" ? "Price: Low → High" : "Price: High → Low"}
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              </div>
            </div>

            {/* Results count bar */}
            <div className="flex items-center justify-between mb-4">
              <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                {filteredProducts.length === 0 ? "No results" : (
                  <>
                    <span style={{ color: selectedTheme.textForest }} className="font-semibold">{filteredProducts.length}</span>
                    {" "}{filteredProducts.length === 1 ? "product" : "products"}
                    {searchQuery && <span> for &quot;<span style={{ color: selectedTheme.accent }} className="font-semibold">{searchQuery}</span>&quot;</span>}
                  </>
                )}
              </p>
              {hasActiveFilters && (
                <button
                  onClick={clearAllFilters}
                  style={{ color: selectedTheme.accent }}
                  className="text-xs font-bold hover:opacity-70 cursor-pointer transition-opacity flex items-center gap-1"
                >
                  <X className="w-3 h-3" /> Clear filters
                </button>
              )}
            </div>

            {/* ── EMPTY STATE ── */}
            {filteredProducts.length === 0 ? (
              <div
                style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.cardBg }}
                className="border rounded-2xl text-center py-24 px-8"
              >
                <div style={{ backgroundColor: selectedTheme.tagBg }} className="w-16 h-16 rounded-2xl flex items-center justify-center mx-auto mb-5">
                  <ShoppingBag style={{ color: selectedTheme.textMuted }} className="w-7 h-7" />
                </div>
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xl font-bold mb-2">
                  No products found
                </h3>
                <p style={{ color: selectedTheme.textMuted }} className="text-sm mb-6 max-w-xs mx-auto">
                  We couldn&apos;t find anything matching your filters. Try adjusting your search or price range.
                </p>
                <button
                  onClick={clearAllFilters}
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText, borderRadius: radius }}
                  className="px-6 py-2.5 text-sm font-bold cursor-pointer transition-opacity hover:opacity-85"
                >
                  Clear Filters
                </button>
              </div>
            ) : (
              /* ── PRODUCT GRID ── */
              <div className="grid grid-cols-2 sm:grid-cols-2 md:grid-cols-3 xl:grid-cols-4 gap-2.5 sm:gap-4 md:gap-5">
                {filteredProducts.map((prod) => {
                  const hasPrice = showPrices && prod.price && prod.price > 0;
                  const stats = reviewStats[prod._id];
                  const isNew = prod._id && (prod as any).createdAt
                    ? (Date.now() - new Date((prod as any).createdAt).getTime()) / 86400000 < NEW_DAYS
                    : false;
                  return (
                    <div
                      key={prod._id}
                      style={{
                        backgroundColor: selectedTheme.cardBg,
                        borderColor: selectedTheme.border,
                        borderRadius: cardRadius,
                      }}
                      className="border overflow-hidden flex flex-col group transition-colors duration-200"
                    >
                      {/* Image */}
                      <div
                        className="relative overflow-hidden aspect-square cursor-pointer"
                        onClick={() => setSelectedProductForDetails(prod)}
                      >
                        <img
                          src={imgUrl(prod.img)}
                          alt={prod.name}
                          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                        />

                        {/* Badge row — Featured + New */}
                        <div className="absolute top-2.5 left-2.5 sm:top-3 sm:left-3 flex flex-wrap gap-1">
                          {prod.featured && (
                            <span
                              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText, borderRadius: radius }}
                              className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 sm:px-2.5 sm:py-1"
                            >
                              {isFashion ? "Must Have" : "Top Pick"}
                            </span>
                          )}
                          {isNew && (
                            <span
                              style={{ backgroundColor: selectedTheme.accent, color: "#fff", borderRadius: radius }}
                              className="text-[8px] sm:text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 sm:px-2.5 sm:py-1"
                            >
                              New
                            </span>
                          )}
                        </div>

                        {/* Hover quick-action reveal */}
                        <div
                          style={{ backgroundColor: `${selectedTheme.buttonBg}EE` }}
                          className="absolute inset-x-0 bottom-0 translate-y-full group-hover:translate-y-0 transition-transform duration-300 hidden sm:flex items-center justify-center py-3 cursor-pointer"
                          onClick={(e) => {
                            e.stopPropagation();
                            if (hasPrice) {
                              addToCart(prod);
                            } else {
                              const cleanPhone = (chatPhone || paymentSettings?.phone || "").replace(/\D/g, "");
                              window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I'm interested in "${prod.name}" — could you share the price?`)}`, "_blank");
                            }
                          }}
                        >
                          <span style={{ color: selectedTheme.buttonText }} className="text-xs font-bold uppercase tracking-widest flex items-center gap-1.5">
                            {hasPrice ? <><Plus className="w-3.5 h-3.5" /> Quick Add</> : <><MessageCircle className="w-3.5 h-3.5" /> Chat to Buy</>}
                          </span>
                        </div>
                      </div>

                      {/* Card info */}
                      <div className="p-2.5 sm:p-4 flex flex-col flex-1">
                        <h3
                          style={{ color: selectedTheme.textForest }}
                          onClick={() => setSelectedProductForDetails(prod)}
                          className={`text-xs sm:text-sm font-bold leading-snug mb-1 cursor-pointer hover:opacity-70 transition-opacity line-clamp-2 ${isFashion ? "uppercase tracking-wide font-sans text-[11px] sm:text-xs" : "font-serif"}`}
                        >
                          {prod.name}
                        </h3>

                        {/* Star ratings */}
                        {stats && stats.count > 0 ? (
                          <div className="mb-1.5 sm:mb-2">
                            <StarRating rating={stats.avg} count={stats.count} theme={selectedTheme} />
                          </div>
                        ) : (
                          <div className="mb-1.5 sm:mb-2">
                            <StarRating rating={0} count={0} theme={selectedTheme} />
                          </div>
                        )}

                        <p
                          style={{ color: selectedTheme.textMuted }}
                          className="hidden sm:block text-[11px] leading-relaxed line-clamp-2 mb-3 flex-1 cursor-pointer"
                          onClick={() => setSelectedProductForDetails(prod)}
                        >
                          {prod.desc || (isFashion ? "Signature seasonal pick." : "Carefully curated for quality.")}
                        </p>

                        {/* Price + CTA row */}
                        <div className="flex flex-col xs:flex-row items-start xs:items-center justify-between mt-auto pt-2 gap-1.5">
                          <span style={{ color: selectedTheme.textForest }} className="text-xs sm:text-sm md:text-base font-bold truncate max-w-full">
                            {hasPrice ? (
                              `${currencySymbol}${prod.price.toFixed(2)}`
                            ) : (
                              <span style={{ color: selectedTheme.textMuted }} className="text-[10px] sm:text-xs font-medium">Ask for price</span>
                            )}
                          </span>

                          {hasPrice ? (
                            <button
                              onClick={(e) => { e.stopPropagation(); addToCart(prod); }}
                              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText, borderRadius: radius }}
                              className="w-full xs:w-auto flex items-center justify-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-[11px] font-bold uppercase tracking-wider transition-opacity hover:opacity-85 cursor-pointer flex-shrink-0"
                            >
                              <Plus className="w-3 h-3" />
                              {isFashion ? "ADD" : "Cart"}
                            </button>
                          ) : (
                            <button
                              onClick={(e) => {
                                e.stopPropagation();
                                const cleanPhone = (chatPhone || paymentSettings?.phone || "").replace(/\D/g, "");
                                window.open(`https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I'm interested in "${prod.name}" — could you share the price?`)}`, "_blank");
                              }}
                              style={{ backgroundColor: "#25D366", color: "#FFFFFF", borderRadius: radius }}
                              className="w-full xs:w-auto flex items-center justify-center gap-1 px-2 py-1.5 sm:px-3 sm:py-2 text-[10px] sm:text-[11px] font-bold transition-opacity hover:opacity-85 cursor-pointer flex-shrink-0"
                            >
                              <MessageCircle className="w-3 h-3" />
                              Chat
                            </button>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>

      {/* ── STICKY VIEW CART BAR ─────────────── */}
      {cartCount > 0 && (
        <div
          className="fixed bottom-0 inset-x-0 z-40 flex items-center justify-between px-4 py-3 md:px-5 md:py-4"
          style={{ backgroundColor: selectedTheme.buttonBg, borderTop: `1px solid ${selectedTheme.border}` }}
        >
          <div className="flex items-center gap-3">
            <div className="relative">
              <ShoppingBag style={{ color: selectedTheme.buttonText }} className="w-5 h-5" />
              <span
                style={{ backgroundColor: selectedTheme.accent, color: "#fff" }}
                className="absolute -top-1.5 -right-1.5 w-4 h-4 rounded-full text-[9px] font-bold flex items-center justify-center"
              >
                {cartCount}
              </span>
            </div>
            <div>
              <p style={{ color: selectedTheme.buttonText }} className="text-xs font-bold">
                <span className="hidden sm:inline">{cartCount} item{cartCount > 1 ? "s" : ""} in cart · </span>
                {currencySymbol}{(cartTotal || 0).toFixed(2)}
              </p>
              <p style={{ color: `${selectedTheme.buttonText}BB` }} className="hidden sm:block text-[10px]">
                Tap to review your order
              </p>
            </div>
          </div>
          <button
            onClick={() => setCartOpen(true)}
            style={{ backgroundColor: selectedTheme.cardBg, color: selectedTheme.textForest, borderRadius: radius }}
            className="px-4 py-2 md:px-5 md:py-2.5 text-xs font-bold uppercase tracking-wider cursor-pointer transition-opacity hover:opacity-85 flex items-center gap-1 flex-shrink-0"
          >
            View Cart <ChevronRight className="w-3.5 h-3.5" />
          </button>
        </div>
      )}

      {/* ── BACK TO TOP ──────────────────────── */}
      {showBackTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          style={{
            backgroundColor: selectedTheme.cardBg,
            borderColor: selectedTheme.border,
            color: selectedTheme.textForest,
            bottom: cartCount > 0 ? "90px" : "24px",
          }}
          className="fixed right-5 border w-10 h-10 rounded-full flex items-center justify-center cursor-pointer transition-all hover:opacity-75 z-30"
        >
          <ArrowUp className="w-4 h-4" />
        </button>
      )}

      {/* ── MOBILE FILTERS DRAWER MODAL ──────── */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex flex-col justify-end">
          {/* Backdrop */}
          <div
            className="fixed inset-0 bg-black/60 backdrop-blur-xs transition-opacity"
            onClick={() => setMobileFiltersOpen(false)}
          />

          {/* Drawer content */}
          <div
            style={{ backgroundColor: selectedTheme.cardBg, borderTopColor: selectedTheme.border }}
            className="relative w-full max-h-[85vh] overflow-y-auto rounded-t-3xl border-t p-5 sm:p-6 space-y-6 shadow-2xl z-10"
          >
            {/* Header */}
            <div className="flex items-center justify-between pb-3 border-b" style={{ borderColor: selectedTheme.border }}>
              <div className="flex items-center gap-2">
                <Filter className="w-4 h-4" style={{ color: selectedTheme.accent }} />
                <h3 className="font-serif text-lg font-bold" style={{ color: selectedTheme.textForest }}>
                  Filter & Sort
                </h3>
              </div>
              <button
                onClick={() => setMobileFiltersOpen(false)}
                className="p-1 rounded-full hover:opacity-75 cursor-pointer"
                style={{ color: selectedTheme.textMuted }}
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Categories */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: selectedTheme.textMuted }}>
                Category
              </span>
              <div className="flex flex-wrap gap-1.5">
                {[{ _id: "all", name: "All Products" }, ...categories].map((c) => {
                  const isActive = activeCategory === c._id;
                  return (
                    <button
                      key={c._id}
                      onClick={() => setActiveCategory(c._id)}
                      style={{
                        backgroundColor: isActive ? selectedTheme.buttonBg : "transparent",
                        color: isActive ? selectedTheme.buttonText : selectedTheme.textForest,
                        borderColor: selectedTheme.border,
                      }}
                      className="px-3 py-1.5 border rounded-full text-xs font-semibold cursor-pointer transition-all"
                    >
                      {c.name}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Price Range */}
            {showPrices && globalMax > 0 && (
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: selectedTheme.textMuted }}>
                    Max Price
                  </span>
                  <span className="text-xs font-bold" style={{ color: selectedTheme.accent }}>
                    {currencySymbol}{priceMax.toLocaleString()}
                  </span>
                </div>
                <input
                  type="range"
                  min={0}
                  max={globalMax}
                  step={Math.ceil(globalMax / 100)}
                  value={priceMax}
                  onChange={(e) => setPriceMax(Number(e.target.value))}
                  style={{ accentColor: selectedTheme.buttonBg }}
                  className="w-full cursor-pointer"
                />
                <div className="flex justify-between text-[10px]" style={{ color: selectedTheme.textMuted }}>
                  <span>{currencySymbol}0</span>
                  <span>{currencySymbol}{globalMax.toLocaleString()}</span>
                </div>
              </div>
            )}

            {/* Sort options */}
            <div className="space-y-2.5">
              <span className="text-[10px] font-bold uppercase tracking-wider block" style={{ color: selectedTheme.textMuted }}>
                Sort By
              </span>
              <div className="grid grid-cols-2 gap-2">
                {((showPrices ? ["default", "featured", "price_asc", "price_desc"] : ["default", "featured"]) as ("default" | "featured" | "price_asc" | "price_desc")[]).map((opt) => (
                  <button
                    key={opt}
                    onClick={() => setSortBy(opt)}
                    style={{
                      backgroundColor: sortBy === opt ? selectedTheme.buttonBg : "transparent",
                      color: sortBy === opt ? selectedTheme.buttonText : selectedTheme.textForest,
                      borderColor: selectedTheme.border,
                    }}
                    className="px-3 py-2 border rounded-xl text-xs font-semibold text-center cursor-pointer transition-all"
                  >
                    {opt === "default" ? "Default" : opt === "featured" ? "Featured" : opt === "price_asc" ? "Price: Low → High" : "Price: High → Low"}
                  </button>
                ))}
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center gap-3 pt-3 border-t" style={{ borderColor: selectedTheme.border }}>
              {hasActiveFilters && (
                <button
                  onClick={() => { clearAllFilters(); }}
                  style={{ borderColor: selectedTheme.border, color: selectedTheme.textForest }}
                  className="flex-1 py-3 border rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer hover:opacity-75"
                >
                  Reset
                </button>
              )}
              <button
                onClick={() => setMobileFiltersOpen(false)}
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className="flex-1 py-3 rounded-xl text-xs font-bold uppercase tracking-wider cursor-pointer shadow-md text-center"
              >
                Show {filteredProducts.length} Results
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
