"use client";

import React, { useMemo, useState, useEffect } from "react";
import Link from "next/link";
import { useParams, useRouter } from "next/navigation";
import {
  ArrowLeft,
  ChevronRight,
  Plus,
  Minus,
  ZoomIn,
  ZoomOut,
  Maximize2,
  RotateCcw,
  ShieldCheck,
  MessageCircle,
  Heart,
  Share2,
  Check,
  MapPin,
  Navigation,
  X,
  ShoppingBag,
  Sparkles,
} from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import { getGoogleMapsDirectionsUrl } from "@/lib/maps";

const resolveProductImg = (src?: string): string => {
  if (!src) {
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=1000&q=85";
  }
  if (
    src.startsWith("http://") ||
    src.startsWith("https://") ||
    src.startsWith("data:image/") ||
    src.startsWith("/")
  ) {
    return src;
  }
  return `https://images.unsplash.com/${src}?auto=format&fit=crop&w=1000&q=85`;
};

export default function StorefrontProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const productId =
    typeof params?.productId === "string"
      ? params.productId
      : Array.isArray(params?.productId)
      ? params.productId[0]
      : "";

  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    cart,
    addToCart,
    setCartOpen,
    selectedTheme,
    currencySymbol,
    loading,
    showPrices,
    chatPhone,
    wishlist,
    toggleWishlist,
  } = useStorefront();

  const [qty, setQty] = useState(1);
  const [zoomScale, setZoomScale] = useState(1);
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50 });
  const [lightboxOpen, setLightboxOpen] = useState(false);
  const [copiedLink, setCopiedLink] = useState(false);
  const [addedFeedback, setAddedFeedback] = useState(false);

  useEffect(() => {
    setQty(1);
    setZoomScale(1);
    setZoomOrigin({ x: 50, y: 50 });
    setLightboxOpen(false);
    setAddedFeedback(false);
    if (typeof window !== "undefined") {
      window.scrollTo({ top: 0, behavior: "smooth" });
    }
  }, [productId]);

  const product = useMemo(
    () => products.find((p) => String(p._id) === String(productId)) || null,
    [products, productId]
  );

  const category = useMemo(
    () => (product ? categories.find((c) => c._id === product.categoryId) : null),
    [categories, product]
  );

  const relatedProducts = useMemo(() => {
    if (!product) return [];
    const sameCat = products.filter(
      (p) => p._id !== product._id && p.categoryId === product.categoryId
    );
    const fallback = products.filter((p) => p._id !== product._id);
    return (sameCat.length > 0 ? sameCat : fallback).slice(0, 4);
  }, [products, product]);

  const storeName =
    (paymentSettings?.businessName && paymentSettings.businessName !== "My 247Shop"
      ? paymentSettings.businessName
      : "") ||
    config?.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Store";

  const isVerde = config?.template === "verde-market";
  const isFresh = config?.template === "fresh-market";

  if (loading) {
    return (
      <div className="min-h-[60vh] flex items-center justify-center">
        <div className="w-8 h-8 border-2 border-emerald-600 border-t-transparent rounded-full animate-spin" />
      </div>
    );
  }

  if (!product) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-20 text-center space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-slate-100 text-slate-500 mx-auto flex items-center justify-center">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <h1 className="font-serif text-3xl font-bold text-slate-900">Product Not Found</h1>
        <p className="text-sm text-slate-500">
          This item may have been removed or is no longer available in {storeName}.
        </p>
        <Link
          href={`/${slug}/products`}
          className="inline-flex items-center gap-2 px-6 py-3 rounded-full bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 transition"
        >
          <ArrowLeft className="w-4 h-4" /> Back to All Products
        </Link>
      </div>
    );
  }

  const resolvedImg = resolveProductImg(product.img);
  const effectivePhone = chatPhone || paymentSettings?.phone || "";
  const cleanPhone = effectivePhone.replace(/\D/g, "");
  const isChatMode = !showPrices || !product.price || product.price === 0;
  const isAvailable = product.available !== false;
  const wished = wishlist.includes(product._id);
  const inCartQty = cart.find((i) => i._id === product._id)?.qty || 0;
  const cleanAddress = (paymentSettings?.address || "").trim();

  const buyWhatsAppUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Hi ${storeName}, I am interested in "${product.name}" and would like to get the price and order.`
      )}`
    : "";

  const askQuestionUrl = cleanPhone
    ? `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
        `Hi ${storeName}, I have a question about "${product.name}". Could you please help?`
      )}`
    : "";

  const handleImageMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    if (zoomScale <= 1) return;
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
  };

  const handleImageClick = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.max(0, Math.min(100, ((e.clientX - rect.left) / rect.width) * 100));
    const y = Math.max(0, Math.min(100, ((e.clientY - rect.top) / rect.height) * 100));
    setZoomOrigin({ x, y });
    setZoomScale((prev) => (prev === 1 ? 2.2 : 1));
  };

  const handleShare = async () => {
    const shareUrl = typeof window !== "undefined" ? window.location.href : "";
    try {
      if (navigator.share) {
        await navigator.share({ title: product.name, text: `${product.name} at ${storeName}`, url: shareUrl });
        return;
      }
      await navigator.clipboard.writeText(shareUrl);
      setCopiedLink(true);
      setTimeout(() => setCopiedLink(false), 2200);
    } catch {
      // ignore cancelled share
    }
  };

  const handleAdd = () => {
    addToCart(product, qty);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  // Surface styling aligned to active template
  const containerClass = isVerde
    ? "bg-[#FAF7F0] text-[#143627]"
    : isFresh
    ? "bg-[#F7FAF8] text-slate-900"
    : "";

  const cardSurfaceClass = isVerde
    ? "bg-[#FAF7F0] border-2 border-[#143627] vm-hard-shadow"
    : "bg-white border border-slate-200/90 rounded-3xl shadow-sm";

  return (
    <div className={`min-h-[80vh] pb-20 ${containerClass}`}>
      {/* Top Breadcrumb & Back Bar */}
      <div
        className={
          isVerde
            ? "border-b-2 border-[#143627] bg-[#EFECE2]"
            : "border-b border-slate-200/80 bg-white/80"
        }
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4 flex flex-wrap items-center justify-between gap-3">
          <nav className="flex items-center gap-1.5 text-xs font-semibold text-slate-500 flex-wrap">
            <Link href={`/${slug}`} className="hover:text-emerald-700 transition">
              Home
            </Link>
            <ChevronRight className="w-3.5 h-3.5" />
            <Link href={`/${slug}/products`} className="hover:text-emerald-700 transition">
              Products
            </Link>
            {category && (
              <>
                <ChevronRight className="w-3.5 h-3.5" />
                <Link
                  href={`/${slug}/products?category=${encodeURIComponent(category._id)}`}
                  className="hover:text-emerald-700 transition"
                >
                  {category.name}
                </Link>
              </>
            )}
            <ChevronRight className="w-3.5 h-3.5" />
            <span className="text-slate-900 font-bold truncate max-w-[200px] sm:max-w-xs">
              {product.name}
            </span>
          </nav>

          <button
            type="button"
            onClick={() => router.back()}
            className={`inline-flex items-center gap-1.5 text-xs font-bold cursor-pointer transition ${
              isVerde
                ? "border border-[#143627] bg-[#FAF7F0] hover:bg-[#C6E853] px-3 py-1.5 vm-mono uppercase"
                : "text-slate-600 hover:text-emerald-700"
            }`}
          >
            <ArrowLeft className="w-3.5 h-3.5" /> Back
          </button>
        </div>
      </div>

      {/* Main Two-Column Product Details Layout */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pt-8 sm:pt-12">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-start">
          {/* LEFT: Zoomable Image Gallery Stage (6 cols) */}
          <div className="lg:col-span-6 space-y-3">
            <div
              className={`relative overflow-hidden bg-slate-100 select-none ${
                isVerde
                  ? "border-2 border-[#143627] vm-hard-shadow aspect-square"
                  : "rounded-3xl border border-slate-200 shadow-sm aspect-square"
              }`}
            >
              <div
                onMouseMove={handleImageMouseMove}
                onClick={handleImageClick}
                title={zoomScale > 1 ? "Click to reset zoom" : "Click to zoom in"}
                className={`w-full h-full overflow-hidden ${
                  zoomScale > 1 ? "cursor-zoom-out" : "cursor-zoom-in"
                }`}
              >
                <img
                  src={resolvedImg}
                  alt={product.name}
                  style={{
                    transform: `scale(${zoomScale})`,
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                  }}
                  className="w-full h-full object-cover transition-transform duration-200 ease-out"
                />
              </div>

              {product.featured && (
                <span
                  className={`absolute top-4 left-4 inline-flex items-center gap-1 px-3 py-1 text-[10px] font-extrabold uppercase tracking-wider shadow-sm pointer-events-none ${
                    isVerde
                      ? "bg-[#C6E853] text-[#143627] border border-[#143627] vm-mono"
                      : "bg-slate-900 text-white rounded-full"
                  }`}
                >
                  <Sparkles className="w-3 h-3 text-amber-400" /> Top Pick
                </span>
              )}

              {/* Floating Zoom Controls */}
              <div
                onClick={(e) => e.stopPropagation()}
                className="absolute bottom-4 left-4 right-4 flex items-center justify-between gap-2 pointer-events-none"
              >
                <span className="pointer-events-auto px-3 py-1.5 rounded-full bg-black/70 text-white text-[11px] font-semibold backdrop-blur-xs">
                  {zoomScale > 1
                    ? `${zoomScale.toFixed(1)}x · Move pointer to pan`
                    : "Click image to zoom in"}
                </span>

                <div className="pointer-events-auto flex items-center gap-1 bg-white/95 backdrop-blur-xs border border-slate-200 rounded-full p-1 shadow-md">
                  <button
                    type="button"
                    onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.6).toFixed(1))))}
                    disabled={zoomScale <= 1}
                    aria-label="Zoom out"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ZoomOut className="w-4 h-4" />
                  </button>
                  <button
                    type="button"
                    onClick={() => setZoomScale((z) => Math.min(3, Number((z + 0.6).toFixed(1))))}
                    disabled={zoomScale >= 3}
                    aria-label="Zoom in"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 disabled:opacity-35 cursor-pointer"
                  >
                    <ZoomIn className="w-4 h-4" />
                  </button>
                  {zoomScale > 1 && (
                    <button
                      type="button"
                      onClick={() => {
                        setZoomScale(1);
                        setZoomOrigin({ x: 50, y: 50 });
                      }}
                      aria-label="Reset zoom"
                      className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                    >
                      <RotateCcw className="w-3.5 h-3.5" />
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setLightboxOpen(true)}
                    aria-label="Full screen zoom"
                    className="w-8 h-8 rounded-full flex items-center justify-center text-slate-700 hover:bg-slate-100 cursor-pointer"
                  >
                    <Maximize2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </div>
          </div>

          {/* RIGHT: Product Information, ValidIQ360 Verification & Actions (6 cols) */}
          <div className="lg:col-span-6 space-y-6">
            <div className={`p-6 sm:p-8 space-y-5 ${cardSurfaceClass}`}>
              {/* Category + Save / Share */}
              <div className="flex items-center justify-between gap-3">
                <span
                  className={`text-xs font-extrabold uppercase tracking-widest ${
                    isVerde ? "text-[#E84A27] vm-mono" : "text-emerald-700"
                  }`}
                >
                  {category?.name || "Store Item"}
                </span>

                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => toggleWishlist(product._id)}
                    aria-label="Save to list"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      isVerde
                        ? "border-[#143627] bg-[#FAF7F0] hover:bg-[#C6E853]"
                        : "rounded-full border-slate-200 bg-slate-50 hover:border-rose-300 text-slate-700"
                    }`}
                  >
                    <Heart
                      className={`w-3.5 h-3.5 ${
                        wished ? "fill-rose-500 text-rose-500" : ""
                      }`}
                    />
                    <span>{wished ? "Saved" : "Save"}</span>
                  </button>

                  <button
                    type="button"
                    onClick={handleShare}
                    aria-label="Share product"
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 text-xs font-bold border transition cursor-pointer ${
                      isVerde
                        ? "border-[#143627] bg-[#FAF7F0] hover:bg-[#C6E853]"
                        : "rounded-full border-slate-200 bg-slate-50 hover:border-emerald-300 text-slate-700"
                    }`}
                  >
                    {copiedLink ? (
                      <>
                        <Check className="w-3.5 h-3.5 text-emerald-600" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Share2 className="w-3.5 h-3.5" />
                        <span>Share</span>
                      </>
                    )}
                  </button>
                </div>
              </div>

              {/* Product Title */}
              <h1
                className={`text-3xl sm:text-4xl md:text-5xl font-bold leading-tight ${
                  isVerde ? "vm-serif text-[#143627]" : "font-serif text-slate-900"
                }`}
              >
                {product.name}
              </h1>

              {/* Verified by ValidIQ360 Badge */}
              <div
                className={`inline-flex items-center gap-2.5 px-3.5 py-2 border ${
                  isVerde
                    ? "bg-[#C6E853] border-[#143627] text-[#143627]"
                    : "rounded-2xl bg-emerald-50 border-emerald-200 text-emerald-800"
                }`}
              >
                <ShieldCheck className="w-4 h-4 text-emerald-700 shrink-0" />
                <div className="text-xs leading-tight">
                  <span className="font-extrabold tracking-wide">
                    Verified by <strong>ValidIQ360</strong>
                  </span>
                  <span className="block text-[10px] opacity-80">
                    Authentic merchant catalog listing
                  </span>
                </div>
              </div>

              {/* Price Display */}
              <div className="pt-2">
                {isChatMode ? (
                  <div className="space-y-1">
                    <span className="text-xl font-extrabold text-emerald-700 block">
                      Chat for Price
                    </span>
                    <span className="text-xs text-slate-500">
                      Message {storeName} on WhatsApp for today&apos;s price &amp; bulk availability.
                    </span>
                  </div>
                ) : (
                  <div className="flex items-baseline gap-3">
                    <span className="text-3xl sm:text-4xl font-extrabold text-slate-900">
                      {currencySymbol}
                      {product.price.toFixed(2)}
                    </span>
                    {inCartQty > 0 && (
                      <span className="text-xs font-bold text-emerald-700 bg-emerald-50 border border-emerald-200 px-2.5 py-1 rounded-full">
                        {inCartQty} in basket
                      </span>
                    )}
                  </div>
                )}
              </div>

              {/* Description */}
              <div className="border-t border-slate-200/80 pt-4">
                <h2 className="text-[11px] font-extrabold uppercase tracking-wider text-slate-400 mb-2">
                  Product Description
                </h2>
                <p className="text-sm text-slate-600 leading-relaxed">
                  {product.desc ||
                    `Authentic quality ${product.name} available at ${storeName}. Carefully stocked and checked for freshness.`}
                </p>
              </div>

              {/* Primary & Ask a Question Actions */}
              <div className="border-t border-slate-200/80 pt-5 space-y-3">
                {!isAvailable ? (
                  <button
                    type="button"
                    disabled
                    className="w-full py-3.5 rounded-2xl bg-slate-100 text-slate-400 text-sm font-bold cursor-not-allowed"
                  >
                    Currently Out of Stock
                  </button>
                ) : isChatMode ? (
                  <a
                    href={buyWhatsAppUrl || "#"}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-4 px-6 text-sm font-extrabold transition shadow-md flex items-center justify-center gap-2 ${
                      isVerde
                        ? "bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border-2 border-[#143627] vm-mono uppercase tracking-wider"
                        : "rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white"
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Chat to Buy on WhatsApp</span>
                  </a>
                ) : (
                  <>
                    <div className="flex items-center justify-between gap-4">
                      <span className="text-xs font-extrabold uppercase tracking-wider text-slate-500">
                        Quantity
                      </span>
                      <div
                        className={`inline-flex items-center border bg-white ${
                          isVerde ? "border-2 border-[#143627]" : "border-slate-200 rounded-xl"
                        }`}
                      >
                        <button
                          type="button"
                          onClick={() => setQty((q) => Math.max(1, q - 1))}
                          className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Minus className="w-4 h-4" />
                        </button>
                        <span className="w-12 text-center text-sm font-extrabold">{qty}</span>
                        <button
                          type="button"
                          onClick={() => setQty((q) => q + 1)}
                          className="w-10 h-10 flex items-center justify-center text-slate-600 hover:bg-slate-100 cursor-pointer"
                        >
                          <Plus className="w-4 h-4" />
                        </button>
                      </div>
                    </div>

                    <div className="flex flex-col sm:flex-row gap-3">
                      <button
                        type="button"
                        onClick={handleAdd}
                        style={
                          !isVerde && !isFresh
                            ? { backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }
                            : undefined
                        }
                        className={`flex-1 py-4 px-6 text-sm font-extrabold transition shadow-md flex items-center justify-center gap-2 cursor-pointer ${
                          isVerde
                            ? "bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border-2 border-[#143627] vm-mono uppercase tracking-wider"
                            : isFresh
                            ? "rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white"
                            : "rounded-full hover:opacity-90"
                        }`}
                      >
                        {addedFeedback ? (
                          <>
                            <Check className="w-4 h-4" />
                            <span>Added to Basket!</span>
                          </>
                        ) : (
                          <>
                            <Plus className="w-4 h-4" />
                            <span>
                              Add to Basket ({currencySymbol}
                              {(product.price * qty).toFixed(2)})
                            </span>
                          </>
                        )}
                      </button>

                      {inCartQty > 0 && (
                        <button
                          type="button"
                          onClick={() => setCartOpen(true)}
                          className={`py-4 px-5 text-xs font-extrabold border transition cursor-pointer ${
                            isVerde
                              ? "border-2 border-[#143627] bg-[#C6E853] text-[#143627] vm-mono uppercase"
                              : "rounded-2xl border-emerald-200 bg-emerald-50 text-emerald-800 hover:bg-emerald-100"
                          }`}
                        >
                          View Basket
                        </button>
                      )}
                    </div>
                  </>
                )}

                {/* Ask a Question -> Merchant WhatsApp */}
                {askQuestionUrl && (
                  <a
                    href={askQuestionUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className={`w-full py-3.5 px-5 text-xs sm:text-sm font-extrabold transition flex items-center justify-center gap-2 ${
                      isVerde
                        ? "border-2 border-[#143627] bg-[#C6E853] text-[#143627] hover:bg-[#143627] hover:text-[#C6E853] vm-mono uppercase tracking-wider"
                        : "rounded-2xl border border-[#25D366] bg-[#25D366]/10 text-[#128C7E] hover:bg-[#25D366] hover:text-white"
                    }`}
                  >
                    <MessageCircle className="w-4 h-4" />
                    <span>Ask a Question on WhatsApp</span>
                  </a>
                )}
              </div>

              {/* Store Address & Google Maps Directions */}
              {cleanAddress && (
                <div className="border-t border-slate-200/80 pt-4 flex flex-wrap items-center justify-between gap-3 text-xs">
                  <div className="flex items-start gap-2 text-slate-600 min-w-0">
                    <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
                    <a
                      href={getGoogleMapsDirectionsUrl(cleanAddress)}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="hover:underline font-medium"
                    >
                      {cleanAddress}
                    </a>
                  </div>
                  <a
                    href={getGoogleMapsDirectionsUrl(cleanAddress)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 font-bold text-emerald-700 hover:underline shrink-0"
                  >
                    <Navigation className="w-3.5 h-3.5" /> Directions
                  </a>
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Related Products Section */}
        {relatedProducts.length > 0 && (
          <section className="mt-16 pt-10 border-t border-slate-200/80">
            <div className="flex items-end justify-between gap-4 mb-6">
              <div>
                <span className="text-xs font-extrabold uppercase tracking-widest text-emerald-700">
                  More from {category?.name || storeName}
                </span>
                <h2
                  className={`text-2xl sm:text-3xl font-bold mt-1 ${
                    isVerde ? "vm-serif text-[#143627]" : "font-serif text-slate-900"
                  }`}
                >
                  You May Also Like
                </h2>
              </div>
              <Link
                href={`/${slug}/products`}
                className="text-xs font-extrabold text-emerald-700 hover:underline"
              >
                View All →
              </Link>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 sm:gap-6">
              {relatedProducts.map((rel) => {
                const relChat = !showPrices || !rel.price || rel.price === 0;
                return (
                  <Link
                    key={rel._id}
                    href={`/${slug}/products/${rel._id}`}
                    className={`group flex flex-col overflow-hidden transition ${
                      isVerde
                        ? "border-2 border-[#143627] bg-[#FAF7F0] vm-bracket-card"
                        : "rounded-2xl border border-slate-200 bg-white hover:border-emerald-400 hover:shadow-lg"
                    }`}
                  >
                    <div className="aspect-square bg-slate-100 overflow-hidden">
                      <img
                        src={resolveProductImg(rel.img)}
                        alt={rel.name}
                        loading="lazy"
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>
                    <div className="p-3.5 flex-1 flex flex-col justify-between gap-2">
                      <h3 className="text-sm font-bold text-slate-900 group-hover:text-emerald-700 line-clamp-2 leading-snug">
                        {rel.name}
                      </h3>
                      <span className="text-xs font-extrabold text-emerald-700">
                        {relChat
                          ? "Chat for Price"
                          : `${currencySymbol}${rel.price.toFixed(2)}`}
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </section>
        )}
      </div>

      {/* Fullscreen Zoom Lightbox */}
      {lightboxOpen && (
        <div
          className="fixed inset-0 z-[90] bg-black/92 backdrop-blur-sm flex flex-col items-center justify-center p-4"
          onClick={() => setLightboxOpen(false)}
        >
          <div
            onClick={(e) => e.stopPropagation()}
            className="absolute top-4 right-4 z-20 flex items-center gap-2"
          >
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.max(1, Number((z - 0.5).toFixed(1))))}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Zoom out"
            >
              <ZoomOut className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => setZoomScale((z) => Math.min(3.5, Number((z + 0.5).toFixed(1))))}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Zoom in"
            >
              <ZoomIn className="w-5 h-5" />
            </button>
            <button
              type="button"
              onClick={() => {
                setZoomScale(1);
                setZoomOrigin({ x: 50, y: 50 });
              }}
              className="w-10 h-10 rounded-full bg-white/15 hover:bg-white/25 text-white flex items-center justify-center cursor-pointer"
              aria-label="Reset zoom"
            >
              <RotateCcw className="w-4 h-4" />
            </button>
            <button
              type="button"
              onClick={() => setLightboxOpen(false)}
              className="w-10 h-10 rounded-full bg-white/20 hover:bg-white/30 text-white flex items-center justify-center cursor-pointer"
              aria-label="Close fullscreen view"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div
            onClick={(e) => {
              e.stopPropagation();
              handleImageClick(e);
            }}
            onMouseMove={handleImageMouseMove}
            className={`max-w-5xl max-h-[84vh] w-full h-full flex items-center justify-center overflow-hidden rounded-2xl ${
              zoomScale > 1 ? "cursor-zoom-out" : "cursor-zoom-in"
            }`}
          >
            <img
              src={resolvedImg}
              alt={product.name}
              style={{
                transform: `scale(${zoomScale})`,
                transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
              }}
              className="max-w-full max-h-[84vh] object-contain transition-transform duration-200 ease-out"
            />
          </div>

          <p className="mt-3 text-xs text-white/75 font-medium">
            {product.name} · {zoomScale.toFixed(1)}x (click image to toggle zoom)
          </p>
        </div>
      )}
    </div>
  );
}
