"use client";

import React from "react";
import { Heart, Eye, Plus, Minus, MessageCircle, Star, Sparkles } from "lucide-react";
import { Product, useStorefront } from "../../StorefrontContext";
import { freshImgUrl, buildWhatsAppInquiryUrl } from "./aisleIcons";

interface FreshMarketProductCardProps {
  product: Product;
  categoryName?: string;
  viewMode?: "grid" | "list";
  rating?: { avg: number; count: number };
}

export default function FreshMarketProductCard({
  product,
  categoryName,
  viewMode = "grid",
  rating,
}: FreshMarketProductCardProps) {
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
  const storeName = paymentSettings?.businessName || config?.heroTitle || config?.slug || "";
  const effectivePhone = chatPhone || paymentSettings?.phone || "";

  const handleChatClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    const url = buildWhatsAppInquiryUrl(effectivePhone, product.name, storeName);
    window.open(url, "_blank", "noopener,noreferrer");
  };

  const renderActionControl = () => {
    if (!isAvailable) {
      return (
        <button
          type="button"
          disabled
          className="w-full sm:w-auto py-2.5 px-4 rounded-xl bg-slate-100 text-slate-400 text-xs font-bold cursor-not-allowed"
        >
          Out of Stock
        </button>
      );
    }

    if (isChatMode) {
      return (
        <button
          type="button"
          onClick={handleChatClick}
          className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold transition-all shadow-sm hover:shadow-md cursor-pointer"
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
          className="inline-flex items-center justify-between w-full sm:w-auto min-w-[110px] bg-emerald-600 text-white rounded-xl p-1 shadow-md shadow-emerald-600/20"
        >
          <button
            type="button"
            onClick={() => removeFromCart(product._id)}
            aria-label="Decrease quantity"
            className="w-7 h-7 rounded-lg hover:bg-emerald-700 flex items-center justify-center transition cursor-pointer"
          >
            <Minus className="w-3.5 h-3.5" />
          </button>
          <span className="px-2 text-xs font-extrabold">{qty}</span>
          <button
            type="button"
            onClick={() => addToCart(product, 1)}
            aria-label="Increase quantity"
            className="w-7 h-7 rounded-lg hover:bg-emerald-700 flex items-center justify-center transition cursor-pointer"
          >
            <Plus className="w-3.5 h-3.5" />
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
        className="w-full sm:w-auto inline-flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-emerald-50 text-emerald-700 hover:bg-emerald-600 hover:text-white border border-emerald-200/90 hover:border-emerald-600 text-xs font-extrabold transition-all shadow-sm hover:shadow-md hover:shadow-emerald-600/20 cursor-pointer"
      >
        <Plus className="w-3.5 h-3.5" />
        <span>Add</span>
      </button>
    );
  };

  if (viewMode === "list") {
    return (
      <article className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-400 hover:shadow-xl hover:shadow-emerald-950/5 transition-all duration-300 p-4 flex flex-col sm:flex-row gap-5 items-center">
        <div
          onClick={() => setSelectedProductForDetails(product)}
          className="relative w-full sm:w-44 aspect-[4/3] sm:aspect-square rounded-2xl overflow-hidden bg-slate-50 shrink-0 cursor-pointer"
        >
          <img
            src={freshImgUrl(product.img)}
            alt={product.name}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
          />
          {product.featured && (
            <span className="absolute top-2.5 left-2.5 px-2.5 py-1 rounded-lg text-[10px] font-extrabold shadow-sm bg-slate-900 text-white inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Top Pick
            </span>
          )}
        </div>

        <div className="flex-1 min-w-0 w-full">
          <div className="flex flex-wrap items-center gap-2 text-xs mb-1">
            {categoryName && (
              <span className="font-bold text-emerald-700">{categoryName}</span>
            )}
            {rating && rating.count > 0 && (
              <span className="ml-auto flex items-center gap-1 font-bold text-slate-600">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {rating.avg} <span className="text-slate-400 font-medium">({rating.count})</span>
              </span>
            )}
          </div>

          <h3
            onClick={() => setSelectedProductForDetails(product)}
            className="text-base sm:text-lg font-extrabold text-slate-900 group-hover:text-emerald-700 cursor-pointer transition"
          >
            {product.name}
          </h3>

          {product.desc && (
            <p className="text-sm text-slate-600 mt-1.5 line-clamp-2">{product.desc}</p>
          )}

          <div className="mt-4 pt-3 border-t border-slate-100 flex flex-wrap items-center justify-between gap-3">
            <div>
              {isChatMode ? (
                <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200/70">
                  Chat for Price
                </span>
              ) : (
                <span className="text-xl font-extrabold text-slate-900">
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
                aria-label="Save item to list"
                className="w-9 h-9 rounded-xl border border-slate-200 flex items-center justify-center text-slate-500 hover:text-rose-500 hover:border-rose-200 transition cursor-pointer"
              >
                <Heart className={`w-4 h-4 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
              </button>
              {renderActionControl()}
            </div>
          </div>
        </div>
      </article>
    );
  }

  return (
    <article className="group bg-white rounded-3xl border border-slate-200/80 hover:border-emerald-400 hover:-translate-y-1 hover:shadow-xl hover:shadow-emerald-950/10 transition-all duration-300 flex flex-col overflow-hidden">
      <div className="relative aspect-[4/3] bg-slate-100 overflow-hidden">
        <img
          src={freshImgUrl(product.img)}
          alt={product.name}
          loading="lazy"
          onClick={() => setSelectedProductForDetails(product)}
          className="cursor-pointer w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute inset-x-0 bottom-0 h-14 bg-gradient-to-t from-slate-950/20 to-transparent pointer-events-none" />

        {product.featured && (
          <div className="absolute top-3 left-3">
            <span className="px-2.5 py-1 rounded-xl text-[10px] font-extrabold shadow-sm bg-slate-900 text-white inline-flex items-center gap-1">
              <Sparkles className="w-2.5 h-2.5 text-amber-400" /> Featured
            </span>
          </div>
        )}

        <div className="absolute top-3 right-3 flex flex-col gap-1.5">
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              toggleWishlist(product._id);
            }}
            aria-label="Save to My List"
            className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-slate-500 hover:text-rose-500 shadow-sm transition cursor-pointer"
          >
            <Heart className={`w-3.5 h-3.5 ${wished ? "fill-rose-500 text-rose-500" : ""}`} />
          </button>
          <button
            type="button"
            onClick={(e) => {
              e.stopPropagation();
              setSelectedProductForDetails(product);
            }}
            aria-label="Quick view"
            className="w-8 h-8 rounded-full bg-white/95 backdrop-blur-sm flex items-center justify-center text-slate-500 hover:text-emerald-700 shadow-sm opacity-100 sm:opacity-0 sm:group-hover:opacity-100 transition cursor-pointer"
          >
            <Eye className="w-3.5 h-3.5" />
          </button>
        </div>
      </div>

      <div className="p-4 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between gap-2 text-[11px] font-semibold mb-1.5">
            <span className="text-emerald-700 truncate">{categoryName || "Market Item"}</span>
            {rating && rating.count > 0 && (
              <span className="flex items-center gap-1 text-slate-600 font-bold shrink-0">
                <Star className="w-3 h-3 text-amber-400 fill-amber-400" />
                {rating.avg}
              </span>
            )}
          </div>

          <h3
            onClick={() => setSelectedProductForDetails(product)}
            className="text-[14px] sm:text-[15px] font-extrabold text-slate-900 group-hover:text-emerald-700 transition cursor-pointer leading-snug line-clamp-2"
          >
            {product.name}
          </h3>
          {product.desc && (
            <p className="text-xs text-slate-500 font-medium mt-1 line-clamp-2">{product.desc}</p>
          )}
        </div>

        <div className="mt-4 pt-3 border-t border-slate-100 flex flex-col sm:flex-row sm:items-center justify-between gap-2.5">
          <div>
            {isChatMode ? (
              <span className="text-xs font-bold text-slate-500">Chat for Price</span>
            ) : (
              <span className="text-lg font-extrabold text-slate-900">
                {currencySymbol}
                {product.price.toFixed(2)}
              </span>
            )}
          </div>

          <div>{renderActionControl()}</div>
        </div>
      </div>
    </article>
  );
}
