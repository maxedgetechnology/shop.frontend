"use client";

import React, { useEffect, useMemo, useState } from "react";
import Link from "next/link";
import { useSearchParams } from "next/navigation";
import {
  Search,
  SlidersHorizontal,
  X,
  RotateCcw,
  LayoutGrid,
  List,
  ChevronRight,
  Store,
  Sparkles,
  ShoppingBasket,
  ArrowRight,
  MessageCircle,
} from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import FreshMarketProductCard from "./FreshMarketProductCard";
import { getAisleVisual, buildWhatsAppInquiryUrl } from "./aisleIcons";

const PAGE_SIZE = 24;

export default function FreshMarketShop() {
  const searchParams = useSearchParams();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    reviews,
    currencySymbol,
    setCartOpen,
    showPrices,
    chatPhone,
  } = useStorefront();

  const initialCategory = searchParams?.get("category") || "all";
  const initialQuery = searchParams?.get("q") || "";

  const [activeCategory, setActiveCategory] = useState<string>(initialCategory);
  const [searchQuery, setSearchQuery] = useState<string>(initialQuery);
  const [featuredOnly, setFeaturedOnly] = useState<boolean>(false);
  const [sortBy, setSortBy] = useState<"featured" | "name-asc" | "price-asc" | "price-desc">(
    "featured"
  );
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid");
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  // Sync URL query params when navigating from aisle links or header search
  useEffect(() => {
    const paramCat = searchParams?.get("category") || "all";
    const paramQ = searchParams?.get("q") || "";
    setActiveCategory(paramCat);
    setSearchQuery(paramQ);
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  const pricedValues = useMemo(
    () => products.filter((p) => p.price > 0).map((p) => p.price),
    [products]
  );
  const hasAnyPriced = showPrices && pricedValues.length > 0;
  const globalMaxPrice = useMemo(
    () => (pricedValues.length > 0 ? Math.ceil(Math.max(...pricedValues)) : 100),
    [pricedValues]
  );
  const [maxPrice, setMaxPrice] = useState<number>(globalMaxPrice);

  useEffect(() => {
    setMaxPrice(globalMaxPrice);
  }, [globalMaxPrice]);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) map[c._id] = c.name;
    return map;
  }, [categories]);

  const categoryCounts = useMemo(() => {
    const counts: Record<string, number> = {};
    for (const p of products) {
      if (p.categoryId) counts[p.categoryId] = (counts[p.categoryId] || 0) + 1;
    }
    return counts;
  }, [products]);

  const reviewStatsByProduct = useMemo(() => {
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

  // Resolve category by either _id or name (supports friendly URLs)
  const resolvedCategoryId = useMemo(() => {
    if (activeCategory === "all") return "all";
    const byId = categories.find((c) => c._id === activeCategory);
    if (byId) return byId._id;
    const byName = categories.find(
      (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
    );
    return byName ? byName._id : "all";
  }, [activeCategory, categories]);

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (resolvedCategoryId !== "all" && p.categoryId !== resolvedCategoryId) return false;
      if (featuredOnly && !p.featured) return false;
      if (hasAnyPriced && p.price > 0 && p.price > maxPrice) return false;
      if (q) {
        const catName = categoryMap[p.categoryId] || "";
        const hay = `${p.name} ${catName} ${p.desc || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") {
      list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    } else if (sortBy === "price-desc") {
      list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    } else if (sortBy === "name-asc") {
      list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    } else {
      list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));
    }

    return list;
  }, [
    products,
    resolvedCategoryId,
    featuredOnly,
    hasAnyPriced,
    maxPrice,
    searchQuery,
    categoryMap,
    sortBy,
  ]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remainingCount = Math.max(0, filteredProducts.length - visibleProducts.length);

  const activeCategoryName =
    resolvedCategoryId === "all"
      ? "All Fresh Market Aisles"
      : categoryMap[resolvedCategoryId] || "Market Aisle";

  const activeAisleVisual = getAisleVisual(activeCategoryName);
  const HeadingIcon = resolvedCategoryId === "all" ? Store : activeAisleVisual.Icon;

  const storeName =
    paymentSettings?.businessName ||
    config?.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config?.slug ||
    "Fresh Market";
  const effectivePhone = chatPhone || paymentSettings?.phone || "";

  const resetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
    setFeaturedOnly(false);
    setMaxPrice(globalMaxPrice);
    setSortBy("featured");
    setVisibleCount(PAGE_SIZE);
  };

  const activeChips: { label: string; clear: () => void }[] = [];
  if (resolvedCategoryId !== "all") {
    activeChips.push({
      label: activeCategoryName,
      clear: () => {
        setActiveCategory("all");
        setVisibleCount(PAGE_SIZE);
      },
    });
  }
  if (searchQuery.trim()) {
    activeChips.push({
      label: `“${searchQuery.trim()}”`,
      clear: () => {
        setSearchQuery("");
        setVisibleCount(PAGE_SIZE);
      },
    });
  }
  if (featuredOnly) {
    activeChips.push({
      label: "Featured Only",
      clear: () => setFeaturedOnly(false),
    });
  }
  if (hasAnyPriced && maxPrice < globalMaxPrice) {
    activeChips.push({
      label: `Max ${currencySymbol}${maxPrice}`,
      clear: () => setMaxPrice(globalMaxPrice),
    });
  }

  return (
    <div>
      {/* ── AISLE HEADER BANNER ─────────────────────────────────────────────── */}
      <section className="bg-gradient-to-r from-emerald-50/90 via-white to-amber-50/50 border-b border-slate-200/90">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-7">
          <nav
            aria-label="Breadcrumb"
            className="flex items-center gap-2 text-xs font-bold text-slate-400 mb-3"
          >
            <Link href={`/${slug}`} className="hover:text-emerald-700 transition">
              Home
            </Link>
            <ChevronRight className="w-3 h-3" />
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className="hover:text-emerald-700 transition cursor-pointer text-slate-700"
            >
              Market Aisles
            </button>
            {resolvedCategoryId !== "all" && (
              <>
                <ChevronRight className="w-3 h-3" />
                <span className="text-emerald-700">{activeCategoryName}</span>
              </>
            )}
          </nav>

          <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-5">
            <div>
              <h1 className="fm-display text-2xl sm:text-4xl font-bold text-slate-900 flex items-center gap-3">
                <HeadingIcon className="w-7 h-7 text-emerald-600 shrink-0" />
                <span>{activeCategoryName}</span>
              </h1>
              <p className="text-xs sm:text-sm text-slate-600 mt-1.5">
                {showPrices
                  ? "Tap + Add on any item to build your basket right from the shelf."
                  : "Browse our full range and tap Chat to Buy on any item for instant WhatsApp ordering."}
              </p>
            </div>

            {/* Quick Aisle Pills */}
            <div className="flex flex-wrap gap-2">
              <button
                type="button"
                onClick={() => {
                  setActiveCategory("all");
                  setVisibleCount(PAGE_SIZE);
                }}
                className={`px-3.5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                  resolvedCategoryId === "all"
                    ? "fm-accent-bg bg-emerald-600 text-white shadow-sm"
                    : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-400"
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>All</span>
              </button>

              {categories.slice(0, 6).map((cat, idx) => {
                const active = resolvedCategoryId === cat._id;
                const { Icon } = getAisleVisual(cat.name, idx);
                return (
                  <button
                    key={cat._id}
                    type="button"
                    onClick={() => {
                      setActiveCategory(cat._id);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className={`px-3.5 py-2 rounded-xl text-xs font-bold transition inline-flex items-center gap-1.5 cursor-pointer ${
                      active
                        ? "fm-accent-bg bg-emerald-600 text-white shadow-sm"
                        : "bg-white border border-slate-200 text-slate-700 hover:border-emerald-400"
                    }`}
                  >
                    <Icon className="w-3.5 h-3.5" />
                    <span>{cat.name}</span>
                  </button>
                );
              })}
            </div>
          </div>
        </div>
      </section>

      {/* ── MAIN CATALOG GRID & SIDEBAR ─────────────────────────────────────── */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
          {/* Mobile Filter Backdrop */}
          {mobileFiltersOpen && (
            <div
              onClick={() => setMobileFiltersOpen(false)}
              className="fixed inset-0 bg-slate-950/50 backdrop-blur-sm z-40 lg:hidden"
            />
          )}

          {/* Filter Sidebar */}
          <aside
            className={`fixed inset-y-0 left-0 z-50 w-80 bg-white lg:bg-transparent p-5 lg:p-0 overflow-y-auto lg:overflow-visible shadow-2xl lg:shadow-none transform transition-transform duration-300 lg:static lg:col-span-3 lg:w-auto lg:translate-x-0 ${
              mobileFiltersOpen ? "translate-x-0" : "-translate-x-full"
            }`}
          >
            <div className="lg:sticky lg:top-32 space-y-5">
              {/* Mobile Close Header */}
              <div className="flex items-center justify-between lg:hidden pb-3 border-b border-slate-200">
                <h2 className="fm-display text-xl font-bold text-slate-900">Filter Items</h2>
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(false)}
                  className="w-9 h-9 rounded-xl text-slate-500 hover:bg-slate-100 flex items-center justify-center cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Search Within Aisles */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-sm space-y-2.5">
                <label
                  htmlFor="fm-shop-search"
                  className="block text-xs font-extrabold uppercase tracking-wider text-slate-700"
                >
                  Filter by Item
                </label>
                <div className="relative">
                  <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
                  <input
                    id="fm-shop-search"
                    type="search"
                    value={searchQuery}
                    onChange={(e) => {
                      setSearchQuery(e.target.value);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    placeholder="Search products or brands..."
                    className="w-full pl-9 pr-3 py-2.5 rounded-xl bg-slate-50 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500 transition"
                  />
                </div>
              </div>

              {/* Supermarket Aisles */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-sm space-y-1.5">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700 mb-2">
                  Supermarket Aisles
                </h3>

                <button
                  type="button"
                  onClick={() => {
                    setActiveCategory("all");
                    setVisibleCount(PAGE_SIZE);
                    setMobileFiltersOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm transition cursor-pointer ${
                    resolvedCategoryId === "all"
                      ? "fm-accent-bg bg-emerald-600 text-white font-bold shadow-sm"
                      : "text-slate-700 font-medium hover:bg-emerald-50"
                  }`}
                >
                  <span className="flex items-center gap-2.5">
                    <Store
                      className={`w-4 h-4 ${
                        resolvedCategoryId === "all" ? "text-white" : "text-emerald-600"
                      }`}
                    />
                    <span>All Aisles</span>
                  </span>
                  <span
                    className={`text-xs font-bold ${
                      resolvedCategoryId === "all" ? "text-emerald-100" : "text-slate-400"
                    }`}
                  >
                    {products.length}
                  </span>
                </button>

                <div className="space-y-1 max-h-[340px] overflow-y-auto pr-1">
                  {categories.map((cat, idx) => {
                    const active = resolvedCategoryId === cat._id;
                    const { Icon, iconColor } = getAisleVisual(cat.name, idx);
                    const count = categoryCounts[cat._id] || 0;
                    return (
                      <button
                        key={cat._id}
                        type="button"
                        onClick={() => {
                          setActiveCategory(cat._id);
                          setVisibleCount(PAGE_SIZE);
                          setMobileFiltersOpen(false);
                        }}
                        className={`w-full flex items-center justify-between px-3 py-2.5 rounded-xl text-xs sm:text-sm transition cursor-pointer text-left ${
                          active
                            ? "fm-accent-bg bg-emerald-600 text-white font-bold shadow-sm"
                            : "text-slate-700 font-medium hover:bg-emerald-50"
                        }`}
                      >
                        <span className="flex items-center gap-2.5 min-w-0">
                          <Icon
                            className={`w-4 h-4 shrink-0 ${active ? "text-white" : iconColor}`}
                          />
                          <span className="truncate">{cat.name}</span>
                        </span>
                        <span
                          className={`text-xs font-bold shrink-0 ml-2 ${
                            active ? "text-emerald-100" : "text-slate-400"
                          }`}
                        >
                          {count}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Highlights & Price Filter */}
              <div className="bg-white p-4 rounded-3xl border border-slate-200/90 shadow-sm space-y-3">
                <h3 className="text-xs font-extrabold uppercase tracking-wider text-slate-700">
                  Preferences
                </h3>
                <label className="flex items-center justify-between cursor-pointer py-1">
                  <span className="text-sm font-medium text-slate-700 flex items-center gap-2">
                    <Sparkles className="w-4 h-4 text-amber-500" /> Featured Picks Only
                  </span>
                  <input
                    type="checkbox"
                    checked={featuredOnly}
                    onChange={(e) => {
                      setFeaturedOnly(e.target.checked);
                      setVisibleCount(PAGE_SIZE);
                    }}
                    className="w-4 h-4 rounded accent-emerald-600"
                  />
                </label>

                {hasAnyPriced && (
                  <div className="pt-3 border-t border-slate-100 space-y-2">
                    <div className="flex items-center justify-between">
                      <span className="text-xs font-bold text-slate-600">Max Item Price</span>
                      <span className="text-sm font-extrabold text-emerald-700">
                        {currencySymbol}
                        {maxPrice.toFixed(2)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={1}
                      max={globalMaxPrice}
                      step={1}
                      value={maxPrice}
                      onChange={(e) => {
                        setMaxPrice(Number(e.target.value));
                        setVisibleCount(PAGE_SIZE);
                      }}
                      className="w-full accent-emerald-600 cursor-pointer"
                    />
                    <div className="flex justify-between text-[11px] text-slate-400 font-semibold">
                      <span>{currencySymbol}1</span>
                      <span>
                        {currencySymbol}
                        {globalMaxPrice}
                      </span>
                    </div>
                  </div>
                )}
              </div>

              {/* Reset Filters */}
              <button
                type="button"
                onClick={resetFilters}
                className="w-full py-3 px-4 rounded-2xl border border-slate-300 bg-white text-xs font-extrabold uppercase tracking-wider text-slate-700 hover:border-emerald-600 hover:text-emerald-700 transition inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                <RotateCcw className="w-3.5 h-3.5" />
                <span>Reset All Filters</span>
              </button>
            </div>
          </aside>

          {/* Main Products Area */}
          <div className="lg:col-span-9 space-y-5">
            {/* Toolbar */}
            <div className="bg-white px-4 py-3 rounded-2xl border border-slate-200/90 shadow-sm flex flex-wrap items-center justify-between gap-3">
              <div className="flex items-center gap-3">
                <button
                  type="button"
                  onClick={() => setMobileFiltersOpen(true)}
                  className="lg:hidden inline-flex items-center gap-2 px-3.5 py-2 rounded-xl bg-emerald-50 text-emerald-800 border border-emerald-200 text-xs font-extrabold cursor-pointer"
                >
                  <SlidersHorizontal className="w-3.5 h-3.5" />
                  <span>Filters</span>
                </button>
                <p className="text-sm text-slate-600">
                  Showing{" "}
                  <strong className="text-slate-900 font-extrabold">
                    {visibleProducts.length}
                  </strong>{" "}
                  of{" "}
                  <strong className="text-slate-900 font-extrabold">
                    {filteredProducts.length}
                  </strong>{" "}
                  items
                </p>
              </div>

              <div className="flex items-center gap-2.5 ml-auto">
                <label
                  htmlFor="fm-sort-select"
                  className="hidden sm:inline text-xs font-bold text-slate-500"
                >
                  Sort by:
                </label>
                <select
                  id="fm-sort-select"
                  value={sortBy}
                  onChange={(e) => setSortBy(e.target.value as any)}
                  className="px-3.5 py-2 rounded-xl bg-slate-50 border border-slate-200 text-xs font-bold text-slate-800 focus:outline-none focus:border-emerald-600 cursor-pointer"
                >
                  <option value="featured">Popular Staples</option>
                  <option value="name-asc">Name: A to Z</option>
                  {hasAnyPriced && <option value="price-asc">Price: Low to High</option>}
                  {hasAnyPriced && <option value="price-desc">Price: High to Low</option>}
                </select>

                {/* Grid / List View Switcher */}
                <div className="hidden sm:inline-flex items-center p-1 rounded-xl bg-slate-100 border border-slate-200">
                  <button
                    type="button"
                    onClick={() => setViewMode("grid")}
                    aria-label="Grid view"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                      viewMode === "grid"
                        ? "bg-white text-emerald-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <LayoutGrid className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setViewMode("list")}
                    aria-label="List view"
                    className={`w-8 h-8 rounded-lg flex items-center justify-center transition cursor-pointer ${
                      viewMode === "list"
                        ? "bg-white text-emerald-700 shadow-sm"
                        : "text-slate-500 hover:text-slate-900"
                    }`}
                  >
                    <List className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>

            {/* Active Filter Chips */}
            {activeChips.length > 0 && (
              <div className="flex flex-wrap items-center gap-2">
                <span className="text-xs font-bold text-slate-400 mr-1">Active Filters:</span>
                {activeChips.map((chip, idx) => (
                  <button
                    key={idx}
                    type="button"
                    onClick={chip.clear}
                    className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100/80 hover:bg-emerald-200 text-xs font-bold text-emerald-900 transition cursor-pointer"
                  >
                    <span>{chip.label}</span>
                    <X className="w-3 h-3" />
                  </button>
                ))}
              </div>
            )}

            {/* Products Grid / List */}
            {filteredProducts.length === 0 ? (
              <div className="bg-white rounded-3xl border border-slate-200 py-16 px-6 text-center space-y-4">
                <div className="w-16 h-16 rounded-2xl bg-emerald-50 text-emerald-600 mx-auto flex items-center justify-center">
                  <ShoppingBasket className="w-8 h-8" />
                </div>
                <div>
                  <h3 className="fm-display text-2xl font-bold text-slate-900">
                    No items matched those filters
                  </h3>
                  <p className="text-sm text-slate-500 mt-1 max-w-md mx-auto">
                    Try clearing your search, choosing another aisle, or resetting all filters.
                  </p>
                </div>
                <button
                  type="button"
                  onClick={resetFilters}
                  className="fm-accent-bg px-6 py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold uppercase tracking-wider hover:bg-emerald-700 transition cursor-pointer"
                >
                  Show All Items
                </button>
              </div>
            ) : (
              <>
                <div
                  className={
                    viewMode === "list"
                      ? "flex flex-col gap-4"
                      : "grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-5"
                  }
                >
                  {visibleProducts.map((prod) => (
                    <FreshMarketProductCard
                      key={prod._id}
                      product={prod}
                      categoryName={categoryMap[prod.categoryId]}
                      viewMode={viewMode}
                      rating={reviewStatsByProduct[prod._id]}
                    />
                  ))}
                </div>

                {/* Pagination / Load More */}
                {remainingCount > 0 && (
                  <div className="pt-4 text-center">
                    <button
                      type="button"
                      onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                      className="inline-flex items-center gap-2 px-7 py-3.5 rounded-2xl bg-slate-900 hover:bg-emerald-600 text-white text-xs sm:text-sm font-extrabold transition shadow-md cursor-pointer"
                    >
                      <span>
                        Load More Items ({Math.min(PAGE_SIZE, remainingCount)} more of{" "}
                        {remainingCount} remaining)
                      </span>
                      <ArrowRight className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </>
            )}

            {/* Bottom Callout Card */}
            <div className="mt-8 rounded-3xl bg-gradient-to-r from-emerald-900 to-teal-800 text-white p-6 sm:p-8 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-5 shadow-xl shadow-emerald-950/10">
              <div className="space-y-1.5">
                <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[11px] font-extrabold uppercase">
                  {showPrices ? "Fast Checkout" : "Direct Assistance"}
                </span>
                <h3 className="fm-display text-2xl font-bold mt-1">
                  {showPrices
                    ? "Ready to check out your basket?"
                    : `Can't find an item at ${storeName}?`}
                </h3>
                <p className="text-xs sm:text-sm text-emerald-100">
                  {showPrices
                    ? "Review your selected groceries, apply any coupon code, and complete your order in seconds."
                    : "Message our team directly on WhatsApp for bulk orders, pricing, or special stock requests."}
                </p>
              </div>

              {showPrices ? (
                <button
                  type="button"
                  onClick={() => setCartOpen(true)}
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-white text-emerald-900 text-xs font-extrabold hover:bg-amber-300 hover:text-slate-950 transition shrink-0 shadow-sm cursor-pointer"
                >
                  <span>Open Basket</span>
                  <ArrowRight className="w-3.5 h-3.5" />
                </button>
              ) : effectivePhone ? (
                <a
                  href={buildWhatsAppInquiryUrl(effectivePhone, "an order inquiry", storeName)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-2 px-5 py-3 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold transition shrink-0 shadow-sm"
                >
                  <MessageCircle className="w-4 h-4" />
                  <span>Chat on WhatsApp</span>
                </a>
              ) : null}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
