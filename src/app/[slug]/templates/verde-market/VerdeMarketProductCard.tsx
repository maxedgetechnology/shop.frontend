"use client";

import React from "react";
import { Heart, Plus, Minus, MessageCircle, Eye } from "lucide-react";
import { Product, useStorefront } from "../../StorefrontContext";
import { buildWhatsAppInquiryUrl } from "../fresh-market/aisleIcons";

interface VerdeMarketProductCardProps {
  product: Product;
  categoryName?: string;
  aisleIndex?: number;
  viewMode?: "grid-3" | "grid-2" | "list";
}

const BADGE_THEMES = [
  { bg: "#E84A27", text: "#FAF7F0" },
  { bg: "#F2B705", text: "#143627" },
  { bg: "#C6E853", text: "#143627" },
  { bg: "#143627", text: "#C6E853" },
];

export const verdeImgUrl = (img?: string) => {
  if (!img) return "/templates/verde-market/prod-produce.jpg";
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("/")) return img;
  return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=800&q=80`;
};

export default function VerdeMarketProductCard({
  product,
  categoryName,
  aisleIndex = 0,
  viewMode = "grid-3",
}: VerdeMarketProductCardProps) {
  const {
    cart,
    addToCart,
    removeFromCart,
    currencySymbol,
    setSelectedProductForDetails,
    showPrices,
    chatPhone,
    paymentSettings,
    config,
    wishlist,
    toggleWishlist,
  } = useStorefront();

  const cartItem = cart.find((i) => i._id === product._id);
  const qty = cartItem ? cartItem.qty : 0;
  const wished = wishlist.includes(product._id);
  const isChatMode = !showPrices || !product.price || product.price === 0;
  const isAvailable = product.available !== false;
  const storeName =
    paymentSettings?.businessName ||
    config?.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config?.slug ||
    "Store";
  const effectivePhone = chatPhone || paymentSettings?.phone || "";
  const badgeStyle = BADGE_THEMES[aisleIndex % BADGE_THEMES.length];

  const handleChat = (e: React.MouseEvent) => {
    e.stopPropagation();
    window.open(
      buildWhatsAppInquiryUrl(effectivePhone, product.name, storeName),
      "_blank",
      "noopener,noreferrer"
    );
  };

  const renderPrimaryAction = (compact = false) => {
    if (!isAvailable) {
      return (
        <button
          type="button"
          disabled
          className="px-3.5 py-2 border border-[#D4CFC2] bg-[#EFECE2] text-[#56635B] vm-mono text-[10px] uppercase tracking-wider cursor-not-allowed"
        >
          Sold Out
        </button>
      );
    }

    if (isChatMode) {
      return (
        <button
          type="button"
          onClick={handleChat}
          className={`${
            compact ? "px-3 py-1.5" : "px-4 py-2"
          } border border-[#143627] bg-[#C6E853] hover:bg-[#143627] hover:text-[#C6E853] text-[#143627] vm-mono text-[11px] font-bold uppercase tracking-wider transition-colors inline-flex items-center gap-1.5 cursor-pointer`}
        >
          <MessageCircle className="w-3.5 h-3.5" />
          <span>Chat to Buy</span>
        </button>
      );
    }

    if (qty > 0) {
      return (
        <div
          onClick={(e) => e.stopPropagation()}
          className="inline-flex items-center border-2 border-[#143627] bg-[#143627] text-[#C6E853]"
        >
          <button
            type="button"
            onClick={() => removeFromCart(product._id)}
            aria-label="Decrease quantity"
            className="w-7 h-7 flex items-center justify-center hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors cursor-pointer"
          >
            <Minus className="w-3 h-3" />
          </button>
          <span className="w-8 text-center vm-mono text-xs font-bold text-[#FAF7F0]">{qty}</span>
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            aria-label="Increase quantity"
            className="w-7 h-7 flex items-center justify-center hover:bg-[#C6E853] hover:text-[#143627] transition-colors cursor-pointer"
          >
            <Plus className="w-3 h-3" />
          </button>
        </div>
      );
    }

    return (
      <button
        type="button"
        onClick={(e) => {
          e.stopPropagation();
          addToCart(product, 1);
        }}
        className={`${
          compact ? "px-3.5 py-1.5" : "px-4 py-2"
        } border border-[#143627] bg-[#C6E853] hover:bg-[#143627] hover:text-[#C6E853] text-[#143627] vm-mono text-[11px] font-bold uppercase tracking-wider transition-colors cursor-pointer`}
      >
        Add +
      </button>
    );
  };

  if (viewMode === "list") {
    return (
      <article className="vm-bracket-card group border-2 border-[#143627] bg-[#FAF7F0] grid grid-cols-1 md:grid-cols-12 items-center">
        <span className="vm-corner vm-tl" />
        <span className="vm-corner vm-tr" />
        <span className="vm-corner vm-bl" />
        <span className="vm-corner vm-br" />

        <div
          onClick={() => setSelectedProductForDetails(product)}
          className="md:col-span-3 aspect-square md:aspect-[4/3] bg-[#EFECE2] border-b-2 md:border-b-0 md:border-r-2 border-[#143627] overflow-hidden cursor-pointer relative"
        >
          <img
            src={verdeImgUrl(product.img)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.featured && (
            <span
              className="absolute top-2.5 left-2.5 vm-mono text-[9px] font-bold uppercase tracking-widest px-2 py-0.5 border border-[#143627]"
              style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
            >
              FRESH PICK
            </span>
          )}
        </div>

        <div className="md:col-span-6 p-5 sm:p-6">
          <div className="flex flex-wrap items-center gap-2 vm-mono text-[10px] uppercase tracking-widest text-[#56635B]">
            <span
              className="px-2 py-0.5 font-bold border border-[#143627]"
              style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
            >
              {categoryName || "MARKET AISLE"}
            </span>
          </div>
          <h3
            onClick={() => setSelectedProductForDetails(product)}
            className="vm-serif text-2xl sm:text-3xl text-[#143627] mt-2 cursor-pointer hover:text-[#E84A27] transition-colors leading-tight"
          >
            {product.name}
          </h3>
          {product.desc && (
            <p className="text-sm text-[#56635B] mt-2 line-clamp-2 max-w-xl">{product.desc}</p>
          )}
        </div>

        <div className="md:col-span-3 p-5 sm:p-6 md:border-l border-[#D4CFC2] flex md:flex-col items-center md:items-end justify-between gap-4">
          <div className="md:text-right">
            {isChatMode ? (
              <span className="vm-mono text-xs font-bold uppercase tracking-wider text-[#E84A27]">
                Chat for Price
              </span>
            ) : (
              <span className="vm-serif text-3xl sm:text-4xl text-[#143627] block">
                {currencySymbol}
                {product.price.toFixed(2)}
              </span>
            )}
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                toggleWishlist(product._id);
              }}
              aria-label="Save to pantry list"
              className="w-9 h-9 border border-[#143627] bg-[#FAF7F0] hover:bg-[#C6E853] flex items-center justify-center transition-colors cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 ${
                  wished ? "fill-[#E84A27] text-[#E84A27]" : "text-[#143627]"
                }`}
              />
            </button>
            <button
              type="button"
              onClick={() => setSelectedProductForDetails(product)}
              className="border border-[#143627] px-3 py-2 vm-mono text-[10px] uppercase tracking-wider hover:bg-[#EFECE2] transition-colors cursor-pointer"
            >
              Info
            </button>
            {renderPrimaryAction()}
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="vm-bracket-card group flex flex-col border-2 border-[#143627] bg-[#FAF7F0]">
      <span className="vm-corner vm-tl" />
      <span className="vm-corner vm-tr" />
      <span className="vm-corner vm-bl" />
      <span className="vm-corner vm-br" />

      <div className="relative border-b-2 border-[#143627] overflow-hidden bg-[#EFECE2]">
        <div
          onClick={() => setSelectedProductForDetails(product)}
          className={`${
            viewMode === "grid-2" ? "aspect-[5/4]" : "aspect-square"
          } w-full overflow-hidden cursor-pointer`}
        >
          <img
            src={verdeImgUrl(product.img)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-700"
          />
        </div>

        {product.featured && (
          <span
            className="absolute top-3 left-3 z-10 vm-mono text-[10px] font-bold uppercase tracking-widest px-2.5 py-1 border border-[#143627]"
            style={{ backgroundColor: badgeStyle.bg, color: badgeStyle.text }}
          >
            TOP PICK
          </span>
        )}

        <button
          type="button"
          onClick={(e) => {
            e.stopPropagation();
            toggleWishlist(product._id);
          }}
          aria-label="Save to pantry list"
          className="absolute top-3 right-3 z-10 w-9 h-9 bg-[#FAF7F0] border border-[#143627] flex items-center justify-center hover:bg-[#C6E853] transition-colors cursor-pointer"
        >
          <Heart
            className={`w-4 h-4 ${
              wished ? "fill-[#E84A27] text-[#E84A27]" : "text-[#143627]"
            }`}
          />
        </button>

        {/* Slide-Up Hover Action Bar */}
        <div className="hidden sm:flex absolute inset-x-0 bottom-0 z-10 translate-y-full group-hover:translate-y-0 transition-transform duration-300 bg-[#143627] text-[#FAF7F0] border-t-2 border-[#143627]">
          <button
            type="button"
            onClick={() => setSelectedProductForDetails(product)}
            className="flex-1 py-2.5 vm-mono text-[10px] uppercase tracking-widest hover:bg-[#1E4D38] transition-colors border-r border-[#254F3B] inline-flex items-center justify-center gap-1.5 cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" /> Details
          </button>
          {isChatMode ? (
            <button
              type="button"
              onClick={handleChat}
              className="flex-1 py-2.5 vm-mono text-[10px] font-bold uppercase tracking-widest bg-[#C6E853] text-[#143627] hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors cursor-pointer"
            >
              Chat ↗
            </button>
          ) : (
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                addToCart(product, 1);
              }}
              className="flex-1 py-2.5 vm-mono text-[10px] font-bold uppercase tracking-widest bg-[#C6E853] text-[#143627] hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors cursor-pointer"
            >
              Add +
            </button>
          )}
        </div>
      </div>

      <div className="p-4 sm:p-5 flex-1 flex flex-col justify-between bg-[#FAF7F0]">
        <div>
          <div className="flex items-center justify-between gap-2 vm-mono text-[10px] uppercase tracking-widest text-[#56635B]">
            <span className="truncate">{categoryName || "Market Aisle"}</span>
          </div>
          <h3
            onClick={() => setSelectedProductForDetails(product)}
            className="vm-serif text-xl sm:text-2xl text-[#143627] mt-1.5 group-hover:text-[#E84A27] transition-colors cursor-pointer leading-snug line-clamp-2"
          >
            {product.name}
          </h3>
        </div>

        <div className="mt-4 pt-3.5 border-t border-[#D4CFC2] flex items-center justify-between gap-2">
          <div>
            {isChatMode ? (
              <span className="vm-mono text-[11px] font-bold uppercase text-[#56635B]">
                Chat for Price
              </span>
            ) : (
              <span className="vm-mono text-base sm:text-lg font-bold text-[#143627]">
                {currencySymbol}
                {product.price.toFixed(2)}
              </span>
            )}
          </div>
          {renderPrimaryAction(true)}
        </div>
      </div>
    </article>
  );
}
