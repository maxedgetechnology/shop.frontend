"use client";

import React, { useState } from "react";
import Link from "next/link";
import { useParams } from "next/navigation";
import {
  MapPin, Phone, Star, ChevronRight, Play, Check, ChevronLeft,
  MessageSquare, ShoppingBag, Mail, CornerDownRight, Plus, Package
} from "lucide-react";
import { useStorefront } from "./StorefrontContext";
import CleanUsersChatPage from "../chat/page";
import FreshMarketHome from "./templates/fresh-market/FreshMarketHome";
import VerdeMarketHome from "./templates/verde-market/VerdeMarketHome";
import StoreLocationMap from "@/components/StoreLocationMap";

const imgUrl = (img: string) => {
  if (!img) return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80";
  return img.startsWith("http") || img.startsWith("data:")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontHomePage() {
  const params = useParams();
  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  const slugLower = rawSlug.toLowerCase();
  const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

  if (slugLower && RESERVED_SLUGS.includes(slugLower)) {
    if (slugLower === "chat") {
      return <CleanUsersChatPage />;
    }
    if (typeof window !== "undefined") {
      window.location.href = `/${slugLower}`;
    }
    return null;
  }

  const {
    slug,
    config,
    paymentSettings,
    products,
    reviews,
    addToCart,
    selectedTheme,
    setReviewModalOpen,
    currencySymbol,
    setSelectedProductForDetails,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [showVideo, setShowVideo] = useState(false);

  // Local contact form states
  const [contactNameInput, setContactNameInput] = useState("");
  const [contactEmailInput, setContactEmailInput] = useState("");
  const [contactMessageInput, setContactMessageInput] = useState("");
  const [contactSuccess, setContactSuccess] = useState(false);

  const storeName = paymentSettings?.businessName || config?.metaTitle?.split("|")[0]?.trim() || config?.slug || "My Store";

  // Dynamic reviews rating calc
  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";
  const reviewsCount = reviews.length > 0 ? `${reviews.length}` : "2.4k";

  // Filter featured items or take first 3 as highlights
  const featuredCreations = products.filter((p) => p.featured === true);
  const displayHighlightProducts = featuredCreations.length > 0
    ? featuredCreations.slice(0, 3)
    : products.slice(0, 3);

  if (config?.template === "fresh-market") {
    return <FreshMarketHome />;
  }
  if (config?.template === "verde-market") {
    return <VerdeMarketHome />;
  }

  return (
    <div className="space-y-1">
      {/* --- HERO SECTION --- */}
      {config?.showHero !== false && (() => {
        const heroDesign = config?.heroDesign || "centered";
        const isFashion = config?.themeType === "fashion";
        
        if (heroDesign === "split") {
          return (
            <section className="relative pt-8 sm:pt-12 pb-12 sm:pb-20 px-4 sm:px-6 md:px-16 overflow-hidden max-w-6xl mx-auto">
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
                {/* Content Left (7 cols) */}
                <div className="lg:col-span-7 flex flex-col items-start text-left space-y-4 sm:space-y-6 relative z-10">
                  <div
                    style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                    className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border shadow-sm max-w-full"
                  >
                    <span style={{ color: selectedTheme.textForest }} className="text-[11px] sm:text-xs font-semibold truncate">
                      ⭐ Loved by {reviewsCount} customer{reviews.length !== 1 ? "s" : ""} with {avgRating} rating
                    </span>
                  </div>

                  <h1
                    style={{ color: selectedTheme.textForest }}
                    className={`font-serif text-3xl sm:text-4xl md:text-6xl font-bold tracking-tight leading-[1.1] break-words ${
                      isFashion ? "uppercase tracking-wide font-sans text-3xl sm:text-4xl md:text-5xl" : ""
                    }`}
                  >
                    {config?.heroTitle || "Discover Products You'll Love — Quality Meets Style!"}
                  </h1>

                  <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm md:text-base leading-relaxed">
                    {config?.heroSubtitle || "Browse our curated collection of premium products — handpicked for quality, delivered to your door."}
                  </p>

                  <Link
                    href={`/${slug}/products`}
                    style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                    className={`px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm font-bold hover:opacity-90 hover:scale-105 transition-all shadow-lg flex items-center gap-2 cursor-pointer ${
                      isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                    }`}
                  >
                    {isFashion ? "Explore Catalog" : "Explore Catalog 🛍️"}
                  </Link>
                </div>

                {/* Cover Image Right (5 cols) */}
                <div className="lg:col-span-5 relative z-10 w-full flex justify-center animate-fade-in">
                  <div 
                    style={{ borderColor: selectedTheme.border }}
                    className="relative w-full max-w-[320px] sm:max-w-[360px] aspect-[4/5] overflow-hidden border shadow-lg rounded-2xl sm:rounded-3xl"
                  >
                    <img
                      src={config?.coverImg || "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80"}
                      alt="Store Cover Banner"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              </div>
            </section>
          );
        }

        if (heroDesign === "minimal") {
          return (
            <section className="relative py-12 sm:py-20 px-4 sm:px-6 md:px-16 max-w-4xl mx-auto border-b border-gray-150">
              <div className="flex flex-col items-start text-left space-y-4 sm:space-y-6">
                <span 
                  style={{ color: selectedTheme.accent }}
                  className="text-xs font-bold tracking-widest uppercase"
                >
                  WELCOME TO {storeName.toUpperCase()}
                </span>
                
                <h1
                  style={{ color: selectedTheme.textForest }}
                  className={`font-serif text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight leading-[1.05] break-words ${
                    isFashion ? "uppercase tracking-wide font-sans text-3xl sm:text-5xl md:text-7xl" : ""
                  }`}
                >
                  {config?.heroTitle || "Discover Products You'll Love."}
                </h1>

                <div className="w-16 h-0.5 bg-current opacity-30 my-2" />

                <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm md:text-base max-w-xl leading-relaxed">
                  {config?.heroSubtitle || "Browse our curated collection of premium products — handpicked for quality, delivered to your door."}
                </p>

                <Link
                  href={`/${slug}/products`}
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className={`px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm font-bold hover:opacity-90 hover:scale-105 transition-all shadow-sm flex items-center gap-2 cursor-pointer ${
                    isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                  }`}
                >
                  {isFashion ? "Explore Catalog" : "Explore Catalog 🛍️"}
                </Link>
              </div>
            </section>
          );
        }

        // DEFAULT: 'centered'
        return (
          <section className={`relative min-h-[60vh] sm:min-h-[70vh] md:min-h-[80vh] pt-8 sm:pt-12 pb-12 sm:pb-20 px-4 sm:px-6 md:px-16 flex flex-col ${
            isFashion ? "items-start justify-center text-left" : "items-center justify-center text-center"
          } overflow-hidden`}>
            {config?.heroBgType !== "color" && config?.coverImg && (
              <>
                <img
                  src={config.coverImg}
                  alt="Cover Background"
                  className="absolute inset-0 w-full h-full object-cover opacity-15 select-none pointer-events-none"
                />
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-black/5 pointer-events-none" />
              </>
            )}

            <div className="relative z-10 flex flex-col items-inherit max-w-full">
              <div
                style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                className="inline-flex items-center gap-2 px-3.5 py-1.5 sm:px-4 sm:py-2 rounded-full border mb-4 sm:mb-6 shadow-sm animate-fade-in max-w-full"
              >
                <span style={{ color: selectedTheme.textForest }} className="text-[11px] sm:text-xs font-semibold flex items-center gap-1.5 truncate">
                  ⭐ Loved by {reviewsCount} customer{reviews.length !== 1 ? "s" : ""} with {avgRating} rating
                </span>
              </div>

              <h1
                style={{ color: selectedTheme.textForest }}
                className={`font-serif text-3xl sm:text-5xl md:text-7xl font-bold tracking-tight max-w-4xl leading-[1.1] mb-4 sm:mb-8 break-words ${
                  isFashion ? "uppercase tracking-wide font-sans text-3xl sm:text-4xl md:text-6xl" : ""
                }`}
              >
                {config?.heroTitle || "Discover Products You'll Love — Quality Meets Style!"}
              </h1>

              <p style={{ color: selectedTheme.textMuted }} className={`text-xs sm:text-sm md:text-base max-w-xl mb-6 sm:mb-10 leading-relaxed ${
                isFashion ? "mx-0" : "mx-auto"
              }`}>
                {config?.heroSubtitle || "Browse our curated collection of premium products — handpicked for quality, delivered to your door."}
              </p>

              <Link
                href={`/${slug}/products`}
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className={`px-6 sm:px-8 py-3 sm:py-3.5 text-xs sm:text-sm font-bold hover:opacity-90 hover:scale-105 transition-all shadow-lg flex items-center gap-2 mb-8 sm:mb-12 cursor-pointer ${
                  isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                }`}
              >
                {isFashion ? "Explore Catalog" : "Explore Catalog 🛍️"}
              </Link>
            </div>
          </section>
        );
      })()}

      {/* --- SECTION 4: TEXT BANNER --- */}
      <section
        style={{ backgroundColor: selectedTheme.textForest, color: selectedTheme.bg, borderColor: selectedTheme.border }}
        className="py-10 sm:py-16 px-4 sm:px-6 md:px-16 text-center border-y"
      >
        <div className="max-w-4xl mx-auto space-y-4">
          <p className="font-serif text-lg sm:text-2xl md:text-4xl font-semibold leading-relaxed">
            From everyday essentials 🛒 to premium picks. Our catalog offers a wide variety of products 📦 tailored to suit all tastes, budgets 💎, and special occasions.
          </p>
        </div>
      </section>


      {/* --- FEATURED ITEMS PREVIEW --- */}
      <section className="px-4 sm:px-6 md:px-16 py-12 sm:py-20 max-w-6xl mx-auto">
        <div className="text-center mb-8 sm:mb-12">
          <span style={{ color: selectedTheme.accent }} className="text-xs sm:text-sm font-bold uppercase tracking-wider block mb-2">
            Staff Picks
          </span>
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-4xl md:text-5xl font-bold mb-3 sm:mb-4">
            Featured Products
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
            A hand-picked selection of our customers' absolute favorites, updated regularly.
          </p>
        </div>

        {displayHighlightProducts.length === 0 ? (
          <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="text-center py-16 rounded-2xl sm:rounded-3xl border">
            <p style={{ color: selectedTheme.textMuted }} className="font-serif text-base sm:text-lg font-medium">
              Featured selections loading shortly...
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8 mb-8 sm:mb-12">
            {displayHighlightProducts.map((prod) => {
              const isFashion = config?.themeType === "fashion";
              const isMinimal = config?.themeType === "minimal";
              return (
                <div
                  key={prod._id}
                  style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                  className={`overflow-hidden border transition-all duration-300 flex flex-col group ${
                    isMinimal ? "rounded-none shadow-none border-b" : "rounded-2xl sm:rounded-3xl shadow-sm hover:shadow-xl"
                  }`}
                >
                  <div 
                    onClick={() => setSelectedProductForDetails(prod)}
                    className={`${isFashion ? "h-60 sm:h-72" : "h-48 sm:h-56"} overflow-hidden relative cursor-pointer`}
                  >
                    <img
                      src={imgUrl(prod.img)}
                      alt={prod.name}
                      className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                    />
                    {prod.featured && (
                      <span
                        style={{ backgroundColor: selectedTheme.accent, color: "#FFF" }}
                        className={`absolute top-3 left-3 sm:top-4 sm:left-4 text-[9px] font-bold tracking-widest uppercase px-2.5 sm:px-3 py-1 shadow-sm ${
                          isMinimal ? "rounded-none" : "rounded-full"
                        }`}
                      >
                        {isFashion ? "Must Have" : "Top Pick"}
                      </span>
                    )}
                  </div>
                  <div className="p-4 sm:p-6 flex flex-col flex-1">
                    <h3 
                      onClick={() => setSelectedProductForDetails(prod)}
                      style={{ color: selectedTheme.textForest }} 
                      className={`font-serif text-lg sm:text-xl font-bold mb-2 group-hover:opacity-80 transition-opacity cursor-pointer ${
                        isFashion ? "uppercase tracking-wider font-sans text-base sm:text-lg" : ""
                      }`}
                    >
                      {prod.name}
                    </h3>
                    <p 
                      onClick={() => setSelectedProductForDetails(prod)}
                      style={{ color: selectedTheme.textMuted }} 
                      className="text-xs leading-relaxed mb-4 sm:mb-6 flex-1 cursor-pointer line-clamp-2 sm:line-clamp-3"
                    >
                      {prod.desc || (isFashion ? "Exquisite seasonal designer pick." : "Premium quality product, carefully curated for our store.")}
                    </p>
                    <div className="flex items-center justify-between mt-auto gap-2">
                      {!showPrices || !prod.price || prod.price === 0 ? (
                        <span style={{ color: selectedTheme.textForest }} className="text-xs sm:text-sm font-semibold opacity-75">Chat for Price</span>
                      ) : (
                        <span style={{ color: selectedTheme.textForest }} className="text-lg sm:text-xl font-bold">{currencySymbol}{prod.price.toFixed(2)}</span>
                      )}

                      {!showPrices || !prod.price || prod.price === 0 ? (
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            const cleanPhone = (chatPhone || paymentSettings?.phone || '').replace(/\D/g, '');
                            const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I am interested in "${prod.name}" and would like to get the price.`)}`;
                            window.open(url, '_blank');
                          }}
                          style={{ backgroundColor: "#25D366", color: "#FFF" }}
                          className={`px-4 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold hover:opacity-90 transition-all cursor-pointer shadow-sm ${
                            isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                          }`}
                        >
                          Chat 💬
                        </button>
                      ) : (
                        <button
                          onClick={() => addToCart(prod)}
                          style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                          className={`px-4 sm:px-5 py-1.5 sm:py-2 text-[11px] sm:text-xs font-bold hover:opacity-90 transition-all cursor-pointer shadow-sm ${
                            isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                          }`}
                        >
                          {isFashion ? "ADD" : "Add to Cart"}
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        )}

        <div className="text-center">
          <Link
            href={`/${slug}/products`}
            style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
            className="inline-flex px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold hover:opacity-90 hover:scale-105 transition-all shadow-md items-center gap-2 cursor-pointer"
          >
            Explore Full Catalog 🛍️
          </Link>
        </div>
      </section>


      {/* --- SECTION 7.5: CUSTOMER REVIEWS FEED --- */}
      <section style={{ borderTopColor: selectedTheme.border }} className="px-4 sm:px-6 md:px-16 py-12 sm:py-20 border-t">
        <div className="max-w-6xl mx-auto space-y-8 sm:space-y-12">
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 sm:gap-6">
            <div>
              <span style={{ color: selectedTheme.textForest }} className="text-[10px] font-bold uppercase tracking-wider block mb-1">Feedback & Ratings</span>
              <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-3xl md:text-4xl font-bold">What Our Customers Say</h2>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs max-w-md mt-1">Real reviews and shopping experiences shared by our valued customers.</p>
            </div>
            <button
              onClick={() => setReviewModalOpen(true)}
              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
              className="px-5 sm:px-6 py-2.5 sm:py-3 rounded-full text-xs font-bold hover:opacity-90 transition-all shadow-md cursor-pointer flex items-center gap-2"
            >
              Write a Review ✍️
            </button>
          </div>

          {reviews.length === 0 ? (
            <div style={{ borderColor: selectedTheme.border }} className="text-center py-12 sm:py-16 text-xs border border-dashed rounded-2xl sm:rounded-3xl opacity-70">
              <MessageSquare className="w-8 h-8 mx-auto mb-3 opacity-40" />
              No reviews featured yet. Be the first to write one!
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
              {reviews.slice(0, 3).map((r) => {
                const initials = r.customerName.slice(0, 2).toUpperCase();
                return (
                  <div
                    key={r._id}
                    style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                    className="border rounded-2xl sm:rounded-[2rem] p-4 sm:p-6 shadow-sm flex flex-col justify-between gap-4"
                  >
                    <div className="space-y-3">
                      <div className="flex justify-between items-center text-xs">
                        <div className="flex gap-0.5">
                          {[1, 2, 3, 4, 5].map((num) => (
                            <Star
                              key={num}
                              className={`w-3.5 h-3.5 ${num <= r.rating ? "text-amber-500 fill-amber-500" : "text-gray-200"
                                }`}
                            />
                          ))}
                        </div>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-semibold">
                          {new Date(r.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short", year: "numeric" })}
                        </span>
                      </div>

                      <p style={{ color: selectedTheme.textForest }} className="text-xs italic leading-relaxed">
                        "{r.comment}"
                      </p>
                    </div>

                    <div className="space-y-3 pt-3 border-t border-gray-100">
                      <div className="flex items-center gap-3">
                        <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold">
                          {initials}
                        </div>
                        <div>
                          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">{r.customerName}</span>
                          <span style={{ color: selectedTheme.textMuted }} className="text-[10px]">Verified Buyer</span>
                        </div>
                      </div>

                      {r.replyText && (
                        <div style={{ backgroundColor: selectedTheme.tagBg }} className="rounded-2xl p-3 flex gap-2 items-start mt-2">
                          <CornerDownRight className="w-3.5 h-3.5 mt-0.5 shrink-0" style={{ color: selectedTheme.textForest }} />
                          <div className="space-y-0.5">
                            <span style={{ color: selectedTheme.textForest }} className="text-[9px] font-bold uppercase tracking-wider block">Owner's Response</span>
                            <p style={{ color: selectedTheme.textForest }} className="text-[11px] leading-relaxed italic opacity-85">
                              "{r.replyText}"
                            </p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* --- ABOUT TEASER --- */}
      <section
        style={{ borderTopColor: selectedTheme.border }}
        className="px-4 sm:px-6 md:px-16 py-12 sm:py-24 border-t max-w-6xl mx-auto scroll-mt-20 text-[#1A3B32]"
      >
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-12 items-center">
          <div className="space-y-4 sm:space-y-6">
            <span
              style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
              className="inline-block px-3 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              Our Story
            </span>
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-3xl md:text-5xl font-bold leading-tight">
              Crafting Exceptional Shopping Experiences
            </h2>
            <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm leading-relaxed">
              At <strong className="font-bold text-[#1A3B32]">{storeName}</strong>, we believe shopping is more than just a transaction – it is a curated experience. Every product represents our team's dedication to quality and value.
            </p>
            <Link
              href={`/${slug}/about`}
              style={{ color: selectedTheme.accent }}
              className="font-bold text-xs uppercase tracking-wider flex items-center gap-1 hover:underline"
            >
              Read More About Our Story <ChevronRight className="w-4 h-4" />
            </Link>
          </div>

          <div
            style={{ borderColor: selectedTheme.border }}
            className="border rounded-2xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-10 bg-white/50 space-y-4 sm:space-y-6 shadow-sm relative overflow-hidden flex flex-col justify-between min-h-[260px] sm:min-h-[300px]"
          >
            <div className="space-y-3 sm:space-y-4">
              <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Our Philosophy</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xl sm:text-2xl font-bold">
                "Source with care, deliver with pride, delight with every order."
              </h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                From product sourcing to packaging, our team treats every order as a labour of love.
              </p>
            </div>
            <div className="flex items-center gap-3 sm:gap-4 border-t border-[#E1DDD0] pt-4 sm:pt-6 mt-4 sm:mt-6">
              <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] text-base sm:text-lg font-serif font-bold">
                {storeName.slice(0, 1)}
              </div>
              <div>
                <span className="block text-xs font-bold text-[#1A3B32]">{storeName} Team</span>
                <span className="block text-[10px] text-[#7A8A85]">eCommerce Specialists</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* --- STORE LOCATION MAP --- */}
      <StoreLocationMap
        storeName={storeName}
        address={paymentSettings?.address}
        phone={chatPhone || paymentSettings?.phone}
        email={paymentSettings?.email}
        variant="default"
        theme={selectedTheme}
      />

      {/* --- CTA BOOKING --- */}
      <section style={{ borderTopColor: selectedTheme.border }} className="px-4 sm:px-6 md:px-16 py-12 sm:py-20 text-center border-t">
        <div className="max-w-xl mx-auto space-y-4 sm:space-y-6">
          <div
            style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
            className="inline-flex items-center justify-center w-10 h-10 sm:w-12 sm:h-12 rounded-full mb-1 sm:mb-2"
          >
            <ShoppingBag className="w-5 h-5 sm:w-6 sm:h-6" />
          </div>
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-3xl md:text-5xl font-bold">
            Don't Wait – Start Shopping!
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm leading-relaxed">
            Browse our full catalog and find exactly what you need. Great products, great prices, delivered fast.
          </p>
          <Link
            href={`/${slug}/products`}
            style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
            className="inline-flex px-6 sm:px-8 py-3 sm:py-3.5 rounded-full text-xs sm:text-sm font-bold hover:opacity-90 transition-all shadow-lg items-center gap-2 mx-auto cursor-pointer"
          >
            Shop Now 🛍️
          </Link>
        </div>
      </section>
    </div>
  );
}
