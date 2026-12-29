"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import {
  Menu,
  X,
  Heart,
  User,
  LogOut,
  Package,
  Download,
  MapPin,
  Phone,
  Mail,
  MessageCircle,
  Plus,
  Trash2,
} from "lucide-react";
import { useStorefront } from "../../StorefrontContext";
import { getGoogleMapsDirectionsUrl } from "@/lib/maps";
import { buildWhatsAppInquiryUrl, isValidFreshImageSrc } from "../fresh-market/aisleIcons";
import { verdeImgUrl } from "./VerdeMarketProductCard";

interface VerdeMarketLayoutProps {
  children: React.ReactNode;
  hasActiveLiveStream: boolean;
}

export default function VerdeMarketLayout({
  children,
  hasActiveLiveStream,
}: VerdeMarketLayoutProps) {
  const pathname = usePathname();
  const {
    slug,
    config,
    paymentSettings,
    categories,
    products,
    cartCount,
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

  if (!config) return null;

  const storeName =
    (paymentSettings?.businessName && paymentSettings.businessName !== "My 247Shop"
      ? paymentSettings.businessName
      : "") ||
    config.heroTitle?.replace(/^Welcome to\s+/i, "").trim() ||
    config.metaTitle?.split("|")[0]?.trim() ||
    config.slug ||
    "Verde Market";

  const effectivePhone = chatPhone || paymentSettings?.phone || "";
  const cleanAddress = (paymentSettings?.address || "").trim();
  const directionsUrl = cleanAddress ? getGoogleMapsDirectionsUrl(cleanAddress) : "";
  const wishlistedProducts = products.filter((p) => wishlist.includes(p._id));
  const isProducts =
    pathname?.startsWith(`/${slug}/products`) || pathname?.startsWith(`/${slug}/menu`);

  return (
    <div
      className="min-h-screen flex flex-col bg-[#FAF7F0] text-[#143627] antialiased selection:bg-[#C6E853] selection:text-[#143627]"
      style={{ fontFamily: '"Space Grotesk", -apple-system, BlinkMacSystemFont, sans-serif' }}
    >
      {/* Google Fonts: Instrument Serif + Space Grotesk + JetBrains Mono */}
      <link
        rel="stylesheet"
        href="https://fonts.googleapis.com/css2?family=Instrument+Serif:ital@0;1&family=JetBrains+Mono:wght@400;500;600;700&family=Space+Grotesk:wght@400;500;600;700&display=swap"
      />

      {/* Scoped Verde Market Flat Neo-Brutalist Styles */}
      <style>{`
        .vm-serif { font-family: 'Instrument Serif', Georgia, serif; }
        .vm-mono { font-family: 'JetBrains Mono', monospace; }
        .vm-grid-bg {
          background-size: 44px 44px;
          background-image: url("data:image/svg+xml,%3Csvg width='44' height='44' viewBox='0 0 44 44' xmlns='http://www.w3.org/2000/svg'%3E%3Cpath d='M44 0H0V44' fill='none' stroke='%23D4CFC2' stroke-width='0.75'/%3E%3C/svg%3E");
        }
        .vm-hard-shadow {
          box-shadow: 6px 6px 0px 0px #143627;
          transition: transform 0.3s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .vm-hard-shadow:hover {
          transform: translate(-3px, -3px);
          box-shadow: 10px 10px 0px 0px #E84A27;
        }
        .vm-bracket-card {
          position: relative;
          transition: transform 0.35s cubic-bezier(0.16, 1, 0.3, 1), box-shadow 0.35s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .vm-bracket-card:hover {
          transform: translateY(-4px);
          box-shadow: 6px 6px 0px 0px #143627;
        }
        .vm-corner {
          position: absolute;
          width: 12px;
          height: 12px;
          pointer-events: none;
          z-index: 10;
          opacity: 0;
          transition: all 0.3s cubic-bezier(0.16, 1, 0.3, 1);
        }
        .vm-tl { top: 8px; left: 8px; border-top: 2.5px solid #E84A27; border-left: 2.5px solid #E84A27; transform: translate(6px, 6px); }
        .vm-tr { top: 8px; right: 8px; border-top: 2.5px solid #E84A27; border-right: 2.5px solid #E84A27; transform: translate(-6px, 6px); }
        .vm-bl { bottom: 8px; left: 8px; border-bottom: 2.5px solid #E84A27; border-left: 2.5px solid #E84A27; transform: translate(6px, -6px); }
        .vm-br { bottom: 8px; right: 8px; border-bottom: 2.5px solid #E84A27; border-right: 2.5px solid #E84A27; transform: translate(-6px, -6px); }
        .vm-bracket-card:hover .vm-corner { opacity: 1; transform: translate(0, 0); }

        @keyframes vm-marquee-left { 0% { transform: translateX(0%); } 100% { transform: translateX(-50%); } }
        @keyframes vm-marquee-right { 0% { transform: translateX(-50%); } 100% { transform: translateX(0%); } }
        .vm-marquee-track { display: flex; width: max-content; animation: vm-marquee-left 28s linear infinite; will-change: transform; }
        .vm-marquee-reverse { display: flex; width: max-content; animation: vm-marquee-right 32s linear infinite; will-change: transform; }
        .vm-marquee-wrap:hover .vm-marquee-track,
        .vm-marquee-wrap:hover .vm-marquee-reverse { animation-play-state: paused; }

        @keyframes vm-spin { from { transform: rotate(0deg); } to { transform: rotate(360deg); } }
        .vm-spin-slow { animation: vm-spin 16s linear infinite; }

        @keyframes vm-bob {
          0%, 100% { transform: translateY(0px) rotate(var(--vm-rot, -6deg)); }
          50% { transform: translateY(-7px) rotate(calc(var(--vm-rot, -6deg) + 2deg)); }
        }
        .vm-sticker {
          animation: vm-bob 4.4s ease-in-out infinite;
          box-shadow: 4px 4px 0px 0px #143627;
        }
      `}</style>

      {/* Top Forest Express Delivery & Address Bar */}
      <div className="bg-[#143627] text-[#FAF7F0] border-b border-[#143627] text-[10px] sm:text-[11px] vm-mono tracking-[0.14em] uppercase">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 py-2.5 flex flex-wrap items-center justify-between gap-2">
          <div className="flex items-center gap-2.5 min-w-0">
            <span className="w-2 h-2 bg-[#C6E853] inline-block shrink-0" />
            {cleanAddress ? (
              <a
                href={directionsUrl}
                target="_blank"
                rel="noopener noreferrer"
                title="Get Google Maps directions to our store"
                className="truncate hover:text-[#C6E853] underline decoration-[#C6E853]/50 underline-offset-2 transition-colors inline-flex items-center gap-1.5"
              >
                <MapPin className="w-3 h-3 text-[#C6E853] shrink-0" />
                <span className="truncate">{cleanAddress}</span>
              </a>
            ) : (
              <span className="truncate">FRESH DAILY GROCERIES · EXPRESS LOCAL FULFILLMENT</span>
            )}
          </div>
          <div className="hidden md:flex items-center gap-5 shrink-0">
            {effectivePhone && (
              <a
                href={`tel:${effectivePhone}`}
                className="text-[#C6E853] hover:text-[#FAF7F0] font-semibold transition-colors"
              >
                {effectivePhone}
              </a>
            )}
            <button
              type="button"
              onClick={() => setInstallModalOpen(true)}
              className="hover:text-[#C6E853] transition-colors cursor-pointer inline-flex items-center gap-1"
            >
              <Download className="w-3 h-3" /> INSTALL APP
            </button>
          </div>
        </div>
      </div>

      {/* Sticky Editorial Supermarket Navigation */}
      <header className="sticky top-0 z-40 bg-[#FAF7F0] border-b-2 border-[#143627]">
        <div className="max-w-[1440px] mx-auto px-4 sm:px-5 md:px-10 h-16 md:h-20 flex items-center justify-between gap-3">
          {/* Left: Mobile trigger + Brand */}
          <div className="flex items-center gap-2.5 min-w-0">
            <button
              type="button"
              onClick={() => setMobileMenuOpen(true)}
              aria-label="Open menu"
              className="lg:hidden w-9 h-9 border border-[#143627] bg-[#EFECE2] flex items-center justify-center text-[#143627] cursor-pointer shrink-0"
            >
              <Menu className="w-4 h-4" />
            </button>

            <Link href={`/${slug}`} className="flex items-center gap-3 group min-w-0">
              {config.logoImg && isValidFreshImageSrc(config.logoImg) ? (
                <img
                  src={config.logoImg}
                  alt={storeName}
                  className="w-9 h-9 object-cover border border-[#143627] shrink-0"
                />
              ) : (
                <span className="w-9 h-9 bg-[#143627] text-[#C6E853] border border-[#143627] flex items-center justify-center vm-serif text-2xl group-hover:bg-[#E84A27] group-hover:text-[#FAF7F0] transition-colors shrink-0">
                  {storeName.slice(0, 1).toUpperCase()}
                </span>
              )}
              <div className="leading-none min-w-0">
                <span className="block font-bold tracking-[0.14em] text-xs sm:text-sm uppercase text-[#143627] truncate max-w-[140px] sm:max-w-[220px]">
                  {storeName}
                </span>
                <span className="block vm-mono text-[9px] tracking-[0.18em] text-[#56635B] uppercase mt-0.5 truncate">
                  FRESH DAILY GROCER
                </span>
              </div>
            </Link>
          </div>

          {/* Center Nav Links */}
          <nav className="hidden lg:flex items-center gap-7 vm-mono text-xs uppercase tracking-[0.15em]">
            <Link
              href={`/${slug}`}
              className={`transition-colors ${
                pathname === `/${slug}`
                  ? "text-[#E84A27] font-bold border-b-2 border-[#E84A27] pb-0.5"
                  : "hover:text-[#E84A27]"
              }`}
            >
              Home
            </Link>
            <Link
              href={`/${slug}/products`}
              className={`transition-colors ${
                isProducts
                  ? "text-[#E84A27] font-bold border-b-2 border-[#E84A27] pb-0.5"
                  : "text-[#E84A27] font-bold hover:opacity-80"
              }`}
            >
              Shop All Aisles ↗
            </Link>
            <Link href={`/${slug}/about`} className="hover:text-[#E84A27] transition-colors">
              About
            </Link>
            <Link href={`/${slug}/contact`} className="hover:text-[#E84A27] transition-colors">
              Visit &amp; Contact
            </Link>
            {merchantIsPremium && (
              <Link
                href={`/${slug}/live`}
                className="hover:text-[#E84A27] transition-colors inline-flex items-center gap-1.5"
              >
                {hasActiveLiveStream && (
                  <span className="w-2 h-2 rounded-full bg-[#E84A27] animate-ping" />
                )}
                <span>Live</span>
              </Link>
            )}
          </nav>

          {/* Right Actions */}
          <div className="flex items-center gap-2 sm:gap-2.5 shrink-0">
            {/* Account */}
            {customer ? (
              <div className="hidden sm:flex items-center gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setOrdersOpen(true);
                    fetchMyOrdersList();
                  }}
                  className="border border-[#143627] bg-[#EFECE2] hover:bg-[#C6E853] px-3 py-2 vm-mono text-[10px] uppercase tracking-wider font-semibold transition-colors cursor-pointer inline-flex items-center gap-1.5"
                >
                  <Package className="w-3.5 h-3.5" />
                  <span className="hidden xl:inline">Orders</span>
                </button>
                <button
                  type="button"
                  onClick={handleSignOut}
                  title={`Sign out (${customer.name})`}
                  className="border border-[#143627] px-2.5 py-2 hover:bg-[#E84A27] hover:text-[#FAF7F0] transition-colors cursor-pointer"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            ) : (
              <button
                type="button"
                onClick={() => {
                  setAuthMode("login");
                  setAuthOpen(true);
                }}
                className="hidden sm:inline-flex items-center gap-1.5 border border-[#143627] px-3 py-2 vm-mono text-[10px] uppercase tracking-[0.14em] hover:bg-[#EFECE2] transition-colors cursor-pointer"
              >
                <User className="w-3.5 h-3.5" />
                <span className="hidden xl:inline">Account</span>
              </button>
            )}

            {/* Pantry List (Wishlist) */}
            <button
              type="button"
              onClick={() => setWishlistOpen(true)}
              aria-label="Open saved pantry list"
              className="inline-flex items-center gap-1.5 border border-[#143627] px-3 py-2 vm-mono text-[10px] sm:text-[11px] uppercase tracking-[0.12em] hover:bg-[#C6E853] transition-colors cursor-pointer"
            >
              <Heart
                className={`w-3.5 h-3.5 ${
                  wishlist.length > 0 ? "fill-[#E84A27] text-[#E84A27]" : "text-[#143627]"
                }`}
              />
              <span className="hidden sm:inline">List</span>
              {wishlist.length > 0 && (
                <span className="bg-[#E84A27] text-[#FAF7F0] px-1.5 py-0.5 text-[9px] font-bold">
                  {String(wishlist.length).padStart(2, "0")}
                </span>
              )}
            </button>

            {/* Basket / WhatsApp Button */}
            {showPrices || cartCount > 0 ? (
              <button
                type="button"
                onClick={() => setCartOpen(true)}
                className="inline-flex items-center gap-2 bg-[#143627] text-[#FAF7F0] hover:bg-[#E84A27] border border-[#143627] px-3.5 sm:px-4 py-2 vm-mono text-[10px] sm:text-[11px] uppercase tracking-[0.14em] transition-colors cursor-pointer"
              >
                <span>Basket</span>
                <span className="bg-[#C6E853] text-[#143627] px-1.5 py-0.5 text-[10px] font-bold">
                  {String(cartCount).padStart(2, "0")}
                </span>
              </button>
            ) : effectivePhone ? (
              <a
                href={buildWhatsAppInquiryUrl(effectivePhone, "an order", storeName)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-2 bg-[#143627] text-[#C6E853] hover:bg-[#E84A27] hover:text-[#FAF7F0] border border-[#143627] px-3.5 py-2 vm-mono text-[10px] sm:text-[11px] font-bold uppercase tracking-[0.14em] transition-colors"
              >
                <MessageCircle className="w-3.5 h-3.5" />
                <span className="hidden sm:inline">Order</span>
              </a>
            ) : null}
          </div>
        </div>
      </header>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div
            className="fixed inset-0 bg-[#143627]/60"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div className="relative z-10 w-4/5 max-w-xs h-full bg-[#FAF7F0] border-r-2 border-[#143627] flex flex-col justify-between p-5 overflow-y-auto">
            <div className="space-y-5">
              <div className="flex items-center justify-between pb-4 border-b-2 border-[#143627]">
                <span className="vm-serif text-2xl text-[#143627] truncate">{storeName}</span>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 border border-[#143627] flex items-center justify-center hover:bg-[#E84A27] hover:text-[#FAF7F0] cursor-pointer"
                >
                  <X className="w-4 h-4" />
                </button>
              </div>

              <div className="space-y-2 vm-mono text-xs uppercase tracking-widest">
                <Link
                  href={`/${slug}`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 border-b border-[#D4CFC2] hover:text-[#E84A27]"
                >
                  Home
                </Link>
                <Link
                  href={`/${slug}/products`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 border-b border-[#D4CFC2] text-[#E84A27] font-bold"
                >
                  Shop All Aisles ({products.length}) ↗
                </Link>
                <Link
                  href={`/${slug}/about`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 border-b border-[#D4CFC2] hover:text-[#E84A27]"
                >
                  About
                </Link>
                <Link
                  href={`/${slug}/contact`}
                  onClick={() => setMobileMenuOpen(false)}
                  className="block py-2 border-b border-[#D4CFC2] hover:text-[#E84A27]"
                >
                  Visit &amp; Contact
                </Link>
              </div>

              {categories.length > 0 && (
                <div className="space-y-1.5">
                  <p className="vm-mono text-[10px] font-bold uppercase tracking-widest text-[#56635B]">
                    AISLES
                  </p>
                  <div className="flex flex-wrap gap-1.5">
                    {categories.map((cat) => (
                      <Link
                        key={cat._id}
                        href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                        onClick={() => setMobileMenuOpen(false)}
                        className="px-2.5 py-1 border border-[#143627] bg-[#EFECE2] hover:bg-[#C6E853] vm-mono text-[10px] uppercase"
                      >
                        {cat.name}
                      </Link>
                    ))}
                  </div>
                </div>
              )}

              <div className="space-y-2 pt-2">
                {customer ? (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setOrdersOpen(true);
                      fetchMyOrdersList();
                    }}
                    className="w-full py-2.5 bg-[#143627] text-[#C6E853] vm-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    My Orders
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={() => {
                      setMobileMenuOpen(false);
                      setAuthMode("login");
                      setAuthOpen(true);
                    }}
                    className="w-full py-2.5 bg-[#143627] text-[#FAF7F0] vm-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                  >
                    Log In / Register
                  </button>
                )}
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setInstallModalOpen(true);
                  }}
                  className="w-full py-2.5 border-2 border-[#143627] bg-[#C6E853] text-[#143627] vm-mono text-xs font-bold uppercase tracking-wider cursor-pointer"
                >
                  Install Store App
                </button>
              </div>
            </div>

            <div className="pt-4 mt-4 border-t border-[#D4CFC2] text-xs text-[#56635B] space-y-2">
              {cleanAddress && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 hover:text-[#143627] underline"
                >
                  <MapPin className="w-3.5 h-3.5 text-[#E84A27] shrink-0 mt-0.5" />
                  <span>{cleanAddress}</span>
                </a>
              )}
              {effectivePhone && (
                <p className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-[#143627] shrink-0" />
                  <span>{effectivePhone}</span>
                </p>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Main Content */}
      <main className="flex-1">{children}</main>

      {/* Bold Deep-Forest Supermarket Footer */}
      <footer className="bg-[#143627] text-[#FAF7F0] border-t-2 border-[#143627]">
        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-14 md:py-18 grid grid-cols-1 md:grid-cols-12 gap-10 border-b border-[#254F3B]">
          <div className="md:col-span-5 space-y-4">
            <div className="inline-flex items-center gap-2 bg-[#C6E853] text-[#143627] px-3 py-1 vm-mono text-[10px] font-bold uppercase tracking-[0.2em]">
              <span>✦ {storeName.toUpperCase()} MARKET</span>
            </div>
            <h3 className="vm-serif text-4xl md:text-5xl leading-tight text-[#FAF7F0]">
              Authentic groceries, stocked fresh for your kitchen.
            </h3>
            <p className="text-sm text-[#FAF7F0]/75 max-w-md leading-relaxed">
              {config.heroSubtitle ||
                `Shop everyday staples, spices, produce, and trusted pantry brands from ${storeName}.`}
            </p>
          </div>

          <div className="md:col-span-2 md:col-start-7">
            <p className="vm-mono text-[10px] uppercase tracking-[0.2em] text-[#C6E853] mb-4">
              AISLES
            </p>
            <ul className="space-y-2.5 text-sm text-[#FAF7F0]/85">
              <li>
                <Link href={`/${slug}/products`} className="hover:text-[#C6E853] transition-colors">
                  All Groceries
                </Link>
              </li>
              {categories.slice(0, 5).map((cat) => (
                <li key={cat._id}>
                  <Link
                    href={`/${slug}/products?category=${encodeURIComponent(cat._id)}`}
                    className="hover:text-[#C6E853] transition-colors block truncate"
                  >
                    {cat.name}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="vm-mono text-[10px] uppercase tracking-[0.2em] text-[#C6E853] mb-4">
              EXPLORE
            </p>
            <ul className="space-y-2.5 text-sm text-[#FAF7F0]/85">
              <li>
                <Link href={`/${slug}`} className="hover:text-[#C6E853] transition-colors">
                  Market Home
                </Link>
              </li>
              <li>
                <Link href={`/${slug}/about`} className="hover:text-[#C6E853] transition-colors">
                  Our Story
                </Link>
              </li>
              <li>
                <Link href={`/${slug}/contact`} className="hover:text-[#C6E853] transition-colors">
                  Visit &amp; Contact
                </Link>
              </li>
              <li>
                <button
                  type="button"
                  onClick={() => setWishlistOpen(true)}
                  className="hover:text-[#C6E853] transition-colors cursor-pointer"
                >
                  Saved Pantry List ({wishlist.length})
                </button>
              </li>
            </ul>
          </div>

          <div className="md:col-span-2">
            <p className="vm-mono text-[10px] uppercase tracking-[0.2em] text-[#C6E853] mb-4">
              FLAGSHIP STORE
            </p>
            <div className="text-sm text-[#FAF7F0]/85 space-y-2.5 leading-relaxed">
              {cleanAddress && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="block hover:text-[#C6E853] underline decoration-[#C6E853]/50 underline-offset-4 transition-colors"
                >
                  {cleanAddress}
                </a>
              )}
              {effectivePhone && (
                <a
                  href={`tel:${effectivePhone}`}
                  className="vm-mono text-xs text-[#C6E853] block hover:underline"
                >
                  {effectivePhone}
                </a>
              )}
              {paymentSettings?.email && (
                <a
                  href={`mailto:${paymentSettings.email}`}
                  className="vm-mono text-xs text-[#FAF7F0]/75 block truncate hover:text-[#C6E853]"
                >
                  {paymentSettings.email}
                </a>
              )}
            </div>
          </div>
        </div>

        <div className="max-w-[1440px] mx-auto px-5 md:px-10 py-8 flex flex-col md:flex-row items-center justify-between gap-4">
          <p className="vm-serif text-4xl sm:text-6xl md:text-7xl tracking-tight text-[#C6E853] select-none uppercase">
            {storeName}
          </p>
          <p className="vm-mono text-[11px] uppercase tracking-[0.18em] text-[#FAF7F0]/65 text-center md:text-right">
            © {new Date().getFullYear()} {storeName.toUpperCase()} — POWERED BY MY247.SHOP
          </p>
        </div>
      </footer>

      {/* Saved Pantry List (Wishlist) Modal */}
      {wishlistOpen && (
        <div className="fixed inset-0 z-[70] flex items-center justify-center p-4 sm:p-6">
          <div
            onClick={() => setWishlistOpen(false)}
            className="absolute inset-0 bg-[#143627]/60"
          />
          <div className="relative bg-[#FAF7F0] border-2 border-[#143627] max-w-lg w-full z-10 max-h-[85vh] flex flex-col vm-hard-shadow">
            <div className="px-6 py-4 bg-[#143627] text-[#FAF7F0] flex items-center justify-between">
              <div className="flex items-center gap-3">
                <span className="w-2.5 h-2.5 bg-[#C6E853]" />
                <h3 className="vm-mono text-xs uppercase tracking-[0.2em] font-bold">
                  Saved Pantry List ({wishlistedProducts.length})
                </h3>
              </div>
              <button
                type="button"
                onClick={() => setWishlistOpen(false)}
                className="vm-mono text-xs uppercase hover:text-[#C6E853] cursor-pointer"
              >
                Close [✕]
              </button>
            </div>

            <div className="p-5 overflow-y-auto divide-y divide-[#D4CFC2] flex-1">
              {wishlistedProducts.length === 0 ? (
                <div className="py-10 text-center space-y-2">
                  <Heart className="w-9 h-9 text-[#D4CFC2] mx-auto" />
                  <p className="vm-serif text-2xl text-[#143627]">Your pantry list is empty.</p>
                  <p className="vm-mono text-[11px] text-[#56635B]">
                    Tap the heart on any item to save it for quick reordering.
                  </p>
                </div>
              ) : (
                wishlistedProducts.map((item) => {
                  const isChat = !showPrices || !item.price || item.price === 0;
                  return (
                    <div key={item._id} className="py-3 flex items-center gap-3">
                      <img
                        src={verdeImgUrl(item.img)}
                        alt={item.name}
                        onClick={() => {
                          setWishlistOpen(false);
                          setSelectedProductForDetails(item);
                        }}
                        className="w-14 h-14 border border-[#143627] object-cover bg-[#EFECE2] shrink-0 cursor-pointer"
                      />
                      <div className="flex-1 min-w-0">
                        <p
                          onClick={() => {
                            setWishlistOpen(false);
                            setSelectedProductForDetails(item);
                          }}
                          className="vm-serif text-xl text-[#143627] truncate cursor-pointer hover:text-[#E84A27]"
                        >
                          {item.name}
                        </p>
                        <p className="vm-mono text-xs font-bold text-[#56635B]">
                          {isChat
                            ? "CHAT FOR PRICE"
                            : `${currencySymbol}${item.price.toFixed(2)}`}
                        </p>
                      </div>
                      <div className="flex items-center gap-1.5 shrink-0">
                        {isChat ? (
                          <a
                            href={buildWhatsAppInquiryUrl(effectivePhone, item.name, storeName)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="px-3 py-1.5 border border-[#143627] bg-[#C6E853] text-[#143627] vm-mono text-[10px] font-bold uppercase inline-flex items-center gap-1"
                          >
                            <MessageCircle className="w-3 h-3" /> Chat
                          </a>
                        ) : (
                          <button
                            type="button"
                            onClick={() => addToCart(item, 1)}
                            className="px-3 py-1.5 border border-[#143627] bg-[#143627] text-[#C6E853] vm-mono text-[10px] font-bold uppercase inline-flex items-center gap-1 cursor-pointer"
                          >
                            <Plus className="w-3 h-3" /> Add
                          </button>
                        )}
                        <button
                          type="button"
                          onClick={() => toggleWishlist(item._id)}
                          aria-label="Remove item"
                          className="w-8 h-8 border border-[#143627] text-[#56635B] hover:bg-[#E84A27] hover:text-[#FAF7F0] flex items-center justify-center cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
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
