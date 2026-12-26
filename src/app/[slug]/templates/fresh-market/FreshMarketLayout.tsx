"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import {
  Menu,
  X,
  Search,
  Heart,
  ShoppingCart,
  User,
  LogOut,
  Package,
  Download,
  Phone,
  Mail,
  MapPin,
  Leaf,
  Zap,
  Truck,
  Store,
  Home,
  Flame,
  MessageCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import {
  getAisleVisual,
  freshImgUrl,
  isValidFreshImageSrc,
  buildWhatsAppInquiryUrl,
} from "./aisleIcons";
import { getGoogleMapsDirectionsUrl } from "@/lib/maps";

interface FreshMarketLayoutProps {
  children: React.ReactNode;
  hasActiveLiveStream: boolean;
}

export default function FreshMarketLayout({
  children,
  hasActiveLiveStream,
}: FreshMarketLayoutProps) {
  const router = useRouter();
  const pathname = usePathname();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    promotions,
    cartCount,
    cartTotal,
    setCartOpen,
    customer,
    setAuthMode,
    setAuthOpen,
    handleSignOut,
    setOrdersOpen,
    fetchMyOrdersList,
    setInstallModalOpen,
    currencySymbol,
    merchantIsPremium,
    showPrices,
    chatPhone,
    wishlist,
    toggleWishlist,
    wishlistOpen,
    setWishlistOpen,
    addToCart,
    setSelectedProductForDetails,
  } = useStorefront();

  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [headerQuery, setHeaderQuery] = useState("");

  if (!config) return null;

  const storeName =
    paymentSettings?.businessName ||
    config.metaTitle?.split("|")[0]?.trim() ||
    config.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config.slug ||
    "Fresh Market";

  const activeCoupon = promotions.find(
    (p) => p.type === "Coupon Code" && p.status === "Active" && p.code
  );
  const effectivePhone = chatPhone || paymentSettings?.phone || "";
  const wishlistedProducts = products.filter((p) => wishlist.includes(p._id));
  const topAisles = categories.slice(0, 6);

  const handleHeaderSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const q = headerQuery.trim();
    router.push(q ? `/${slug}/products?q=${encodeURIComponent(q)}` : `/${slug}/products`);
    setMobileMenuOpen(false);
  };

  const isHome = pathname === `/${slug}` || pathname === `/${slug}/`;
  const isProducts = pathname?.startsWith(`/${slug}/products`) || pathname?.startsWith(`/${slug}/menu`);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#F7FAF8] text-slate-900 antialiased selection:bg-emerald-600 selection:text-white"
      style={{ fontFamily: '"Plus Jakarta Sans", system-ui, sans-serif' }}
    >
      {/* Fraunces + Plus Jakarta Sans Google Fonts */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Fraunces:opsz,wght@9..144,600;9..144,700&family=Plus+Jakarta+Sans:wght@400;500;600;700;800&display=swap"
      />
      <style>{`
        .fm-display { font-family: "Fraunces", Georgia, serif; }
        ${
          config.primaryColor
            ? `
          .fm-accent-bg { background-color: ${config.primaryColor} !important; }
          .fm-accent-text { color: ${config.primaryColor} !important; }
        `
            : ""
        }
      `}</style>

      {/* Top Utility & Promo Strip */}
      <div className="bg-emerald-950 text-emerald-50 text-xs py-2.5 px-4">
        <div className="max-w-7xl mx-auto flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2 font-medium min-w-0">
            <Zap className="w-3.5 h-3.5 text-amber-400 shrink-0" />
            {paymentSettings?.address ? (
              <a
                href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                target="_blank"
                rel="noopener noreferrer"
                title="Get Google Maps directions to our store"
                className="truncate hover:text-amber-300 underline decoration-emerald-400/50 underline-offset-2 transition inline-flex items-center gap-1"
              >
                <MapPin className="w-3 h-3 text-emerald-400 shrink-0" />
                <span className="truncate">{paymentSettings.address}</span>
              </a>
            ) : (
              <span className="truncate">
                Fresh groceries &amp; essentials from {storeName}
              </span>
            )}
          </div>

          <p className="hidden md:flex items-center gap-2 text-emerald-200">
            <Truck className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
            {activeCoupon ? (
              <span>
                Use code{" "}
                <span className="px-2 py-0.5 rounded-md bg-amber-400 text-slate-950 font-extrabold tracking-wide">
                  {activeCoupon.code}
                </span>{" "}
                for {activeCoupon.value} off
              </span>
            ) : !showPrices ? (
              <span>Direct WhatsApp ordering · Fast local pickup &amp; delivery</span>
            ) : (
              <span>Fast local delivery &amp; convenient in-store pickup</span>
            )}
          </p>

          <div className="flex items-center gap-4 text-emerald-200 shrink-0">
            <Link
              href={`/${slug}/products`}
              className="hover:text-white font-semibold transition flex items-center gap-1.5"
            >
              <Flame className="w-3.5 h-3.5 text-amber-400" />
              <span>Browse Store</span>
            </Link>
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="hidden sm:inline-flex items-center gap-1.5 hover:text-white transition cursor-pointer"
            >
              <Download className="w-3.5 h-3.5 text-emerald-400" />
              <span>Install App</span>
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Supermarket Header */}
      <header className="sticky top-0 z-40 bg-white/95 backdrop-blur-md border-b border-slate-200/90 shadow-sm">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-3 flex items-center justify-between gap-3 sm:gap-5">
          {/* Mobile Menu Trigger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-10 h-10 rounded-xl text-slate-700 hover:bg-slate-100 flex items-center justify-center transition shrink-0 cursor-pointer"
            >
              <Menu className="w-5 h-5" />
            </button>

            <Link href={`/${slug}`} className="flex items-center gap-2.5 shrink-0 group min-w-0">
              {config.logoImg && isValidFreshImageSrc(config.logoImg) ? (
                <img
                  src={config.logoImg}
                  alt={storeName}
                  className="w-10 h-10 rounded-2xl object-cover border border-slate-200 shadow-sm shrink-0"
                />
              ) : (
                <span className="fm-accent-bg w-10 h-10 rounded-2xl bg-gradient-to-br from-emerald-500 to-emerald-700 text-white flex items-center justify-center shadow-md shadow-emerald-600/25 group-hover:scale-105 transition shrink-0">
                  <Leaf className="w-5 h-5" />
                </span>
              )}
              <div className="leading-none min-w-0">
                <span className="fm-display text-lg sm:text-xl font-bold tracking-tight text-slate-900 block truncate max-w-[150px] sm:max-w-[230px]">
                  {storeName}
                </span>
                <span className="block text-[10px] font-bold uppercase tracking-[0.14em] text-emerald-700 mt-0.5 truncate">
                  {products.length > 0 ? `${products.length} Items Available` : "Fresh Market"}
                </span>
              </div>
            </Link>
          </div>

          {/* Desktop Supermarket Search Bar */}
          <form
            onSubmit={handleHeaderSearch}
            className="hidden md:flex flex-1 max-w-xl relative items-center"
          >
            <Search className="w-4 h-4 text-slate-400 absolute left-4 pointer-events-none" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder={`Search ${storeName} aisles, products, brands...`}
              className="w-full pl-11 pr-24 py-2.5 rounded-2xl bg-slate-100/90 border border-slate-200/80 focus:bg-white focus:border-emerald-500 focus:ring-4 focus:ring-emerald-500/10 focus:outline-none text-sm text-slate-900 transition"
            />
            <button
              type="submit"
              className="fm-accent-bg absolute right-1.5 px-4 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold hover:bg-emerald-700 transition cursor-pointer"
            >
              Search
            </button>
          </form>

          {/* Right Actions */}
          <div className="flex items-center gap-2 shrink-0">
            {/* Customer Account */}
            {customer ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOrdersOpen(true);
                    fetchMyOrdersList();
                  }}
                  className="flex items-center gap-1.5 px-3 py-2 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 text-xs font-bold text-slate-700 transition cursor-pointer"
                >
                  <Package className="w-3.5 h-3.5 text-emerald-600" />
                  <span className="hidden xl:inline">Orders</span>
                </button>
                <div className="flex items-center gap-1.5 px-3 py-2 rounded-2xl bg-slate-100 border border-slate-200/80 text-xs font-bold text-slate-800">
                  <User className="w-3.5 h-3.5 text-emerald-700 shrink-0" />
                  <span className="max-w-[75px] truncate">{customer.name}</span>
                  <button
                    type="button"
                    onClick={handleSignOut}
                    title="Sign Out"
                    className="text-slate-400 hover:text-rose-600 cursor-pointer ml-0.5"
                  >
                    <LogOut className="w-3.5 h-3.5" />
                  </button>
                </div>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthOpen(true);
                }}
                className="hidden sm:flex items-center gap-1.5 px-3 py-2.5 rounded-2xl border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/40 text-xs font-bold text-slate-700 transition cursor-pointer"
              >
                <User className="w-4 h-4 text-emerald-700" />
                <span className="hidden xl:inline">Log In</span>
              </button>
            )}

            {/* Saved List (Wishlist) */}
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="My saved list"
              className="relative flex items-center gap-2 px-3 py-2.5 rounded-2xl border border-slate-200 hover:border-rose-200 hover:bg-rose-50/40 text-slate-700 transition cursor-pointer"
            >
              <Heart
                className={`w-4 h-4 text-rose-500 ${wishlist.length > 0 ? "fill-rose-500" : ""}`}
              />
              <span className="hidden sm:inline text-xs font-bold">My List</span>
              {wishlist.length > 0 && (
                <span className="w-5 h-5 rounded-full bg-rose-500 text-white text-[10px] font-extrabold flex items-center justify-center">
                  {wishlist.length}
                </span>
              )}
            </button>

            {/* Basket Button (or WhatsApp Chat CTA when Chat-to-Buy and cart is empty) */}
            {showPrices || cartCount > 0 ? (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                aria-label="Open basket"
                className="fm-accent-bg flex items-center gap-2.5 pl-3.5 pr-4 py-2.5 rounded-2xl bg-emerald-600 text-white hover:bg-emerald-700 transition shadow-md shadow-emerald-600/25 cursor-pointer"
              >
                <div className="relative flex items-center">
                  <ShoppingCart className="w-4 h-4" />
                  <span className="absolute -top-2.5 -right-2.5 min-w-[16px] h-4 px-1 rounded-full bg-amber-400 text-slate-950 text-[10px] font-extrabold flex items-center justify-center">
                    {cartCount}
                  </span>
                </div>
                <span className="text-xs font-extrabold tracking-tight ml-0.5 hidden xs:inline">
                  {currencySymbol}
                  {cartTotal.toFixed(2)}
                </span>
              </button>
            ) : effectivePhone ? (
              <a
                href={`https://wa.me/${effectivePhone.replace(/\D/g, "")}?text=${encodeURIComponent(
                  `Hi ${storeName}, I'd like to place an order.`
                )}`}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center gap-2 px-3.5 py-2.5 rounded-2xl bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs font-extrabold transition shadow-md cursor-pointer"
              >
                <MessageCircle className="w-4 h-4" />
                <span className="hidden sm:inline">WhatsApp Order</span>
              </a>
            ) : null}
          </div>
        </div>

        {/* Mobile Search Bar */}
        <div className="md:hidden px-4 pb-3">
          <form onSubmit={handleHeaderSearch} className="relative flex items-center">
            <Search className="w-3.5 h-3.5 text-slate-400 absolute left-3.5 pointer-events-none" />
            <input
              type="text"
              value={headerQuery}
              onChange={(e) => setHeaderQuery(e.target.value)}
              placeholder={`Search ${storeName}...`}
              className="w-full pl-9 pr-16 py-2 rounded-xl bg-slate-100 border border-slate-200 text-sm text-slate-900 focus:bg-white focus:outline-none focus:border-emerald-500"
            />
            <button
              type="submit"
              className="fm-accent-bg absolute right-1.5 px-3 py-1 rounded-lg bg-emerald-600 text-white text-xs font-bold cursor-pointer"
            >
              Go
            </button>
          </form>
        </div>

        {/* Quick Aisle Navigation Bar (Desktop) */}
        <nav className="hidden lg:block border-t border-slate-100 bg-slate-50/80">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-11 flex items-center justify-between gap-4 text-xs font-bold text-slate-600">
            <div className="flex items-center gap-5 overflow-x-auto scrollbar-none">
              <Link
                href={`/${slug}`}
                className={`shrink-0 flex items-center gap-1.5 transition ${
                  isHome ? "text-emerald-700" : "hover:text-emerald-700"
                }`}
              >
                <Home className="w-3.5 h-3.5" />
                <span>Home</span>
              </Link>
              <Link
                href={`/${slug}/products`}
                className={`shrink-0 flex items-center gap-1.5 transition ${
                  isProducts ? "text-emerald-700" : "hover:text-emerald-700"
                }`}
              >
                <Store className="w-3.5 h-3.5" />
                <span>All Aisles</span>
              </Link>
              {topAisles.map((cat, idx) => {
                const { Icon, iconColor } = getAisleVisual(cat.name, idx);
                return (
                  <Link
                    key={cat._id}
                    href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                    className="shrink-0 hover:text-emerald-700 transition flex items-center gap-1.5 whitespace-nowrap"
                  >
                    <Icon className={`w-3.5 h-3.5 ${iconColor}`} />
                    <span>{cat.name}</span>
                  </Link>
                );
              })}
            </div>

            <div className="flex items-center gap-4 shrink-0">
              <Link href={`/${slug}/about`} className="hover:text-emerald-700 transition">
                About
              </Link>
              <Link href={`/${slug}/contact`} className="hover:text-emerald-700 transition">
                Contact
              </Link>
              {merchantIsPremium && (
                <Link
                  href={`/${slug}/live`}
                  className="text-rose-600 hover:text-rose-700 flex items-center gap-1.5"
                >
                  {hasActiveLiveStream && (
                    <span className="w-2 h-2 rounded-full bg-rose-600 animate-ping" />
                  )}
                  <span>Live</span>
                </Link>
              )}
            </div>
          </div>
        </nav>
      </header>

      {/* Mobile Slide-Out Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-slate-950/50 backdrop-blur-xs"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-4/5 max-w-xs h-full bg-white shadow-2xl flex flex-col justify-between p-5 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-3 border-b border-slate-200">
                <span className="fm-display text-lg font-bold text-slate-900 truncate">
                  {storeName}
                </span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-xl hover:bg-slate-100 flex items-center justify-center text-slate-500 cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <div className="space-y-1 text-sm font-bold text-slate-700">
                <Link
                  href={`/${slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Home className="w-4 h-4 text-emerald-600" /> Home
                </Link>
                <Link
                  href={`/${slug}/products`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="flex items-center gap-3 px-3 py-2 rounded-xl hover:bg-emerald-50 hover:text-emerald-700"
                >
                  <Store className="w-4 h-4 text-emerald-600" /> All Aisles ({products.length})
                </Link>
              </div>

              {categories.length > 0 && (
                <div className="pt-2 border-t border-slate-100 space-y-1">
                  <p className="px-3 text-[10px] font-extrabold uppercase tracking-wider text-slate-400 mb-1.5">
                    Shop by Aisle
                  </p>
                  {categories.map((cat, idx) => {
                    const { Icon, iconColor } = getAisleVisual(cat.name, idx);
                    return (
                      <Link
                        key={cat._id}
                        href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="flex items-center gap-2.5 px-3 py-2 rounded-xl text-xs font-bold text-slate-700 hover:bg-emerald-50 hover:text-emerald-700"
                      >
                        <Icon className={`w-4 h-4 shrink-0 ${iconColor}`} />
                        <span className="truncate">{cat.name}</span>
                      </Link>
                    );
                  })}
                </div>
              )}

              <div className="pt-3 border-t border-slate-100 space-y-2">
                {customer ? (
                  <>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        setOrdersOpen(true);
                        fetchMyOrdersList();
                      }}
                      className="w-full py-2.5 px-3.5 rounded-xl bg-slate-100 text-xs font-bold text-slate-800 flex items-center gap-2 cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-emerald-600" /> My Orders
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setMobileMenuOpen(false);
                        handleSignOut();
                      }}
                      className="w-full py-2 px-3.5 rounded-xl border border-slate-200 text-xs font-bold text-rose-600 flex items-center gap-2 cursor-pointer"
                    >
                      <LogOut className="w-4 h-4" /> Sign Out ({customer.name})
                    </button>
                  </>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthMode("login");
                      setAuthOpen(true);
                    }}
                    className="fm-accent-bg w-full py-2.5 rounded-xl bg-emerald-600 text-white text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                  >
                    <User className="w-4 h-4" /> Log In / Register
                  </button>
                )}

                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setInstallModalOpen(true);
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl border border-emerald-200 bg-emerald-50 text-emerald-800 text-xs font-extrabold flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Download className="w-4 h-4" /> Install Store App
                </button>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-slate-200 text-[11px] text-slate-500 space-y-1.5">
              {effectivePhone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-600 shrink-0" /> {effectivePhone}
                </p>
              )}
              {paymentSettings?.address && (
                <a
                  href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 hover:text-emerald-700 transition underline decoration-slate-300 underline-offset-2"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-600 shrink-0 mt-0.5" />
                  <span>{paymentSettings.address}</span>
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Dark Slate Supermarket Footer */}
      <footer className="bg-slate-950 text-slate-300 mt-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 sm:grid-cols-2 md:grid-cols-5 gap-8 text-sm">
          <div className="md:col-span-2 space-y-4">
            <Link href={`/${slug}`} className="flex items-center gap-2.5">
              {config.logoImg && isValidFreshImageSrc(config.logoImg) ? (
                <img
                  src={config.logoImg}
                  alt={storeName}
                  className="w-9 h-9 rounded-xl object-cover"
                />
              ) : (
                <span className="fm-accent-bg w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center">
                  <Leaf className="w-4 h-4" />
                </span>
              )}
              <span className="fm-display text-xl font-bold text-white">{storeName}</span>
            </Link>
            <p className="text-xs text-slate-400 max-w-xs leading-relaxed">
              {config.heroSubtitle ||
                `Quality groceries, pantry staples, and everyday essentials from ${storeName}.`}
            </p>
            <div className="space-y-1.5 text-xs text-slate-400">
              {effectivePhone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{effectivePhone}</span>
                </p>
              )}
              {paymentSettings?.email && (
                <p className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-emerald-400 shrink-0" />
                  <span>{paymentSettings.email}</span>
                </p>
              )}
              {paymentSettings?.address && (
                <a
                  href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 hover:text-emerald-300 transition underline decoration-slate-600 hover:decoration-emerald-400 underline-offset-2"
                  title="Get Google Maps directions"
                >
                  <MapPin className="w-3.5 h-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{paymentSettings.address}</span>
                </a>
              )}
            </div>
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-extrabold uppercase tracking-wider text-white mb-3">Aisles</h4>
            <Link
              href={`/${slug}/products`}
              className="block text-slate-400 hover:text-white transition"
            >
              All Aisles
            </Link>
            {categories.slice(0, 6).map((cat) => (
              <Link
                key={cat._id}
                href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                className="block text-slate-400 hover:text-white transition truncate"
              >
                {cat.name}
              </Link>
            ))}
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-extrabold uppercase tracking-wider text-white mb-3">Explore</h4>
            <Link href={`/${slug}`} className="block text-slate-400 hover:text-white transition">
              Market Home
            </Link>
            <Link
              href={`/${slug}/gallery`}
              className="block text-slate-400 hover:text-white transition"
            >
              Video Gallery
            </Link>
            <Link
              href={`/${slug}/about`}
              className="block text-slate-400 hover:text-white transition"
            >
              About Us
            </Link>
            <Link
              href={`/${slug}/contact`}
              className="block text-slate-400 hover:text-white transition"
            >
              Contact
            </Link>
          </div>

          <div className="space-y-2.5 text-xs">
            <h4 className="font-extrabold uppercase tracking-wider text-white mb-3">My Account</h4>
            {(showPrices || cartCount > 0) && (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="block text-slate-400 hover:text-white transition cursor-pointer"
              >
                View Basket ({cartCount})
              </button>
            )}
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              className="block text-slate-400 hover:text-white transition cursor-pointer"
            >
              My Saved List ({wishlist.length})
            </button>
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="block text-slate-400 hover:text-white transition cursor-pointer"
            >
              Install Store App
            </button>
          </div>
        </div>

        <div className="border-t border-slate-900">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-5 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
            <p>
              &copy; {new Date().getFullYear()} {storeName}. Powered by my247.shop.
            </p>
            <span className="text-emerald-500/80 font-semibold">Fresh Market Storefront</span>
          </div>
        </div>
      </footer>

      {/* Saved List (Wishlist) Modal */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={() => setWishlistOpen(false)}
            className="absolute inset-0 bg-slate-950/60 backdrop-blur-sm"
          />
          <div className="relative bg-white rounded-3xl max-w-lg w-full overflow-hidden shadow-2xl border border-slate-200 z-10 max-h-[85vh] flex flex-col">
            <div className="px-6 py-4 border-b border-slate-200 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-9 h-9 rounded-xl bg-rose-50 text-rose-500 flex items-center justify-center">
                  <Heart className="w-4 h-4 fill-rose-500" />
                </span>
                <div>
                  <h3 className="text-base font-extrabold text-slate-900">My Saved List</h3>
                  <p className="text-xs text-slate-500">Quick access to your favorite items</p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="w-9 h-9 rounded-xl text-slate-400 hover:bg-slate-100 hover:text-slate-700 flex items-center justify-center cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-5 overflow-y-auto divide-y divide-slate-100 flex-1">
              {wishlistedProducts.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Heart className="w-10 h-10 text-slate-200 mx-auto" />
                  <p className="text-sm font-bold text-slate-700">Your saved list is empty</p>
                  <p className="text-xs text-slate-400">
                    Tap the heart icon on any product to save it here.
                  </p>
                </div>
              ) : (
                wishlistedProducts.map((item) => {
                  const isChat = !showPrices || !item.price || item.price === 0;
                  return (
                    <div key={item._id} className="py-3 flex items-center gap-3">
                      <img
                        src={freshImgUrl(item.img)}
                        alt={item.name}
                        onClick={() => {
                          setWishlistOpen(false);
                          setSelectedProductForDetails(item);
                        }}
                        className="w-14 h-14 rounded-xl object-cover bg-slate-100 shrink-0 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          onClick={() => {
                            setWishlistOpen(false);
                            setSelectedProductForDetails(item);
                          }}
                          className="text-sm font-extrabold text-slate-900 truncate cursor-pointer hover:text-emerald-700"
                        >
                          {item.name}
                        </p>
                        <p className="text-xs font-bold text-emerald-700 mt-0.5">
                          {isChat
                            ? "Chat for Price"
                            : `${currencySymbol}${item.price.toFixed(2)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isChat ? (
                          <a
                            href={buildWhatsAppInquiryUrl(effectivePhone, item.name, storeName)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 rounded-xl bg-[#25D366] text-white text-xs font-bold inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3.5 h-3.5" /> Chat
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(item, 1)}
                            className="px-3 py-1.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" /> Add
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item._id)}
                          aria-label="Remove from saved list"
                          className="w-8 h-8 rounded-xl text-slate-400 hover:text-rose-500 hover:bg-rose-50 flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </div>
                    </div>
                  );
                })
              )}
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
