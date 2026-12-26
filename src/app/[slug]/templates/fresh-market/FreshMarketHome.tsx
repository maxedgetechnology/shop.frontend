"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import {
  ArrowRight,
  CheckCircle2,
  Flame,
  Star,
  Truck,
  ShieldCheck,
  Sprout,
  MessageCircle,
  Clock,
  Sparkles,
  Store,
  CornerDownRight,
} from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import FreshMarketProductCard from "./FreshMarketProductCard";
import { getAisleVisual, freshImgUrl, buildWhatsAppInquiryUrl } from "./aisleIcons";
import StoreLocationMap from "@/components/StoreLocationMap";

export default function FreshMarketHome() {
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    reviews,
    flashDeals,
    setReviewModalOpen,
    currencySymbol,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [activeTab, setActiveTab] = useState<string>("all");

  const storeName =
    paymentSettings?.businessName ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config?.slug ||
    "Fresh Market";

  const effectivePhone = chatPhone || paymentSettings?.phone || "";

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

  const avgRating =
    reviews.length > 0
      ? (reviews.reduce((acc, r) => acc + (r.rating || 5), 0) / reviews.length).toFixed(1)
      : "4.9";

  // Top 2 categories with products for the right-side hero promo cards
  const promoCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => (categoryCounts[b._id] || 0) - (categoryCounts[a._id] || 0))
      .slice(0, 2)
      .map((cat) => {
        const sampleProd = products.find((p) => p.categoryId === cat._id && p.img);
        return {
          cat,
          count: categoryCounts[cat._id] || 0,
          img: sampleProd?.img,
        };
      });
  }, [categories, products, categoryCounts]);

  // Tabbed essentials items
  const topTabCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => (categoryCounts[b._id] || 0) - (categoryCounts[a._id] || 0))
      .slice(0, 3);
  }, [categories, categoryCounts]);

  const hasPricedUnder5 = useMemo(
    () => showPrices && products.some((p) => p.price > 0 && p.price < 5),
    [showPrices, products]
  );

  const tabProducts = useMemo(() => {
    if (activeTab === "all") {
      const featured = products.filter((p) => p.featured);
      return (featured.length >= 4 ? featured : products).slice(0, 8);
    }
    if (activeTab === "under5") {
      return products.filter((p) => p.price > 0 && p.price < 5).slice(0, 8);
    }
    return products.filter((p) => p.categoryId === activeTab).slice(0, 8);
  }, [products, activeTab]);

  // Flash deals showcase items (if merchant has active flash deals)
  const flashDealItems = useMemo(() => {
    if (!flashDeals || flashDeals.length === 0) return [];
    const featured = products.filter((p) => p.featured);
    return (featured.length > 0 ? featured : products).slice(0, 4);
  }, [flashDeals, products]);

  const heroCover =
    config?.coverImg ||
    "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1400&q=85";

  return (
    <div className="pb-12">
      {/* ── 1. HERO BENTO SECTION ───────────────────────────────────────────── */}
      {config?.showHero !== false && (
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-6 pb-8">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Main 8-Col Hero Card */}
            <div className="lg:col-span-8 relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-emerald-950 via-emerald-900 to-teal-900 text-white p-7 sm:p-10 lg:p-12 flex flex-col justify-between min-h-[390px] sm:min-h-[430px] shadow-2xl shadow-emerald-950/15">
              {config?.heroBgType !== "color" && (
                <img
                  src={freshImgUrl(heroCover)}
                  alt={storeName}
                  className="absolute inset-0 w-full h-full object-cover mix-blend-overlay opacity-35 pointer-events-none"
                />
              )}
              <div className="absolute -right-24 -top-24 w-72 h-72 rounded-full bg-emerald-400/20 blur-3xl pointer-events-none" />

              <div className="relative z-10 max-w-xl space-y-5">
                <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-amber-400 text-slate-950 text-xs font-extrabold shadow-sm">
                  <Sprout className="w-3.5 h-3.5" />
                  <span>
                    {products.length > 0
                      ? `${products.length}+ Fresh Groceries & Essentials`
                      : `Welcome to ${storeName}`}
                  </span>
                </div>

                <h1 className="fm-display text-3xl sm:text-5xl lg:text-[52px] leading-[1.08] font-bold tracking-tight">
                  {config?.heroTitle || `Fresh groceries from ${storeName}, ready when you are.`}
                </h1>

                <p className="text-emerald-100/90 text-sm sm:text-base leading-relaxed max-w-lg">
                  {config?.heroSubtitle ||
                    "Browse authentic produce, bakery favorites, spices, drinks, and everyday pantry essentials at fair neighborhood prices."}
                </p>

                <div className="flex flex-wrap items-center gap-3 pt-1">
                  <Link
                    href={`/${slug}/products`}
                    className="px-7 py-3.5 rounded-2xl bg-amber-400 text-slate-950 text-sm font-extrabold hover:bg-amber-300 transition shadow-lg inline-flex items-center gap-2.5"
                  >
                    <span>Start Shopping</span>
                    <ArrowRight className="w-4 h-4" />
                  </Link>

                  <a
                    href="#aisles"
                    className="px-6 py-3.5 rounded-2xl bg-white/10 hover:bg-white/20 backdrop-blur-md border border-white/20 text-white text-sm font-bold transition inline-flex items-center gap-2"
                  >
                    <Store className="w-4 h-4 text-amber-300" />
                    <span>Browse Aisles</span>
                  </a>
                </div>
              </div>

              {/* Bottom Trust Badges */}
              <div className="relative z-10 mt-8 pt-5 border-t border-white/15 flex flex-wrap items-center gap-x-6 gap-y-2 text-xs text-emerald-100 font-semibold">
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {avgRating}★ Rated Store
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {categories.length} Organized Aisles
                </span>
                <span className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0" />
                  {showPrices ? "Fast Delivery & Pickup" : "Instant WhatsApp Ordering"}
                </span>
              </div>
            </div>

            {/* Right 4-Col Promo Stack */}
            <div className="lg:col-span-4 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-1 gap-5">
              {/* Promo Card 1 */}
              {promoCategories[0] ? (
                <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-amber-50 to-orange-100/90 border border-amber-200/80 p-6 flex flex-col justify-between min-h-[200px] group shadow-sm hover:shadow-lg transition">
                  {promoCategories[0].img && (
                    <img
                      src={freshImgUrl(promoCategories[0].img)}
                      alt={promoCategories[0].cat.name}
                      className="absolute right-0 bottom-0 w-36 h-36 object-cover rounded-tl-3xl opacity-95 group-hover:scale-105 transition-transform duration-500 shadow-lg"
                    />
                  )}
                  <div className="relative z-10 max-w-[65%]">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-amber-400 text-slate-950 text-[10px] font-extrabold uppercase tracking-wider">
                      <Sparkles className="w-3 h-3" /> Popular Aisle
                    </span>
                    <h2 className="fm-display text-xl sm:text-2xl font-bold text-slate-900 mt-2.5 leading-tight">
                      {promoCategories[0].cat.name}
                    </h2>
                    <p className="text-xs text-slate-700 font-medium mt-1">
                      {promoCategories[0].count} items in stock
                    </p>
                  </div>
                  <div className="relative z-10 mt-4">
                    <Link
                      href={`/${slug}/products?category=${encodeURIComponent(
                        promoCategories[0].cat._id
                      )}`}
                      className="inline-flex items-center gap-2 text-xs font-extrabold text-amber-950 bg-white px-4 py-2.5 rounded-xl shadow-sm hover:bg-slate-900 hover:text-white transition"
                    >
                      <span>Shop Aisle</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : null}

              {/* Promo Card 2 */}
              {promoCategories[1] ? (
                <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-sky-50 to-cyan-100/80 border border-sky-200/80 p-6 flex flex-col justify-between min-h-[200px] group shadow-sm hover:shadow-lg transition">
                  {promoCategories[1].img && (
                    <img
                      src={freshImgUrl(promoCategories[1].img)}
                      alt={promoCategories[1].cat.name}
                      className="absolute right-0 bottom-0 w-36 h-36 object-cover rounded-tl-3xl opacity-95 group-hover:scale-105 transition-transform duration-500 shadow-lg"
                    />
                  )}
                  <div className="relative z-10 max-w-[65%]">
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      <Flame className="w-3 h-3" /> Customer Favorite
                    </span>
                    <h2 className="fm-display text-xl sm:text-2xl font-bold text-slate-900 mt-2.5 leading-tight">
                      {promoCategories[1].cat.name}
                    </h2>
                    <p className="text-xs text-slate-700 font-medium mt-1">
                      {promoCategories[1].count} items ready to order
                    </p>
                  </div>
                  <div className="relative z-10 mt-4">
                    <Link
                      href={`/${slug}/products?category=${encodeURIComponent(
                        promoCategories[1].cat._id
                      )}`}
                      className="inline-flex items-center gap-2 text-xs font-extrabold text-sky-950 bg-white px-4 py-2.5 rounded-xl shadow-sm hover:bg-emerald-600 hover:text-white transition"
                    >
                      <span>Explore Now</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              ) : (
                <div className="relative rounded-[2rem] overflow-hidden bg-gradient-to-br from-emerald-50 to-teal-100/80 border border-emerald-200/80 p-6 flex flex-col justify-between min-h-[200px] shadow-sm">
                  <div>
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-lg bg-emerald-600 text-white text-[10px] font-extrabold uppercase tracking-wider">
                      Direct Support
                    </span>
                    <h2 className="fm-display text-2xl font-bold text-slate-900 mt-2.5 leading-tight">
                      Need help finding an item?
                    </h2>
                    <p className="text-xs text-slate-600 mt-1">
                      Chat directly with our store team for quick assistance.
                    </p>
                  </div>
                  {effectivePhone && (
                    <a
                      href={buildWhatsAppInquiryUrl(effectivePhone, "your products", storeName)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="mt-4 inline-flex items-center gap-2 text-xs font-extrabold text-white bg-[#25D366] px-4 py-2.5 rounded-xl shadow-sm hover:bg-[#1ebe5d] transition w-fit"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      <span>Chat on WhatsApp</span>
                    </a>
                  )}
                </div>
              )}
            </div>
          </div>
        </section>
      )}

      {/* ── 2. SHOP BY AISLE ────────────────────────────────────────────────── */}
      {categories.length > 0 && (
        <section id="aisles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="flex items-end justify-between gap-4 mb-6">
            <div>
              <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
                Browse Supermarket
              </span>
              <h2 className="fm-display text-2xl sm:text-3xl font-bold text-slate-900 mt-0.5">
                Shop by Aisle
              </h2>
            </div>
            <Link
              href={`/${slug}/products`}
              className="inline-flex items-center gap-1.5 text-xs font-extrabold text-emerald-700 hover:text-emerald-800 transition shrink-0"
            >
              <span>View All Aisles</span>
              <ArrowRight className="w-3.5 h-3.5" />
            </Link>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4">
            {categories.slice(0, 12).map((cat, idx) => {
              const vis = getAisleVisual(cat.name, idx);
              const Icon = vis.Icon;
              const count = categoryCounts[cat._id] || 0;
              return (
                <Link
                  key={cat._id}
                  href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                  className={`group bg-white ${vis.hoverBg} border border-slate-200/90 ${vis.hoverBorder} rounded-3xl p-5 text-center transition-all duration-300 hover:-translate-y-1 hover:shadow-lg flex flex-col items-center`}
                >
                  <div
                    className={`w-14 h-14 rounded-2xl ${vis.iconBg} ${vis.iconColor} flex items-center justify-center ${vis.hoverIconBg} group-hover:text-white transition-all duration-300`}
                  >
                    <Icon className="w-6 h-6" />
                  </div>
                  <h3 className="text-xs sm:text-sm font-extrabold text-slate-900 mt-3.5 line-clamp-2 leading-snug">
                    {cat.name}
                  </h3>
                  <p className={`text-[11px] ${vis.subColor} font-semibold mt-1`}>
                    {count} {count === 1 ? "item" : "items"}
                  </p>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 3. FLASH DEALS (WHEN ACTIVE) ────────────────────────────────────── */}
      {flashDeals.length > 0 && flashDealItems.length > 0 && (
        <section id="flash-deals" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="bg-gradient-to-br from-emerald-50 via-white to-amber-50/70 rounded-[2rem] border border-emerald-200/80 p-6 sm:p-8 shadow-sm">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 mb-7">
              <div className="flex flex-wrap items-center gap-3">
                <span className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500 text-white text-xs font-extrabold uppercase tracking-wider shadow-sm">
                  <Flame className="w-3.5 h-3.5" /> Flash Deal
                </span>
                <h2 className="fm-display text-2xl sm:text-3xl font-bold text-slate-900">
                  {flashDeals[0].title || "Today's Special Offers"}
                </h2>
              </div>

              <div className="flex items-center gap-2 text-xs font-bold text-slate-700 bg-white px-4 py-2 rounded-2xl border border-slate-200 shadow-sm w-fit">
                <Clock className="w-4 h-4 text-rose-500" />
                <span>
                  Save{" "}
                  <strong className="text-rose-600">
                    {flashDeals[0].discountValue?.includes("%")
                      ? flashDeals[0].discountValue
                      : `${currencySymbol}${flashDeals[0].discountValue}`}
                  </strong>
                  {flashDeals[0].couponCode ? ` · Code: ${flashDeals[0].couponCode}` : ""}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {flashDealItems.map((prod) => (
                <FreshMarketProductCard
                  key={prod._id}
                  product={prod}
                  categoryName={categoryMap[prod.categoryId]}
                  rating={reviewStatsByProduct[prod._id]}
                />
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 4. WEEKLY ESSENTIALS WITH FILTER TABS ───────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-7">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
              Restock Your Kitchen
            </span>
            <h2 className="fm-display text-3xl sm:text-4xl font-bold text-slate-900 mt-0.5">
              Popular Market Essentials
            </h2>
          </div>

          <div className="inline-flex flex-wrap gap-1.5 bg-white p-1.5 rounded-2xl border border-slate-200 shadow-sm">
            <button
              type="button"
              onClick={() => setActiveTab("all")}
              className={`px-4 py-2 rounded-xl text-xs font-extrabold transition cursor-pointer ${
                activeTab === "all"
                  ? "fm-accent-bg bg-emerald-600 text-white shadow-sm"
                  : "text-slate-600 hover:text-slate-900"
              }`}
            >
              Popular Picks
            </button>

            {topTabCategories.map((cat) => (
              <button
                key={cat._id}
                type="button"
                onClick={() => setActiveTab(cat._id)}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === cat._id
                    ? "fm-accent-bg bg-emerald-600 text-white font-extrabold shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                {cat.name}
              </button>
            ))}

            {hasPricedUnder5 && (
              <button
                type="button"
                onClick={() => setActiveTab("under5")}
                className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
                  activeTab === "under5"
                    ? "fm-accent-bg bg-emerald-600 text-white font-extrabold shadow-sm"
                    : "text-slate-600 hover:text-slate-900"
                }`}
              >
                Under {currencySymbol}5
              </button>
            )}
          </div>
        </div>

        {tabProducts.length === 0 ? (
          <div className="bg-white rounded-3xl border border-slate-200 py-14 text-center text-sm text-slate-500">
            Products are loading or not yet added to this aisle.
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-5">
            {tabProducts.map((prod) => (
              <FreshMarketProductCard
                key={prod._id}
                product={prod}
                categoryName={categoryMap[prod.categoryId]}
                rating={reviewStatsByProduct[prod._id]}
              />
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Link
            href={`/${slug}/products`}
            className="inline-flex items-center gap-2.5 px-8 py-4 rounded-2xl bg-slate-900 text-white text-sm font-extrabold hover:bg-emerald-600 transition shadow-lg shadow-slate-900/10"
          >
            <span>Explore All {products.length} Market Items</span>
            <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </section>

      {/* ── 5. CUSTOMER REVIEWS STRIP ───────────────────────────────────────── */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
              Loved by Neighbors
            </span>
            <h2 className="fm-display text-3xl font-bold text-slate-900 mt-1">
              What Customers Say
            </h2>
          </div>
          <button
            type="button"
            onClick={() => setReviewModalOpen(true)}
            className="fm-accent-bg px-5 py-2.5 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-extrabold transition shadow-sm cursor-pointer w-fit"
          >
            Write a Review
          </button>
        </div>

        {reviews.length === 0 ? (
          <div className="bg-white rounded-3xl border border-dashed border-slate-300 py-12 text-center text-sm text-slate-500">
            No reviews yet — be the first to share your experience with {storeName}!
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
            {reviews.slice(0, 3).map((r) => (
              <blockquote
                key={r._id}
                className="bg-white rounded-3xl border border-slate-200/80 p-6 shadow-sm flex flex-col justify-between"
              >
                <div>
                  <div className="flex items-center gap-1 text-amber-400 mb-3">
                    {[1, 2, 3, 4, 5].map((n) => (
                      <Star
                        key={n}
                        className={`w-3.5 h-3.5 ${
                          n <= r.rating ? "fill-amber-400 text-amber-400" : "text-slate-200"
                        }`}
                      />
                    ))}
                  </div>
                  <p className="text-sm text-slate-600 leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                </div>

                <div className="mt-5 pt-4 border-t border-slate-100 space-y-2.5">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-extrabold text-slate-900">{r.customerName}</span>
                    <span className="text-emerald-700 font-bold flex items-center gap-1">
                      <CheckCircle2 className="w-3.5 h-3.5" /> Verified
                    </span>
                  </div>
                  {r.replyText && (
                    <div className="bg-emerald-50/70 rounded-2xl p-3 flex gap-2 items-start text-xs text-emerald-950">
                      <CornerDownRight className="w-3.5 h-3.5 mt-0.5 text-emerald-600 shrink-0" />
                      <div>
                        <span className="text-[10px] font-extrabold uppercase tracking-wider text-emerald-700 block">
                          Store Reply
                        </span>
                        <p className="mt-0.5">{r.replyText}</p>
                      </div>
                    </div>
                  )}
                </div>
              </blockquote>
            ))}
          </div>
        )}
      </section>

      {/* ── 5.5 STORE LOCATION MAP VIEW ─────────────────────────────────────── */}
      <StoreLocationMap
        storeName={storeName}
        address={paymentSettings?.address}
        phone={effectivePhone}
        email={paymentSettings?.email}
        variant="fresh-market"
      />

      {/* ── 6. WHY SHOP WITH US ─────────────────────────────────────────────── */}
      <section className="bg-white border-y border-slate-200/90 py-12 mt-4">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-8">
          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
              <Truck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Fast Local Fulfillment</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Quick packing for doorstep delivery or convenient collection in store.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-amber-100 text-amber-700 flex items-center justify-center shrink-0">
              <Sprout className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Authentic &amp; Fresh Stock</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Carefully sourced everyday groceries, spices, drinks, and trusted brands.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-sky-100 text-sky-700 flex items-center justify-center shrink-0">
              <ShieldCheck className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Quality Guarantee</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Every order is hand-checked before dispatch to ensure top freshness.
              </p>
            </div>
          </div>

          <div className="flex items-start gap-4">
            <span className="w-12 h-12 rounded-2xl bg-lime-100 text-lime-700 flex items-center justify-center shrink-0">
              <MessageCircle className="w-5 h-5" />
            </span>
            <div>
              <h3 className="text-sm font-extrabold text-slate-900">Direct Store Support</h3>
              <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                Reach our team directly for bulk requests, pricing, or special items.
              </p>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
