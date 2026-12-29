"use client";

import React, { useEffect, useMemo, useState } from "react";
import { useSearchParams } from "next/navigation";
import { Heart } from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import VerdeMarketProductCard from "./VerdeMarketProductCard";

const PAGE_SIZE = 24;

export default function VerdeMarketShop() {
  const searchParams = useSearchParams();
  const { categories, products, wishlist, showPrices } = useStorefront();

  const [activeCategory, setActiveCategory] = useState<string>(
    searchParams?.get("category") || "all"
  );
  const [searchQuery, setSearchQuery] = useState<string>(searchParams?.get("q") || "");
  const [sortBy, setSortBy] = useState<"featured" | "price-asc" | "price-desc" | "name">(
    "featured"
  );
  const [viewMode, setViewMode] = useState<"grid-3" | "grid-2" | "list">("grid-3");
  const [wishlistOnly, setWishlistOnly] = useState<boolean>(false);
  const [visibleCount, setVisibleCount] = useState<number>(PAGE_SIZE);

  useEffect(() => {
    setActiveCategory(searchParams?.get("category") || "all");
    setSearchQuery(searchParams?.get("q") || "");
    setVisibleCount(PAGE_SIZE);
  }, [searchParams]);

  const categoryMap = useMemo(() => {
    const map: Record<string, string> = {};
    for (const c of categories) map[c._id] = c.name;
    return map;
  }, [categories]);

  const resolvedCategoryId = useMemo(() => {
    if (activeCategory === "all") return "all";
    const byId = categories.find((c) => c._id === activeCategory);
    if (byId) return byId._id;
    const byName = categories.find(
      (c) => c.name.toLowerCase() === activeCategory.toLowerCase()
    );
    return byName ? byName._id : "all";
  }, [activeCategory, categories]);

  const hasPriced = useMemo(
    () => showPrices && products.some((p) => p.price > 0),
    [showPrices, products]
  );

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    let list = products.filter((p) => {
      if (resolvedCategoryId !== "all" && p.categoryId !== resolvedCategoryId) return false;
      if (wishlistOnly && !wishlist.includes(p._id)) return false;
      if (q) {
        const catName = categoryMap[p.categoryId] || "";
        const hay = `${p.name} ${catName} ${p.desc || ""}`.toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (sortBy === "price-asc") list = [...list].sort((a, b) => (a.price || 0) - (b.price || 0));
    else if (sortBy === "price-desc") list = [...list].sort((a, b) => (b.price || 0) - (a.price || 0));
    else if (sortBy === "name") list = [...list].sort((a, b) => a.name.localeCompare(b.name));
    else list = [...list].sort((a, b) => Number(Boolean(b.featured)) - Number(Boolean(a.featured)));

    return list;
  }, [products, resolvedCategoryId, wishlistOnly, wishlist, searchQuery, categoryMap, sortBy]);

  const visibleProducts = filteredProducts.slice(0, visibleCount);
  const remaining = Math.max(0, filteredProducts.length - visibleProducts.length);

  const resetFilters = () => {
    setActiveCategory("all");
    setSearchQuery("");
    setSortBy("featured");
    setWishlistOnly(false);
    setVisibleCount(PAGE_SIZE);
  };

  return (
    <div>
      {/* Supermarket Aisles Editorial Banner */}
      <section className="vm-grid-bg border-b-2 border-[#143627]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12 md:py-16 flex flex-col lg:flex-row lg:items-end justify-between gap-8">
          <div>
            <div className="inline-flex items-center gap-2 bg-[#C6E853] border border-[#143627] px-3 py-1 mb-4">
              <span className="w-2 h-2 bg-[#143627]" />
              <span className="vm-mono text-[10px] font-bold uppercase tracking-[0.2em]">
                IN-STOCK // TODAY&apos;S AISLES
              </span>
            </div>
            <h1 className="vm-serif text-5xl sm:text-6xl md:text-7xl leading-[0.95] text-[#143627]">
              Supermarket <em className="italic text-[#E84A27]">Aisles.</em>
            </h1>
          </div>

          <div className="flex flex-wrap items-center gap-6 bg-[#FAF7F0] border-2 border-[#143627] p-5 vm-hard-shadow">
            <div>
              <span className="vm-mono text-[10px] uppercase tracking-widest text-[#56635B] block">
                SHOWING
              </span>
              <span className="vm-serif text-3xl text-[#143627]">
                {filteredProducts.length} Staples
              </span>
            </div>
            <div className="w-[1px] h-10 bg-[#D4CFC2]" />
            <div>
              <span className="vm-mono text-[10px] uppercase tracking-widest text-[#56635B] block">
                AISLES
              </span>
              <span className="vm-mono text-xs font-bold text-[#E84A27] uppercase">
                {categories.length} CATEGORIES
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* Sticky Aisle Filter, Search, Sort & View Switcher */}
      <section className="sticky top-16 md:top-20 z-30 bg-[#EFECE2] border-b-2 border-[#143627]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-4 flex flex-col xl:flex-row xl:items-center justify-between gap-4">
          {/* Category Tabs */}
          <div className="flex items-center gap-1.5 overflow-x-auto pb-1 xl:pb-0 scrollbar-none">
            <button
              type="button"
              onClick={() => {
                setActiveCategory("all");
                setVisibleCount(PAGE_SIZE);
              }}
              className={`shrink-0 px-3.5 py-2 vm-mono text-[11px] font-semibold uppercase tracking-[0.12em] border border-[#143627] transition-colors cursor-pointer ${
                resolvedCategoryId === "all"
                  ? "bg-[#143627] text-[#C6E853]"
                  : "bg-[#FAF7F0] text-[#143627] hover:bg-[#C6E853]"
              }`}
            >
              All Aisles
            </button>
            {categories.map((cat) => {
              const active = resolvedCategoryId === cat._id;
              return (
                <button
                  key={cat._id}
                  type="button"
                  onClick={() => {
                    setActiveCategory(cat._id);
                    setVisibleCount(PAGE_SIZE);
                  }}
                  className={`shrink-0 px-3.5 py-2 vm-mono text-[11px] font-semibold uppercase tracking-[0.12em] border border-[#143627] transition-colors cursor-pointer whitespace-nowrap ${
                    active
                      ? "bg-[#143627] text-[#C6E853]"
                      : "bg-[#FAF7F0] text-[#143627] hover:bg-[#C6E853]"
                  }`}
                >
                  {cat.name}
                </button>
              );
            })}
          </div>

          {/* Search + Pantry Filter + Sort + Grid Switcher */}
          <div className="flex flex-wrap items-center gap-2.5 shrink-0">
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setVisibleCount(PAGE_SIZE);
              }}
              placeholder="Search items, brands..."
              className="flex-1 sm:flex-none sm:w-52 bg-[#FAF7F0] border border-[#143627] px-3.5 py-2 vm-mono text-xs placeholder:text-[#56635B] outline-none focus:border-[#E84A27]"
            />

            <button
              type="button"
              onClick={() => {
                setWishlistOnly((prev) => !prev);
                setVisibleCount(PAGE_SIZE);
              }}
              className={`inline-flex items-center gap-1.5 border border-[#143627] px-3 py-2 vm-mono text-[11px] uppercase tracking-wider transition-colors cursor-pointer ${
                wishlistOnly
                  ? "bg-[#E84A27] text-[#FAF7F0] border-[#E84A27]"
                  : "bg-[#FAF7F0] text-[#143627] hover:bg-[#C6E853]"
              }`}
            >
              <Heart className={`w-3.5 h-3.5 ${wishlistOnly ? "fill-current" : ""}`} />
              <span>Saved</span>
            </button>

            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as any)}
              className="bg-[#FAF7F0] border border-[#143627] px-3 py-2 vm-mono text-xs uppercase tracking-wider outline-none focus:border-[#E84A27] cursor-pointer"
            >
              <option value="featured">Sort: Fresh Picks</option>
              <option value="name">Name: A → Z</option>
              {hasPriced && <option value="price-asc">Price: Low → High</option>}
              {hasPriced && <option value="price-desc">Price: High → Low</option>}
            </select>

            <div className="hidden sm:inline-flex border border-[#143627] bg-[#FAF7F0]">
              {(
                [
                  { id: "grid-3", label: "III" },
                  { id: "grid-2", label: "II" },
                  { id: "list", label: "≡" },
                ] as const
              ).map((v, i) => (
                <button
                  key={v.id}
                  type="button"
                  onClick={() => setViewMode(v.id)}
                  className={`px-3 py-2 vm-mono text-[11px] font-bold transition-colors cursor-pointer ${
                    i > 0 ? "border-l border-[#143627]" : ""
                  } ${
                    viewMode === v.id
                      ? "bg-[#143627] text-[#C6E853]"
                      : "text-[#143627] hover:bg-[#EFECE2]"
                  }`}
                >
                  {v.label}
                </button>
              ))}
            </div>
          </div>
        </div>
      </section>

      {/* Catalog Grid */}
      <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12 md:py-16 min-h-[55vh]">
        {filteredProducts.length === 0 ? (
          <div className="py-20 text-center border-2 border-[#143627] bg-[#EFECE2]">
            <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-bold mb-3">
              AISLE EMPTY
            </p>
            <h2 className="vm-serif text-4xl text-[#143627]">No items match your filters.</h2>
            <button
              type="button"
              onClick={resetFilters}
              className="mt-6 bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border border-[#143627] px-6 py-3 vm-mono text-xs uppercase tracking-widest transition-colors cursor-pointer"
            >
              Reset Aisle Filters
            </button>
          </div>
        ) : (
          <>
            <div
              className={
                viewMode === "list"
                  ? "flex flex-col gap-5"
                  : viewMode === "grid-2"
                  ? "grid grid-cols-1 md:grid-cols-2 gap-8"
                  : "grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-7"
              }
            >
              {visibleProducts.map((prod, idx) => (
                <VerdeMarketProductCard
                  key={prod._id}
                  product={prod}
                  categoryName={categoryMap[prod.categoryId]}
                  aisleIndex={idx}
                  viewMode={viewMode}
                />
              ))}
            </div>

            {remaining > 0 && (
              <div className="mt-12 text-center">
                <button
                  type="button"
                  onClick={() => setVisibleCount((prev) => prev + PAGE_SIZE)}
                  className="bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border-2 border-[#143627] px-8 py-4 vm-mono text-xs font-bold uppercase tracking-[0.18em] transition-colors cursor-pointer"
                >
                  Load More ({Math.min(PAGE_SIZE, remaining)} of {remaining} Remaining) ↓
                </button>
              </div>
            )}
          </>
        )}
      </div>

      {/* 3-Column Supermarket Promises Strip */}
      <section className="border-t-2 border-[#143627] bg-[#EFECE2]">
        <div className="max-w-[1440px] mx-auto grid grid-cols-1 md:grid-cols-3">
          <div className="p-8 md:p-11 border-b-2 md:border-b-0 md:border-r-2 border-[#143627]">
            <span className="vm-mono text-xs font-bold text-[#E84A27] tracking-widest">
              01 // FRESH SELECTION
            </span>
            <h3 className="vm-serif text-3xl mt-2 text-[#143627]">Authentic Staples Daily</h3>
            <p className="text-sm text-[#56635B] mt-3 leading-relaxed">
              Handpicked groceries, spices, fresh produce, and trusted pantry essentials stocked every day.
            </p>
          </div>
          <div className="p-8 md:p-11 border-b-2 md:border-b-0 md:border-r-2 border-[#143627] bg-[#C6E853]">
            <span className="vm-mono text-xs font-bold text-[#143627] tracking-widest">
              02 // CONVENIENT SHOPPING
            </span>
            <h3 className="vm-serif text-3xl mt-2 text-[#143627]">Fast Pickup &amp; Delivery</h3>
            <p className="text-sm text-[#143627]/85 mt-3 leading-relaxed">
              Order online or message us directly for quick collection in-store or local doorstep delivery.
            </p>
          </div>
          <div className="p-8 md:p-11">
            <span className="vm-mono text-xs font-bold text-[#E84A27] tracking-widest">
              03 // QUALITY PROMISE
            </span>
            <h3 className="vm-serif text-3xl mt-2 text-[#143627]">100% Freshness Guarantee</h3>
            <p className="text-sm text-[#56635B] mt-3 leading-relaxed">
              Every basket is checked with care so your family gets top-quality ingredients every time.
            </p>
          </div>
        </div>
      </section>
    </div>
  );
}
