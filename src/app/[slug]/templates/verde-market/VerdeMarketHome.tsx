"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { MapPin, Navigation, Phone, Mail, Star, MessageCircle } from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import VerdeMarketProductCard, { verdeImgUrl } from "./VerdeMarketProductCard";
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from "@/lib/maps";
import { buildWhatsAppInquiryUrl } from "../fresh-market/aisleIcons";

const AISLE_THEMES = [
  { bg: "bg-[#C6E853]", text: "text-[#143627]", sub: "text-[#143627]/80", code: "text-[#143627]" },
  { bg: "bg-[#F2B705]", text: "text-[#143627]", sub: "text-[#143627]/80", code: "text-[#143627]" },
  { bg: "bg-[#FAF7F0]", text: "text-[#143627]", sub: "text-[#56635B]", code: "text-[#143627]" },
  { bg: "bg-[#143627]", text: "text-[#FAF7F0]", sub: "text-[#FAF7F0]/75", code: "text-[#C6E853]" },
  { bg: "bg-[#E84A27]", text: "text-[#FAF7F0]", sub: "text-[#FAF7F0]/85", code: "text-[#FAF7F0]" },
];

export default function VerdeMarketHome() {
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    reviews,
    addToCart,
    setSelectedProductForDetails,
    setReviewModalOpen,
    currencySymbol,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [activeScheduleIdx, setActiveScheduleIdx] = useState(0);

  const storeName =
    (paymentSettings?.businessName && paymentSettings.businessName !== "My 247Shop"
      ? paymentSettings.businessName
      : "") ||
    config?.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Verde Market";

  const effectivePhone = chatPhone || paymentSettings?.phone || "";
  const cleanAddress = (paymentSettings?.address || "").trim();
  const directionsUrl = cleanAddress ? getGoogleMapsDirectionsUrl(cleanAddress) : "";
  const embedUrl = cleanAddress ? getGoogleMapsEmbedUrl(cleanAddress) : "";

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

  const featuredPicks = useMemo(() => {
    const featured = products.filter((p) => p.featured);
    return (featured.length >= 4 ? featured : products).slice(0, 8);
  }, [products]);

  const conveyorItems = useMemo(() => {
    return products.slice(0, 10);
  }, [products]);

  const heroFeatured = featuredPicks[0] || products[0] || null;
  const heroImage =
    config?.coverImg ||
    "/templates/verde-market/hero-grocery.jpg";

  const topCategories = useMemo(() => {
    return [...categories]
      .sort((a, b) => (categoryCounts[b._id] || 0) - (categoryCounts[a._id] || 0))
      .slice(0, 10);
  }, [categories, categoryCounts]);

  const scheduleTabs = useMemo(() => {
    const top3 = topCategories.slice(0, 3);
    const fallbacks = [
      {
        time: "08:00 AM",
        label: "Fresh Daily Restock",
        badge: "08:00 AM // FRESH STOCK",
        origin: storeName.toUpperCase(),
        title: "Stocked Fresh Every Morning",
        desc: "Our shelves are replenished daily with authentic groceries, spices, fresh produce, and trusted pantry favorites.",
        stat1Label: "AISLES",
        stat1: `${categories.length || 10}+ READY`,
        stat2Label: "CATALOG",
        stat2: `${products.length || 100}+ ITEMS`,
        img: "/templates/verde-market/prod-produce.jpg",
      },
      {
        time: "12:00 PM",
        label: "Pantry & Kitchen Staples",
        badge: "12:00 PM // ESSENTIALS",
        origin: "TRUSTED BRANDS",
        title: "Everyday Household Essentials",
        desc: "From grains, flours, cooking oils, and tinned classics to seasonings and sauces — everything in one neighborhood market.",
        stat1Label: "SELECTION",
        stat1: "AUTHENTIC",
        stat2Label: "QUALITY",
        stat2: "100% CHECKED",
        img: "/templates/verde-market/prod-bakery.jpg",
      },
      {
        time: "ALL DAY",
        label: "Walk-In & Direct Ordering",
        badge: "ALL DAY // EXPRESS",
        origin: cleanAddress || "LOCAL STOREFRONT",
        title: "Shop Online or Visit In-Store",
        desc: "Browse our full online catalog anytime, place your order or message us on WhatsApp, and enjoy fast fulfillment.",
        stat1Label: "SUPPORT",
        stat1: "DIRECT CHAT",
        stat2Label: "FULFILLMENT",
        stat2: "SAME DAY",
        img: "/templates/verde-market/prod-juice.jpg",
      },
    ];

    return fallbacks.map((fb, idx) => {
      const cat = top3[idx];
      const sampleProd = cat ? products.find((p) => p.categoryId === cat._id && p.img) : null;
      return {
        ...fb,
        label: cat ? cat.name : fb.label,
        img: sampleProd?.img ? verdeImgUrl(sampleProd.img) : fb.img,
      };
    });
  }, [topCategories, products, categories.length, storeName, cleanAddress]);

  const activeSchedule = scheduleTabs[activeScheduleIdx] || scheduleTabs[0];

  const marqueeRow1 =
    categories.length > 0
      ? categories.slice(0, 8).map((c) => c.name.toUpperCase())
      : [
          "FRESH DAILY PRODUCE",
          "AUTHENTIC GROCERIES",
          "SPICES & SEASONINGS",
          "PANTRY STAPLES",
          "DRINKS & BEVERAGES",
        ];

  return (
    <div>
      {/* ── 1. NEO-BRUTALIST EDITORIAL HERO ─────────────────────────────────── */}
      {config?.showHero !== false && (
        <section className="relative vm-grid-bg border-b-2 border-[#143627] overflow-hidden">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-12 md:py-20 grid grid-cols-1 lg:grid-cols-12 gap-12 items-center">
            {/* Left Copy Column */}
            <div className="lg:col-span-7 relative z-10">
              <div
                className="inline-flex items-center gap-2.5 border border-[#143627] bg-[#C6E853] px-3.5 py-1.5 mb-7"
                style={{ boxShadow: "3px 3px 0px #143627" }}
              >
                <span className="w-2 h-2 bg-[#143627]" />
                <span className="vm-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.18em] text-[#143627]">
                  {products.length > 0
                    ? `${products.length}+ ITEMS IN STOCK · ${categories.length} AISLES`
                    : `${storeName.toUpperCase()} · OPEN FOR ORDERS`}
                </span>
              </div>

              <h1 className="vm-serif text-5xl sm:text-7xl xl:text-[5.8rem] leading-[0.95] tracking-tight text-[#143627]">
                <span className="block">Your neighborhood</span>
                <span className="block">
                  <em className="italic text-[#E84A27]">{storeName},</em>
                </span>
                <span className="block">stocked fresh daily.</span>
              </h1>

              <p className="mt-6 max-w-xl text-base md:text-lg text-[#56635B] leading-relaxed">
                {config?.heroSubtitle ||
                  "Authentic African groceries, fresh produce, grains, spices, drinks, and everyday kitchen essentials — all under one roof."}
              </p>

              {/* CTAs */}
              <div className="mt-8 flex flex-wrap items-center gap-4">
                <Link
                  href={`/${slug}/products`}
                  className="bg-[#143627] text-[#FAF7F0] hover:bg-[#E84A27] border-2 border-[#143627] hover:border-[#E84A27] px-7 sm:px-8 py-4 vm-mono text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                >
                  Walk All Aisles ↗
                </Link>
                <a
                  href="#fresh-picks"
                  className="bg-[#FAF7F0] text-[#143627] hover:bg-[#C6E853] border-2 border-[#143627] px-7 sm:px-8 py-4 vm-mono text-xs uppercase tracking-[0.18em] font-semibold transition-colors"
                >
                  Today&apos;s Fresh Picks
                </a>
                {cleanAddress && (
                  <a
                    href={directionsUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-[#EFECE2] text-[#143627] hover:bg-[#F2B705] border-2 border-[#143627] px-5 py-4 vm-mono text-xs uppercase tracking-[0.14em] font-bold transition-colors"
                  >
                    <Navigation className="w-3.5 h-3.5" />
                    <span>Directions</span>
                  </a>
                )}
              </div>

              {/* Live Store Metrics */}
              <div className="mt-10 pt-7 border-t border-[#143627] grid grid-cols-3 gap-6 max-w-lg">
                <div>
                  <p className="vm-serif text-3xl sm:text-4xl text-[#143627]">
                    {products.length || "500"}
                    <span className="text-[#E84A27] text-2xl">+</span>
                  </p>
                  <p className="vm-mono text-[10px] uppercase tracking-[0.14em] text-[#56635B] mt-1">
                    Market Staples
                  </p>
                </div>
                <div className="border-l border-[#D4CFC2] pl-5">
                  <p className="vm-serif text-3xl sm:text-4xl text-[#143627]">
                    {categories.length || "10"}
                  </p>
                  <p className="vm-mono text-[10px] uppercase tracking-[0.14em] text-[#56635B] mt-1">
                    Curated Aisles
                  </p>
                </div>
                <div className="border-l border-[#D4CFC2] pl-5">
                  <p className="vm-serif text-3xl sm:text-4xl text-[#E84A27]">100%</p>
                  <p className="vm-mono text-[10px] uppercase tracking-[0.14em] text-[#56635B] mt-1">
                    Authentic Goods
                  </p>
                </div>
              </div>
            </div>

            {/* Right Visual Column with Stickers & Rotating Seal */}
            <div className="lg:col-span-5 relative">
              <div
                className="vm-sticker hidden sm:flex absolute -top-5 -left-5 z-20 bg-[#C6E853] border-2 border-[#143627] px-4 py-2 vm-mono text-[11px] font-bold uppercase tracking-widest text-[#143627]"
                style={{ ["--vm-rot" as any]: "-7deg" }}
              >
                ✦ FRESH DAILY
              </div>

              <div
                className="vm-sticker hidden sm:flex absolute top-14 -right-4 z-20 bg-[#F2B705] border-2 border-[#143627] px-3.5 py-2 vm-mono text-[10px] font-bold uppercase tracking-widest text-[#143627]"
                style={{ ["--vm-rot" as any]: "6deg" }}
              >
                OPEN TODAY
              </div>

              {/* Rotating Freshness Seal */}
              <div className="hidden sm:flex absolute -bottom-7 -left-7 z-20 w-24 h-24 bg-[#FAF7F0] border-2 border-[#143627] rounded-full items-center justify-center">
                <svg className="w-20 h-20 vm-spin-slow" viewBox="0 0 100 100">
                  <defs>
                    <path
                      id="verdeMarketSeal"
                      d="M 50, 50 m -36, 0 a 36,36 0 1,1 72,0 a 36,36 0 1,1 -72,0"
                    />
                  </defs>
                  <text
                    fill="#143627"
                    fontFamily="JetBrains Mono, monospace"
                    fontSize="8"
                    fontWeight="700"
                    letterSpacing="2.2"
                  >
                    <textPath href="#verdeMarketSeal">
                      {`${storeName.toUpperCase().slice(0, 14)} • FRESH DAILY • `}
                    </textPath>
                  </text>
                </svg>
                <span className="absolute w-3 h-3 bg-[#E84A27] rounded-full" />
              </div>

              {/* Hero Photo Frame */}
              <div className="relative border-2 border-[#143627] bg-[#EFECE2] vm-hard-shadow">
                <div
                  onClick={() => heroFeatured && setSelectedProductForDetails(heroFeatured)}
                  className="aspect-[3/4] w-full overflow-hidden cursor-pointer"
                >
                  <img
                    src={heroImage}
                    alt={storeName}
                    className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  />
                </div>

                {/* Bottom Overlay Featured Card */}
                {heroFeatured && (
                  <div className="absolute bottom-4 left-4 right-4 bg-[#FAF7F0] border-2 border-[#143627] p-4 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <p className="vm-mono text-[10px] tracking-[0.18em] text-[#E84A27] font-bold uppercase">
                        FEATURED PICK
                      </p>
                      <p className="vm-serif text-2xl text-[#143627] leading-tight mt-0.5 truncate">
                        {heroFeatured.name}
                      </p>
                    </div>
                    {!showPrices || !heroFeatured.price || heroFeatured.price === 0 ? (
                      <a
                        href={buildWhatsAppInquiryUrl(effectivePhone, heroFeatured.name, storeName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors px-3.5 py-2.5 vm-mono text-[11px] font-bold uppercase tracking-widest border border-[#143627]"
                      >
                        Chat ↗
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(heroFeatured, 1)}
                        className="shrink-0 bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors px-4 py-2.5 vm-mono text-xs font-bold uppercase tracking-widest border border-[#143627] cursor-pointer"
                      >
                        {currencySymbol}
                        {heroFeatured.price.toFixed(2)} +
                      </button>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </section>
      )}

      {/* ── 2. DUAL OPPOSING KINETIC SUPERMARKET MARQUEES ───────────────────── */}
      <section className="border-b-2 border-[#143627] overflow-hidden vm-marquee-wrap">
        <div className="bg-[#143627] text-[#FAF7F0] py-3.5 border-b border-[#254F3B]">
          <div className="vm-marquee-track items-center gap-10 vm-mono text-xs sm:text-sm uppercase tracking-[0.2em]">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-10 pr-10" aria-hidden={dup === 1}>
                {marqueeRow1.map((label, i) => (
                  <React.Fragment key={`${dup}-${i}`}>
                    <span>{label}</span>
                    <span className="text-[#C6E853]">✦</span>
                  </React.Fragment>
                ))}
              </span>
            ))}
          </div>
        </div>
        <div className="bg-[#C6E853] text-[#143627] py-2.5">
          <div className="vm-marquee-reverse items-center gap-10 vm-mono text-xs font-bold uppercase tracking-[0.2em]">
            {[0, 1].map((dup) => (
              <span key={dup} className="flex items-center gap-10 pr-10" aria-hidden={dup === 1}>
                <span>{storeName.toUpperCase()}</span>
                <span className="text-[#E84A27]">■</span>
                <span>AUTHENTIC AFRICAN &amp; CARIBBEAN GROCERIES</span>
                <span className="text-[#E84A27]">✦</span>
                <span>{cleanAddress ? cleanAddress.toUpperCase() : "LOCAL NEIGHBORHOOD MARKET"}</span>
                <span className="text-[#E84A27]">■</span>
                <span>FAST PICKUP &amp; LOCAL DELIVERY</span>
                <span className="text-[#E84A27]">✦</span>
              </span>
            ))}
          </div>
        </div>
      </section>

      {/* ── 3. SHOP BY SUPERMARKET AISLE (FLAT ARCHITECTURAL CARDS) ─────────── */}
      {topCategories.length > 0 && (
        <section id="aisles" className="max-w-[1440px] mx-auto px-5 md:px-10 pt-16 md:pt-22 pb-10">
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 mb-10">
            <div>
              <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-2">
                01 // WALK THE STORE
              </p>
              <h2 className="vm-serif text-5xl md:text-6xl leading-none text-[#143627]">
                Shop by Aisle
              </h2>
            </div>
            <Link
              href={`/${slug}/products`}
              className="vm-mono text-xs uppercase tracking-[0.18em] underline underline-offset-4 hover:text-[#E84A27] transition-colors"
            >
              View Full Supermarket Directory →
            </Link>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            {topCategories.slice(0, 10).map((cat, idx) => {
              const t = AISLE_THEMES[idx % AISLE_THEMES.length];
              const count = categoryCounts[cat._id] || 0;
              return (
                <Link
                  key={cat._id}
                  href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                  className={`group border-2 border-[#143627] ${t.bg} ${t.text} p-5 sm:p-6 flex flex-col justify-between min-h-[150px] vm-hard-shadow`}
                >
                  <div
                    className={`flex items-center justify-between vm-mono text-[10px] font-bold tracking-widest ${t.code}`}
                  >
                    <span>AISLE {String(idx + 1).padStart(2, "0")}</span>
                    <span className="group-hover:translate-x-1 transition-transform">↗</span>
                  </div>
                  <div className="mt-4">
                    <h3 className="vm-serif text-2xl sm:text-3xl leading-tight line-clamp-2">
                      {cat.name}
                    </h3>
                    <p className={`vm-mono text-[10px] mt-1 ${t.sub}`}>
                      {count} {count === 1 ? "item" : "items"}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 4. TODAY'S MARKET PICKS ─────────────────────────────────────────── */}
      <section id="fresh-picks" className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-8 border-b-2 border-[#143627]">
          <div>
            <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-2">
              02 // FRESH OFF THE SHELF
            </p>
            <h2 className="vm-serif text-5xl md:text-6xl leading-none text-[#143627]">
              Today&apos;s Market Picks
            </h2>
          </div>
          <Link
            href={`/${slug}/products`}
            className="border-2 border-[#143627] bg-[#FAF7F0] hover:bg-[#143627] hover:text-[#C6E853] px-6 py-3.5 vm-mono text-xs uppercase tracking-[0.16em] font-semibold transition-colors w-fit"
          >
            Shop All {products.length} Staples ↗
          </Link>
        </div>

        <div className="mt-10 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {featuredPicks.map((prod, idx) => (
            <VerdeMarketProductCard
              key={prod._id}
              product={prod}
              categoryName={categoryMap[prod.categoryId]}
              aisleIndex={idx}
            />
          ))}
        </div>
      </section>

      {/* ── 5. INTERACTIVE DAILY SCHEDULE / STORE HIGHLIGHTS ────────────────── */}
      <section className="bg-[#EFECE2] border-y-2 border-[#143627]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-24">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 items-start">
            <div className="lg:col-span-5">
              <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-3">
                03 // FRESHNESS &amp; QUALITY
              </p>
              <h2 className="vm-serif text-5xl md:text-6xl leading-[0.98] text-[#143627]">
                From market shelf straight to your table.
              </h2>
              <p className="text-sm md:text-base text-[#56635B] mt-5 leading-relaxed">
                Explore what makes {storeName} a trusted local stop for authentic ingredients and everyday groceries.
              </p>

              <div className="mt-8 border-t-2 border-[#143627]">
                {scheduleTabs.map((tab, idx) => {
                  const active = idx === activeScheduleIdx;
                  return (
                    <button
                      key={idx}
                      type="button"
                      onClick={() => setActiveScheduleIdx(idx)}
                      className={`w-full text-left py-5 border-b border-[#143627] flex items-center justify-between px-4 transition-colors cursor-pointer ${
                        active
                          ? "bg-[#143627] text-[#FAF7F0]"
                          : "hover:bg-[#FAF7F0] text-[#143627]"
                      }`}
                    >
                      <div className="flex items-center gap-4 min-w-0">
                        <span
                          className={`vm-mono text-xs font-bold shrink-0 ${
                            active ? "text-[#C6E853]" : "text-[#56635B]"
                          }`}
                        >
                          {tab.time}
                        </span>
                        <span className="vm-serif text-2xl sm:text-3xl truncate">{tab.label}</span>
                      </div>
                      <span className="vm-mono text-xs shrink-0">→</span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="lg:col-span-7 bg-[#FAF7F0] border-2 border-[#143627] p-6 md:p-10 vm-hard-shadow">
              <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center">
                <div className="md:col-span-6">
                  <div className="aspect-square bg-[#EFECE2] border-2 border-[#143627] overflow-hidden relative">
                    <span className="absolute top-3 left-3 z-10 bg-[#C6E853] text-[#143627] border border-[#143627] vm-mono text-[10px] font-bold px-2.5 py-1 tracking-widest uppercase">
                      {activeSchedule.badge}
                    </span>
                    <img
                      src={activeSchedule.img}
                      alt={activeSchedule.title}
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
                <div className="md:col-span-6 flex flex-col justify-between">
                  <div>
                    <p className="vm-mono text-[11px] font-bold uppercase tracking-[0.18em] text-[#E84A27]">
                      {activeSchedule.origin}
                    </p>
                    <h3 className="vm-serif text-4xl mt-2 leading-tight text-[#143627]">
                      {activeSchedule.title}
                    </h3>
                    <p className="text-sm text-[#56635B] leading-relaxed mt-4">
                      {activeSchedule.desc}
                    </p>
                  </div>

                  <div className="mt-7 pt-5 border-t border-[#D4CFC2] grid grid-cols-2 gap-4 vm-mono">
                    <div className="bg-[#EFECE2] p-3.5 border border-[#143627]">
                      <span className="block text-[9px] uppercase tracking-widest text-[#56635B]">
                        {activeSchedule.stat1Label}
                      </span>
                      <span className="block text-base sm:text-lg font-bold text-[#143627] mt-1">
                        {activeSchedule.stat1}
                      </span>
                    </div>
                    <div className="bg-[#C6E853] p-3.5 border border-[#143627]">
                      <span className="block text-[9px] uppercase tracking-widest text-[#143627]/80">
                        {activeSchedule.stat2Label}
                      </span>
                      <span className="block text-base sm:text-lg font-bold text-[#143627] mt-1">
                        {activeSchedule.stat2}
                      </span>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* 4-Column Stat Strip */}
          <div className="mt-16 grid grid-cols-2 md:grid-cols-4 border-t-2 border-l-2 border-[#143627]">
            <div className="p-6 md:p-8 border-r-2 border-b-2 border-[#143627] bg-[#FAF7F0]">
              <p className="vm-serif text-4xl sm:text-6xl text-[#143627]">{products.length}+</p>
              <p className="vm-mono text-[10px] uppercase tracking-[0.18em] text-[#56635B] mt-2">
                Products Available
              </p>
            </div>
            <div className="p-6 md:p-8 border-r-2 border-b-2 border-[#143627] bg-[#FAF7F0]">
              <p className="vm-serif text-4xl sm:text-6xl text-[#E84A27]">{categories.length}</p>
              <p className="vm-mono text-[10px] uppercase tracking-[0.18em] text-[#56635B] mt-2">
                Supermarket Aisles
              </p>
            </div>
            <div className="p-6 md:p-8 border-r-2 border-b-2 border-[#143627] bg-[#FAF7F0]">
              <p className="vm-serif text-4xl sm:text-6xl text-[#143627]">DAILY</p>
              <p className="vm-mono text-[10px] uppercase tracking-[0.18em] text-[#56635B] mt-2">
                Fresh Restocking
              </p>
            </div>
            <div className="p-6 md:p-8 border-r-2 border-b-2 border-[#143627] bg-[#C6E853]">
              <p className="vm-serif text-4xl sm:text-6xl text-[#143627]">100%</p>
              <p className="vm-mono text-[10px] uppercase tracking-[0.18em] text-[#143627] font-bold mt-2">
                Freshness Guarantee
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* ── 6. HORIZONTAL SWIPE AISLES CONVEYOR ─────────────────────────────── */}
      {conveyorItems.length > 0 && (
        <section className="py-16 md:py-22 border-b-2 border-[#143627] overflow-hidden">
          <div className="max-w-[1440px] mx-auto px-5 md:px-10 mb-8 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div>
              <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-2">
                04 // AISLE CONVEYOR
              </p>
              <h2 className="vm-serif text-5xl md:text-6xl leading-none text-[#143627]">
                Swipe the Aisles
              </h2>
            </div>
            <div className="vm-mono text-xs uppercase tracking-[0.18em] text-[#56635B] flex items-center gap-3">
              <span className="w-8 h-[2px] bg-[#143627] inline-block" />
              <span>SCROLL HORIZONTALLY ↔</span>
            </div>
          </div>

          <div className="flex gap-6 overflow-x-auto px-5 md:px-10 pb-4 scrollbar-none">
            {conveyorItems.map((p, idx) => {
              const isChat = !showPrices || !p.price || p.price === 0;
              return (
                <article
                  key={p._id}
                  className="shrink-0 w-[78vw] sm:w-[340px] border-2 border-[#143627] bg-[#FAF7F0] group"
                >
                  <div
                    onClick={() => setSelectedProductForDetails(p)}
                    className="aspect-[4/3] overflow-hidden border-b-2 border-[#143627] relative bg-[#EFECE2] cursor-pointer"
                  >
                    <span className="absolute top-3 left-3 z-10 bg-[#FAF7F0] border border-[#143627] px-2.5 py-1 vm-mono text-[10px] font-bold tracking-widest uppercase">
                      {categoryMap[p.categoryId] || `AISLE ${String(idx + 1).padStart(2, "0")}`}
                    </span>
                    <img
                      src={verdeImgUrl(p.img)}
                      alt={p.name}
                      loading="lazy"
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
                    />
                  </div>
                  <div className="p-5 flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <h3
                        onClick={() => setSelectedProductForDetails(p)}
                        className="vm-serif text-2xl text-[#143627] truncate cursor-pointer hover:text-[#E84A27]"
                      >
                        {p.name}
                      </h3>
                      <p className="vm-mono text-xs text-[#56635B] mt-0.5">
                        {isChat ? "Chat for Price" : `${currencySymbol}${p.price.toFixed(2)}`}
                      </p>
                    </div>
                    {isChat ? (
                      <a
                        href={buildWhatsAppInquiryUrl(effectivePhone, p.name, storeName)}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="shrink-0 px-3.5 py-2 border-2 border-[#143627] bg-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] vm-mono text-xs font-bold uppercase transition-colors"
                      >
                        Chat ↗
                      </a>
                    ) : (
                      <button
                        type="button"
                        onClick={() => addToCart(p, 1)}
                        className="shrink-0 px-3.5 py-2 border-2 border-[#143627] bg-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] vm-mono text-xs font-bold uppercase transition-colors cursor-pointer"
                      >
                        Add +
                      </button>
                    )}
                  </div>
                </article>
              );
            })}
          </div>
        </section>
      )}

      {/* ── 7. VISIT OUR STORE — VERDE MAP & DIRECTIONS ─────────────────────── */}
      {cleanAddress && embedUrl && (
        <section id="store-location" className="max-w-[1440px] mx-auto px-5 md:px-10 py-16 md:py-22">
          <div className="mb-8">
            <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-2">
              05 // VISIT IN PERSON
            </p>
            <h2 className="vm-serif text-5xl md:text-6xl leading-none text-[#143627]">
              Find {storeName}
            </h2>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 border-2 border-[#143627] bg-[#FAF7F0] vm-hard-shadow overflow-hidden">
            <div className="lg:col-span-5 p-6 sm:p-9 bg-[#EFECE2] border-b-2 lg:border-b-0 lg:border-r-2 border-[#143627] flex flex-col justify-between gap-6">
              <div className="space-y-5">
                <span className="inline-flex items-center gap-2 bg-[#C6E853] border border-[#143627] px-3 py-1 vm-mono text-[10px] font-bold uppercase tracking-widest">
                  <MapPin className="w-3.5 h-3.5" /> STORE LOCATION
                </span>

                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block p-4 bg-[#FAF7F0] border-2 border-[#143627] hover:bg-[#C6E853] transition-colors"
                >
                  <span className="vm-mono text-[10px] uppercase tracking-widest text-[#56635B] block">
                    SHOP ADDRESS
                  </span>
                  <span className="vm-serif text-2xl sm:text-3xl text-[#143627] block mt-1 leading-snug">
                    {cleanAddress}
                  </span>
                  <span className="vm-mono text-[10px] font-bold uppercase tracking-wider text-[#E84A27] inline-block mt-2">
                    OPEN IN GOOGLE MAPS ↗
                  </span>
                </a>

                <div className="space-y-2.5 vm-mono text-xs">
                  {effectivePhone && (
                    <a
                      href={`tel:${effectivePhone}`}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAF7F0] border border-[#143627] hover:bg-[#C6E853] transition-colors"
                    >
                      <Phone className="w-3.5 h-3.5 text-[#E84A27]" />
                      <span>{effectivePhone}</span>
                    </a>
                  )}
                  {paymentSettings?.email && (
                    <a
                      href={`mailto:${paymentSettings.email}`}
                      className="flex items-center gap-2.5 px-3.5 py-2.5 bg-[#FAF7F0] border border-[#143627] hover:bg-[#C6E853] transition-colors truncate"
                    >
                      <Mail className="w-3.5 h-3.5 text-[#E84A27] shrink-0" />
                      <span className="truncate">{paymentSettings.email}</span>
                    </a>
                  )}
                </div>
              </div>

              <div className="flex flex-col sm:flex-row gap-3">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex-1 bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border-2 border-[#143627] py-3.5 px-5 vm-mono text-xs font-bold uppercase tracking-[0.16em] transition-colors inline-flex items-center justify-center gap-2"
                >
                  <Navigation className="w-4 h-4" />
                  <span>Get Directions ↗</span>
                </a>
                {effectivePhone && (
                  <a
                    href={buildWhatsAppInquiryUrl(effectivePhone, "visiting your store", storeName)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="bg-[#FAF7F0] text-[#143627] hover:bg-[#C6E853] border-2 border-[#143627] py-3.5 px-4 vm-mono text-xs font-bold uppercase tracking-wider transition-colors inline-flex items-center justify-center gap-1.5"
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>WhatsApp</span>
                  </a>
                )}
              </div>
            </div>

            <div className="lg:col-span-7 min-h-[320px] sm:min-h-[400px] bg-[#FAF7F0]">
              <iframe
                title={`${storeName} Location Map`}
                src={embedUrl}
                className="w-full h-full min-h-[320px] sm:min-h-[400px] border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          </div>
        </section>
      )}

      {/* ── 8. CUSTOMER REVIEWS ─────────────────────────────────────────────── */}
      <section className="border-t-2 border-[#143627] bg-[#EFECE2]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-20">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-10">
            <div>
              <p className="vm-mono text-xs uppercase tracking-[0.2em] text-[#E84A27] font-semibold mb-2">
                06 // NEIGHBORHOOD FEEDBACK
              </p>
              <h2 className="vm-serif text-4xl sm:text-5xl text-[#143627]">Customer Reviews</h2>
            </div>
            <button
              type="button"
              onClick={() => setReviewModalOpen(true)}
              className="border-2 border-[#143627] bg-[#C6E853] hover:bg-[#143627] hover:text-[#C6E853] px-5 py-3 vm-mono text-xs font-bold uppercase tracking-widest transition-colors cursor-pointer w-fit"
            >
              Write a Review +
            </button>
          </div>

          {reviews.length === 0 ? (
            <div className="border-2 border-dashed border-[#143627] bg-[#FAF7F0] py-12 px-6 text-center">
              <p className="vm-serif text-3xl text-[#143627]">No reviews yet.</p>
              <p className="vm-mono text-xs text-[#56635B] mt-2">
                Be the first neighbor to review {storeName}!
              </p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {reviews.slice(0, 3).map((r) => (
                <blockquote
                  key={r._id}
                  className="bg-[#FAF7F0] border-2 border-[#143627] p-6 flex flex-col justify-between vm-hard-shadow"
                >
                  <div>
                    <div className="flex gap-1 mb-3">
                      {[1, 2, 3, 4, 5].map((n) => (
                        <Star
                          key={n}
                          className={`w-4 h-4 ${
                            n <= r.rating ? "fill-[#E84A27] text-[#E84A27]" : "text-[#D4CFC2]"
                          }`}
                        />
                      ))}
                    </div>
                    <p className="text-sm text-[#143627] leading-relaxed">&ldquo;{r.comment}&rdquo;</p>
                  </div>
                  <div className="mt-5 pt-4 border-t border-[#D4CFC2] flex items-center justify-between vm-mono text-[10px] uppercase tracking-wider">
                    <span className="font-bold text-[#143627]">{r.customerName}</span>
                    <span className="text-[#E84A27] font-bold">VERIFIED</span>
                  </div>
                </blockquote>
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
