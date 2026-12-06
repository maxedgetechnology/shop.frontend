"use client";

import React from "react";
import { Package, Star, Heart, Award } from "lucide-react";
import { useStorefront } from "../StorefrontContext";

export default function StorefrontAboutPage() {
  const { config, paymentSettings, reviews, selectedTheme } = useStorefront();

  const storeName = paymentSettings?.businessName || config?.metaTitle?.split("|")[0]?.trim() || config?.slug || "My Store";

  const avgRating = reviews.length > 0
    ? (reviews.reduce((acc, r) => acc + r.rating, 0) / reviews.length).toFixed(1)
    : "4.9";

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 md:px-16 space-y-12 sm:space-y-16 text-[#1A3B32]">
      {/* Header Banner */}
      <div className="text-center space-y-4">
        <span style={{ color: selectedTheme.accent }} className="text-xs sm:text-sm font-bold uppercase tracking-wider block">
          Our Heritage & Mission
        </span>
        <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl sm:text-4xl md:text-6xl font-bold leading-tight">
          About {storeName}
        </h1>
        <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm max-w-lg mx-auto leading-relaxed">
          Delivering exceptional shopping experiences through carefully curated products and outstanding customer service.
        </p>
      </div>

      {/* Main Story Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
        <div className="space-y-6">
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-3xl font-bold leading-tight">
            How We Built Our Store
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            At <strong className="font-bold">{storeName}</strong>, shopping is more than just a transaction – it is a curated experience. Every product represents our team's dedication to quality, combining trusted brands with competitive pricing.
          </p>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            We started with a simple belief: that everyone deserves access to high-quality products at fair prices. By sourcing directly from top manufacturers and brands, we guarantee every purchase delivers the value you expect.
          </p>

          <div className="grid grid-cols-2 gap-4 sm:gap-6 pt-4">
            <div style={{ borderColor: selectedTheme.border }} className="border-l-4 pl-4 space-y-1">
              <span className="block text-2xl font-serif font-bold text-[#EAA542]">100%</span>
              <span className="text-[10px] uppercase font-bold text-[#7A8A85] tracking-wider block">Quality Assured</span>
            </div>
            <div style={{ borderColor: selectedTheme.border }} className="border-l-4 pl-4 space-y-1">
              <span className="block text-2xl font-serif font-bold text-[#EAA542]">{avgRating} / 5</span>
              <span className="text-[10px] uppercase font-bold text-[#7A8A85] tracking-wider block">Customer Rating</span>
            </div>
          </div>
        </div>

        {/* Visual Showcase Box */}
        <div style={{ borderColor: selectedTheme.border }} className="border rounded-3xl sm:rounded-[2.5rem] p-6 sm:p-8 md:p-10 bg-white/50 space-y-6 shadow-xs relative overflow-hidden flex flex-col justify-between min-h-[300px] sm:min-h-[350px]">
          <div className="space-y-4">
            <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Our Philosophy</span>
            <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xl sm:text-2xl font-bold italic leading-relaxed">
              "Source with care, deliver with pride, delight with every order."
            </h3>
            <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
              From product sourcing to packaging and delivery, our team treats every order as a labour of love. We take care of the details so you can enjoy the experience.
            </p>
          </div>
          <div className="flex items-center gap-4 border-t border-[#E1DDD0] pt-6 mt-6">
            <div className="w-12 h-12 rounded-full bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] text-lg font-serif font-bold">
              {storeName.slice(0, 1)}
            </div>
            <div>
              <span style={{ color: selectedTheme.textForest }} className="block text-xs font-bold">{storeName} Team</span>
              <span className="block text-[10px] text-[#7A8A85]">eCommerce Specialists</span>
            </div>
          </div>
        </div>
      </div>

      {/* Core Values Section */}
      <div className="space-y-8 sm:space-y-12">
        <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl sm:text-3xl font-bold text-center">
          Our Four Pillars of Service
        </h2>

        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
          {[
            {
              title: "Premium Quality",
              desc: "Every product is carefully vetted for quality and value before listing.",
              icon: <Package className="w-5 h-5" />
            },
            {
              title: "Trusted Brands",
              desc: "We partner with top brands and verified suppliers worldwide.",
              icon: <Award className="w-5 h-5" />
            },
            {
              title: "Fast Delivery",
              desc: "Carefully packaged and shipped right to your doorstep within days.",
              icon: <Heart className="w-5 h-5" />
            },
            {
              title: "Loved by Customers",
              desc: "Consistent 5-star ratings and a loyal, growing community of shoppers.",
              icon: <Star className="w-5 h-5" />
            }
          ].map((val, idx) => (
            <div
              key={idx}
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="p-5 sm:p-8 border rounded-2xl sm:rounded-[2rem] shadow-xs flex flex-col justify-between gap-4"
            >
              <div
                style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }}
                className="w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0"
              >
                {val.icon}
              </div>
              <div className="space-y-1.5 mt-4">
                <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">{val.title}</h3>
                <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">{val.desc}</p>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
