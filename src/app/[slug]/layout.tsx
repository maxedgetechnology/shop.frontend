"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { useParams, usePathname, useRouter } from "next/navigation";
import Link from "next/link";
import {
  ShoppingBag, User, LogOut, Phone, MapPin, Mail, X, Plus, Minus, Check,
  CornerDownRight, Copy, Landmark, CreditCard, Truck, MessageSquare, Star, Lock, Menu,
  Download
} from "lucide-react";
import { StorefrontProvider, useStorefront, palettes } from "./StorefrontContext";
import GoogleLoginButton from "../../components/GoogleLoginButton";
import StorefrontInstallPrompt from "./StorefrontInstallPrompt";
import FreshMarketLayout from "./templates/fresh-market/FreshMarketLayout";
import VerdeMarketLayout from "./templates/verde-market/VerdeMarketLayout";
import ComingSoonScreen from "../../components/ComingSoonScreen";
import { getGoogleMapsDirectionsUrl } from "@/lib/maps";

interface LayoutContentProps {
  children: React.ReactNode;
}

const isValidImageSrc = (src?: string): boolean => {
  if (!src) return false;
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:image/") || src.startsWith("/");
};

const LayoutContent: React.FC<LayoutContentProps> = ({ children }) => {
  const {
    slug,
    config,
    paymentSettings,
    cart,
    cartOpen,
    setCartOpen,
    authOpen,
    setAuthOpen,
    authMode,
    setAuthMode,
    authName,
    setAuthName,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPhone,
    setAuthPhone,
    authAddress,
    setAuthAddress,
    authDob,
    setAuthDob,
    authError,
    authLoading,
    handleAuthSubmit,
    handleGoogleLogin,
    handleSignOut,
    customer,
    checkoutOpen,
    setCheckoutOpen,
    deliveryAddress,
    setDeliveryAddress,
    deliveryPhone,
    setDeliveryPhone,
    deliveryNote,
    setDeliveryNote,
    paymentMethod,
    setPaymentMethod,
    copiedBank,
    setCopiedBank,
    checkoutLoading,
    orderPlacedNum,
    setOrderPlacedNum,
    handleCheckoutSubmit,
    cartCount,
    cartTotal,
    finalTotal,
    deliveryFee,
    totalDiscount,
    appliedCoupon,
    couponCode,
    setCouponCode,
    couponError,
    couponSuccess,
    handleApplyCoupon,
    handleRemoveCoupon,
    addToCart,
    removeFromCart,
    selectedTheme,
    loading,
    error,
    reviewModalOpen,
    setReviewModalOpen,
    reviewRating,
    setReviewRating,
    reviewName,
    setReviewName,
    reviewEmail,
    setReviewEmail,
    reviewComment,
    setReviewComment,
    reviewSubmitting,
    reviewMessage,
    reviewError,
    handleReviewSubmit,
    ordersOpen,
    setOrdersOpen,
    myOrders,
    ordersLoading,
    fetchMyOrdersList,
    hasFreeDelivery,
    bestAutoPromo,
    maxAutoDiscount,
    couponDiscount,
    STANDARD_DELIVERY_FEE,
    currencySymbol,
    merchantIsPremium,
    flashDeals,
    showWelcomeOffer,
    showWinBack,
    showBirthdayBanner,
    showAbandonedCartReminder,
    dismissWelcomeOffer,
    dismissWinBack,
    dismissBirthdayBanner,
    dismissAbandonedCart,
    categories,
    products,
    bundleDiscount,
    selectedProductForDetails,
    setSelectedProductForDetails,
    showPrices,
    chatPhone,
    installModalOpen,
    setInstallModalOpen,
  } = useStorefront();

  const pathname = usePathname();
  const router = useRouter();

  const [detailQty, setDetailQty] = useState(1);
  useEffect(() => {
    if (selectedProductForDetails) {
      setDetailQty(1);
    }
  }, [selectedProductForDetails]);

  // Dynamic Smart Upselling suggestions based on merchant product categories (Premium only)
  const categoriesInCart = new Set(cart.map(item => item.categoryId));
  const upsellCategories = merchantIsPremium ? categories.filter(cat => {
    const hasProducts = products.some(p => p.categoryId === cat._id);
    const notInCart = !categoriesInCart.has(cat._id);
    return hasProducts && notInCart;
  }) : [];

  const upsellSuggestions = upsellCategories.slice(0, 2).map(cat => {
    const product = products.find(p => p.categoryId === cat._id);
    return {
      categoryName: cat.name,
      product: product
    };
  }).filter(item => item.product !== undefined) as { categoryName: string; product: any }[];

  // Scroll tracking for header style
  const [scrolled, setScrolled] = useState(false);
  const [copiedRef, setCopiedRef] = useState(false);
  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Live stream status tracker for header indicator
  const [hasActiveLiveStream, setHasActiveLiveStream] = useState(false);

  useEffect(() => {
    if (!config?.userId) return;
    const checkLiveStream = async () => {
      try {
        const res = await fetch(apiUrl(`/live-stream/public?userId=${config.userId}`));
        if (res.ok) {
          const activeStreams = await res.json();
          const isLive = activeStreams.some((stream: any) => stream.status === "live");
          setHasActiveLiveStream(isLive);
        }
      } catch (e) {
        console.error("Failed to check active live streams", e);
      }
    };
    checkLiveStream();
    const id = setInterval(checkLiveStream, 30000);
    return () => clearInterval(id);
  }, [config?.userId]);

  // Mobile menu open state (must be declared before any conditional returns)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  useEffect(() => {
    setMobileMenuOpen(false);
  }, [pathname]);

  // Dynamic client-side PWA manifest sync for the current merchant slug (must be before conditional returns)
  useEffect(() => {
    if (typeof document !== "undefined" && slug) {
      let link = document.querySelector('link[rel="manifest"]') as HTMLLinkElement;
      if (link) {
        link.href = `/api/manifest/${slug}`;
      } else {
        link = document.createElement("link");
        link.rel = "manifest";
        link.href = `/api/manifest/${slug}`;
        document.head.appendChild(link);
      }
    }
  }, [slug]);

  if (loading) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center font-sans text-[#1A3B32]">
        <div className="space-y-4 text-center">
          <div className="w-10 h-10 border-4 border-[#1A3B32] border-t-transparent rounded-full animate-spin mx-auto"></div>
          <p className="text-xs font-bold uppercase tracking-wider opacity-60">Loading Store...</p>
        </div>
      </div>
    );
  }

  if (error || !config) {
    return (
      <div className="min-h-screen bg-[#FAF9F5] flex items-center justify-center font-sans text-red-700">
        <div className="text-center space-y-2">
          <h2 className="text-2xl font-serif font-bold">Store Setup Error</h2>
          <p className="text-sm opacity-80">{error || "Store metadata not found."}</p>
        </div>
      </div>
    );
  }

  const storeName = paymentSettings?.businessName || config.metaTitle?.split("|")[0]?.trim() || config.slug || "My Store";

  if (config.comingSoon) {
    const comingSoonBrandName =
      (paymentSettings?.businessName && paymentSettings.businessName !== "My 247Shop"
        ? paymentSettings.businessName
        : "") ||
      config.heroTitle ||
      config.metaTitle?.split("|")[0]?.trim() ||
      config.slug ||
      "My Store";

    return (
      <ComingSoonScreen
        storeName={comingSoonBrandName}
        logoImg={config.logoImg}
        coverImg={config.coverImg}
        message={config.comingSoonMessage}
        phone={paymentSettings?.chatToBuyPhone || paymentSettings?.phone}
        email={paymentSettings?.email}
        address={paymentSettings?.address}
      />
    );
  }

  const isLinkActive = (path: string) => {
    if (path === "") return pathname === `/${slug}`;
    if (path === "gallery") return pathname === `/${slug}/gallery` || pathname === `/${slug}/galley`;
    return pathname === `/${slug}/${path}`;
  };

  const navItems = [
    { label: "Home", path: "" },
    { label: "Products", path: "products" },
    { label: "Gallery", path: "gallery" },
    { label: "About", path: "about" },
    { label: "Contact", path: "contact" },
    { label: "Live Shopping", path: "live", isLive: true }
  ].filter(item => !item.isLive || merchantIsPremium);

  let selectedFont = config.fontFamily || "Playfair Display";
  if (config.themeType === "fashion" && !config.fontFamily) {
    selectedFont = "Outfit";
  } else if (config.themeType === "minimal" && !config.fontFamily) {
    selectedFont = "Inter";
  }

  const isFreshMarket = config.template === "fresh-market";
  const isVerdeMarket = config.template === "verde-market";
  const isCustomTemplate = isFreshMarket || isVerdeMarket;

  return (
    <div
      style={
        isCustomTemplate
          ? undefined
          : {
              backgroundColor: selectedTheme.bg,
              color: selectedTheme.textForest,
              fontFamily: `${selectedFont}, sans-serif`,
            }
      }
      className={
        isCustomTemplate
          ? "min-h-screen flex flex-col"
          : "min-h-screen flex flex-col font-sans selection:bg-[#EAA542] selection:text-white transition-colors duration-300"
      }
    >
      {/* Dynamic Font Loader Link (Default template) */}
      {!isCustomTemplate && (
        <link
          rel="stylesheet"
          href={`https://fonts.googleapis.com/css2?family=${selectedFont.replace(" ", "+")}:wght@300;400;500;600;700&display=swap`}
        />
      )}

      {/* Dynamic Merchant PWA Manifest & Apple Touch meta tags */}
      <link rel="manifest" href={`/api/manifest/${slug}`} />
      <meta name="mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-capable" content="yes" />
      <meta name="apple-mobile-web-app-status-bar-style" content="default" />
      <meta name="apple-mobile-web-app-title" content={storeName} />
      <link rel="apple-touch-icon" href={config.logoImg || "/my247shop-logo.png"} />

      {/* Dynamic Style Overrides for Custom Primary Color & Border Radius (Default template only) */}
      {!isCustomTemplate && (
      <style>{`
        ${config.borderRadius === 'none' ? `
          .rounded-3xl, .rounded-2xl, .rounded-xl, .rounded-lg, .rounded-md, .rounded-full, .rounded-\\[2\\.5rem\\], .rounded-\\[2rem\\], .rounded-full {
            border-radius: 0px !important;
          }
        ` : config.borderRadius === 'pill' ? `
          .rounded-3xl, .rounded-\\[2\\.5rem\\], .rounded-\\[2rem\\] {
            border-radius: 9999px !important;
          }
          .rounded-2xl {
            border-radius: 32px !important;
          }
          .rounded-xl {
            border-radius: 20px !important;
          }
          .rounded-lg {
            border-radius: 12px !important;
          }
        ` : ''}

        ${config.primaryColor ? `
          .text-forest, .text-\\[\\#1A3B32\\], .text-\\[\\#1b4235\\], .text-emerald-600 {
            color: ${config.primaryColor} !important;
          }
          .bg-forest, .bg-\\[\\#1A3B32\\], .bg-\\[\\#1b4235\\], .bg-emerald-600 {
            background-color: ${config.primaryColor} !important;
          }
          .border-forest, .border-\\[\\#1A3B32\\], .border-\\[\\#1b4235\\], .border-emerald-600 {
            border-color: ${config.primaryColor} !important;
          }
        ` : ''}

        ${config.backgroundColor ? `
          body, .min-h-screen, .bg-\\[\\#FAF9F5\\], .bg-\\[\\#FFFBF5\\], .bg-\\[\\#0F172A\\] {
            background-color: ${config.backgroundColor} !important;
          }
        ` : ''}
      `}</style>
      )}

      {/* ═══ PREMIUM CAMPAIGN BANNERS ═══ */}

      {/* Flash Deal Countdown Banner */}
      {merchantIsPremium && flashDeals.length > 0 && (() => {
        const deal = flashDeals[0];
        const endsAt = new Date(deal.endsAt).getTime();
        const now = Date.now();
        const diff = Math.max(0, endsAt - now);
        const hours = Math.floor(diff / (1000 * 60 * 60));
        const minutes = Math.floor((diff % (1000 * 60 * 60)) / (1000 * 60));
        return (
          <div style={{ background: `linear-gradient(135deg, ${selectedTheme.accent}, #E74C3C)` }} className="relative z-50 text-white px-4 py-3 flex items-center justify-center gap-3 text-xs font-bold shadow-lg">
            <span className="animate-pulse text-lg">⚡</span>
            <span className="uppercase tracking-wider">{deal.title}</span>
            <span className="bg-white/20 backdrop-blur-sm px-2.5 py-1 rounded-full text-[10px] font-extrabold">
              {deal.discountValue.includes("%") ? deal.discountValue : `${currencySymbol}${deal.discountValue}`} OFF
            </span>
            <span className="bg-black/20 px-2.5 py-1 rounded-full text-[10px] font-mono">
              {hours}h {minutes}m left
            </span>
            {deal.couponCode && (
              <span className="border border-white/40 px-2 py-0.5 rounded text-[10px] font-mono tracking-widest">
                Code: {deal.couponCode}
              </span>
            )}
          </div>
        );
      })()}

      {/* Welcome Offer Popup */}
      {showWelcomeOffer && (
        <div className="fixed inset-0 z-[60] bg-black/50 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="border rounded-3xl p-8 max-w-md w-full shadow-2xl space-y-5 relative">
            <button onClick={dismissWelcomeOffer} className="absolute top-4 right-4 w-8 h-8 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-lg cursor-pointer transition-colors">×</button>
            <div className="text-center space-y-3">
              <div className="text-5xl">🎁</div>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">Welcome!</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                Thanks for joining us! As a special welcome, enjoy <strong className="font-extrabold">10% off</strong> your first order.
              </p>
              <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="inline-block px-6 py-2.5 rounded-xl text-sm font-mono font-extrabold tracking-widest border border-dashed" onClick={() => { navigator.clipboard.writeText("WELCOME10"); }}>
                WELCOME10
              </div>
              <p style={{ color: selectedTheme.textMuted }} className="text-[10px]">Tap the code to copy · Apply at checkout</p>
            </div>
            <button onClick={dismissWelcomeOffer} style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }} className="w-full py-3 rounded-xl text-xs font-bold uppercase tracking-wider hover:opacity-90 transition-all cursor-pointer shadow-sm">
              Start Shopping 🛍️
            </button>
          </div>
        </div>
      )}

      {/* Win-back Banner */}
      {showWinBack && (
        <div style={{ backgroundColor: selectedTheme.accent + "15", borderColor: selectedTheme.accent + "30" }} className="relative z-50 border-b px-4 py-3 flex items-center justify-center gap-3">
          <span className="text-lg">💛</span>
          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">We miss you! Come back and get <strong>15% off</strong> with code <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-[10px]">MISSYOU15</span></span>
          <button onClick={dismissWinBack} className="ml-2 w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer transition-colors">×</button>
        </div>
      )}

      {/* Birthday Banner */}
      {showBirthdayBanner && (
        <div style={{ background: `linear-gradient(135deg, #FF6B9D20, #C44BFF20)`, borderColor: "#FF6B9D30" }} className="relative z-50 border-b px-4 py-3 flex items-center justify-center gap-3">
          <span className="text-lg animate-bounce">🎂</span>
          <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">Happy Birthday! 🎈 Treat yourself today with <strong>20% off</strong> — code <span className="font-mono bg-white/60 px-1.5 py-0.5 rounded text-[10px]">HBD20</span></span>
          <button onClick={dismissBirthdayBanner} className="ml-2 w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer transition-colors">×</button>
        </div>
      )}

      {/* Abandoned Cart Reminder (bottom toast) */}
      {showAbandonedCartReminder && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-[55] animate-slide-up">
          <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="border rounded-2xl px-6 py-4 shadow-2xl flex items-center gap-4 max-w-md">
            <span className="text-3xl">🛒</span>
            <div className="flex-1">
              <p style={{ color: selectedTheme.textForest }} className="text-xs font-bold">You left items in your cart!</p>
              <p style={{ color: selectedTheme.textMuted }} className="text-[10px] mt-0.5">Complete your order now — use code <span className="font-mono font-bold">FINISH5</span> for 5% off.</p>
            </div>
            <button onClick={dismissAbandonedCart} className="w-6 h-6 rounded-full bg-black/5 hover:bg-black/10 flex items-center justify-center text-xs cursor-pointer shrink-0">×</button>
          </div>
        </div>
      )}

      {isFreshMarket ? (
        <FreshMarketLayout hasActiveLiveStream={hasActiveLiveStream}>
          {children}
        </FreshMarketLayout>
      ) : isVerdeMarket ? (
        <VerdeMarketLayout hasActiveLiveStream={hasActiveLiveStream}>
          {children}
        </VerdeMarketLayout>
      ) : (
      <>
      {/* --- HEADER --- */}
      <header
        style={{
          backgroundColor: scrolled ? selectedTheme.headerBg : "transparent",
          borderColor: scrolled ? selectedTheme.border : "transparent"
        }}
        className={`fixed top-0 left-0 right-0 z-40 transition-all duration-300 border-b px-4 sm:px-6 md:px-16 py-3 sm:py-4 flex items-center justify-between ${scrolled ? "shadow-sm backdrop-blur-md" : ""
          }`}
      >
        <div className="flex items-center gap-2 sm:gap-3 min-w-0">
          {/* Mobile Navigation Toggle */}
          <button
            type="button"
            onClick={() => setMobileMenuOpen(true)}
            className="md:hidden p-1.5 -ml-1 rounded-lg hover:bg-black/5 transition-colors cursor-pointer shrink-0"
            aria-label="Open navigation menu"
            style={{ color: selectedTheme.textForest }}
          >
            <Menu className="w-5 h-5" />
          </button>

          <Link href={`/${slug}`} className="flex items-center gap-2 sm:gap-3 min-w-0 hover:opacity-90 transition-opacity">
            {config.logoImg ? (
              isValidImageSrc(config.logoImg) ? (
                <img src={config.logoImg} alt="Logo" className="w-8 h-8 sm:w-9 sm:h-9 rounded-full object-cover border border-[#E1DDD0] shrink-0" />
              ) : (
                <div
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-serif text-base sm:text-lg font-bold border border-[#E1DDD0] shrink-0"
                >
                  {config.logoImg}
                </div>
              )
            ) : (
              <div
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className="w-8 h-8 sm:w-9 sm:h-9 rounded-full flex items-center justify-center font-serif text-xs sm:text-sm font-bold shrink-0"
              >
                {storeName.slice(0, 1)}
              </div>
            )}
            <span style={{ color: selectedTheme.textForest }} className="font-serif text-base sm:text-lg md:text-xl font-bold tracking-tight truncate max-w-[130px] xs:max-w-[180px] sm:max-w-[260px] md:max-w-none">
              {storeName}
            </span>
          </Link>
        </div>

        <nav className="hidden md:flex items-center gap-8 font-medium text-sm">
          {navItems.map((item) => (
            <Link
              key={item.label}
              href={`/${slug}/${item.path}`}
              style={{
                color: isLinkActive(item.path)
                  ? selectedTheme.accent
                  : `${selectedTheme.textForest}CC`
              }}
              className="hover:opacity-100 transition-opacity font-semibold relative py-1 flex items-center gap-1.5"
            >
              {item.label}
              {item.isLive && hasActiveLiveStream && (
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                </span>
              )}
              {isLinkActive(item.path) && (
                <span
                  style={{ backgroundColor: selectedTheme.accent }}
                  className="absolute bottom-0 left-0 right-0 h-0.5 rounded-full"
                />
              )}
            </Link>
          ))}

          {/* Prominent Install App button in desktop nav menu */}
          <button
            type="button"
            onClick={() => setInstallModalOpen(true)}
            style={{
              backgroundColor: selectedTheme.buttonBg,
              color: selectedTheme.buttonText,
            }}
            className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-full text-xs font-bold uppercase tracking-wider hover:opacity-90 active:scale-95 transition-all shadow-xs cursor-pointer ml-1 shrink-0"
            title={`Install ${storeName} App`}
          >
            <Download className="w-3.5 h-3.5" />
            <span>Install App</span>
          </button>
        </nav>

        <div className="flex items-center gap-2 sm:gap-4 shrink-0">
          {customer ? (
            <div className="flex items-center gap-1.5 sm:gap-2">
              {(customer.loyaltyPoints > 0 || customer.walletBalance > 0) && (
                <div
                  style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                  className="hidden lg:flex items-center gap-2.5 px-3 py-1.5 rounded-full border shadow-xs text-[10px] font-bold"
                >
                  {customer.loyaltyPoints > 0 && (
                    <span className="text-amber-500 flex items-center gap-0.5" title="Accumulated loyalty points">
                      ⭐ {customer.loyaltyPoints} pts
                    </span>
                  )}
                  {customer.loyaltyPoints > 0 && customer.walletBalance > 0 && (
                    <span className="w-px h-3 bg-gray-300" />
                  )}
                  {customer.walletBalance > 0 && (
                    <span className="text-emerald-600" title="Store wallet cashback balance">
                      💳 {currencySymbol}{customer.walletBalance.toFixed(2)}
                    </span>
                  )}
                </div>
              )}
              <button
                onClick={() => { setOrdersOpen(true); fetchMyOrdersList(); }}
                style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest, borderColor: selectedTheme.border }}
                className="hidden sm:flex text-xs font-bold hover:opacity-85 transition-opacity cursor-pointer items-center gap-1.5 px-3 py-1.5 rounded-full border shadow-sm"
              >
                📦 My Orders
              </button>
              <div
                style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                className="flex items-center gap-1.5 sm:gap-2 px-2.5 sm:px-3.5 py-1.5 rounded-full border text-xs"
              >
                <User style={{ color: selectedTheme.textForest }} className="w-3.5 h-3.5 sm:w-4 sm:h-4 shrink-0" />
                <span className="hidden sm:inline font-semibold max-w-[70px] sm:max-w-[90px] truncate">{customer.name}</span>
                <button
                  onClick={handleSignOut}
                  title="Sign Out"
                  className="text-[#7A8A85] hover:text-red-500 cursor-pointer ml-0.5 sm:ml-1"
                >
                  <LogOut className="w-3.5 h-3.5" />
                </button>
              </div>
            </div>
          ) : (
            <button
              onClick={() => { setAuthMode("login"); setAuthOpen(true); }}
              style={{ color: selectedTheme.textForest }}
              className="text-xs font-bold hover:opacity-75 transition-opacity cursor-pointer flex items-center gap-1.5 px-2 py-1"
            >
              <User className="w-4 h-4" /> <span className="hidden sm:inline">Log In</span>
            </button>
          )}

          {/* Always visible Install App button in header actions for all screens (mobile & desktop) */}
          <button
            type="button"
            onClick={() => setInstallModalOpen(true)}
            style={{
              backgroundColor: selectedTheme.tagBg,
              borderColor: selectedTheme.border,
              color: selectedTheme.textForest,
            }}
            className="flex items-center gap-1.5 px-2.5 py-1.5 sm:px-3 sm:py-1.5 rounded-full border text-[11px] sm:text-xs font-bold hover:opacity-85 transition-opacity cursor-pointer shadow-xs shrink-0"
            title={`Install ${storeName} App`}
          >
            <Download className="w-3.5 h-3.5" style={{ color: selectedTheme.accent }} />
            <span className="hidden xs:inline">Install App</span>
            <span className="xs:hidden">Install</span>
          </button>

          {(showPrices || cartCount > 0) && (
            <button
              onClick={() => setCartOpen(true)}
              style={{ color: selectedTheme.textForest }}
              className="text-xs font-bold hover:opacity-75 transition-opacity cursor-pointer flex items-center gap-1.5 relative p-1.5"
            >
              <div className="relative">
                <ShoppingBag className="w-5 h-5" />
                {cartCount > 0 && (
                  <span
                    style={{ backgroundColor: selectedTheme.accent, color: "#FFFFFF" }}
                    className="absolute -top-2 -right-2 text-[9px] font-bold w-4.5 h-4.5 rounded-full flex items-center justify-center border border-white"
                  >
                    {cartCount}
                  </span>
                )}
              </div>
              <span className="hidden md:inline">Cart ({cartCount})</span>
            </button>
          )}
        </div>
      </header>

      {/* --- MOBILE NAVIGATION DRAWER --- */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 z-50 flex md:hidden animate-fade-in">
          <div
            className="fixed inset-0 bg-black/50 backdrop-blur-xs transition-opacity duration-300"
            onClick={() => setMobileMenuOpen(false)}
          />
          <div
            style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
            className="relative z-10 w-4/5 max-w-xs h-full border-r shadow-2xl flex flex-col justify-between p-6 overflow-y-auto"
          >
            <div className="space-y-6">
              {/* Header inside drawer */}
              <div className="flex items-center justify-between pb-4 border-b" style={{ borderColor: selectedTheme.border }}>
                <div className="flex items-center gap-2.5 min-w-0">
                  {config.logoImg ? (
                    isValidImageSrc(config.logoImg) ? (
                      <img src={config.logoImg} alt="Logo" className="w-8 h-8 rounded-full object-cover border shrink-0" />
                    ) : (
                      <div style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }} className="w-8 h-8 rounded-full flex items-center justify-center font-serif text-sm font-bold shrink-0">
                        {config.logoImg}
                      </div>
                    )
                  ) : (
                    <div style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }} className="w-8 h-8 rounded-full flex items-center justify-center font-serif text-xs font-bold shrink-0">
                      {storeName.slice(0, 1)}
                    </div>
                  )}
                  <span style={{ color: selectedTheme.textForest }} className="font-serif text-base font-bold truncate">
                    {storeName}
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => setMobileMenuOpen(false)}
                  className="w-8 h-8 rounded-full flex items-center justify-center text-gray-500 hover:text-black cursor-pointer shrink-0"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Prominent Install App button at top of Mobile Menu */}
              <button
                type="button"
                onClick={() => {
                  setMobileMenuOpen(false);
                  setInstallModalOpen(true);
                }}
                style={{
                  backgroundColor: selectedTheme.buttonBg,
                  color: selectedTheme.buttonText,
                }}
                className="w-full flex items-center justify-between px-3.5 py-3 rounded-xl font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 active:scale-98 transition-all cursor-pointer"
              >
                <span className="flex items-center gap-2">
                  <Download className="w-4 h-4" />
                  <span>Install {storeName} App</span>
                </span>
                <span className="text-[9px] px-2 py-0.5 rounded-full bg-white/20 uppercase tracking-widest font-extrabold">
                  Free
                </span>
              </button>

              {/* Navigation Links */}
              <nav className="flex flex-col space-y-1">
                {navItems.map((item) => {
                  const active = isLinkActive(item.path);
                  return (
                    <Link
                      key={item.label}
                      href={`/${slug}/${item.path}`}
                      onClick={() => setMobileMenuOpen(false)}
                      style={{
                        backgroundColor: active ? selectedTheme.buttonBg : "transparent",
                        color: active ? selectedTheme.buttonText : selectedTheme.textForest,
                      }}
                      className="flex items-center justify-between px-3.5 py-2.5 rounded-xl font-semibold text-sm transition-all"
                    >
                      <span>{item.label}</span>
                      {item.isLive && hasActiveLiveStream && (
                        <span className="flex h-2 w-2 relative">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-red-400 opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-2 w-2 bg-red-600"></span>
                        </span>
                      )}
                    </Link>
                  );
                })}
              </nav>

              {/* Customer Account Area in Mobile Drawer */}
              <div className="pt-4 border-t space-y-3" style={{ borderColor: selectedTheme.border }}>
                {customer ? (
                  <div className="space-y-2">
                    <div className="flex items-center gap-2 px-3 py-2 rounded-xl" style={{ backgroundColor: selectedTheme.tagBg }}>
                      <User className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />
                      <span className="text-xs font-semibold truncate flex-1" style={{ color: selectedTheme.textForest }}>
                        {customer.name}
                      </span>
                      <button onClick={handleSignOut} title="Sign Out" className="text-red-500 hover:text-red-700 p-1 cursor-pointer">
                        <LogOut className="w-3.5 h-3.5" />
                      </button>
                    </div>
                    <button
                      onClick={() => { setMobileMenuOpen(false); setOrdersOpen(true); fetchMyOrdersList(); }}
                      className="w-full text-left px-3.5 py-2.5 rounded-xl text-xs font-bold border flex items-center gap-2 cursor-pointer"
                      style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border, color: selectedTheme.textForest }}
                    >
                      📦 My Orders
                    </button>
                  </div>
                ) : (
                  <button
                    onClick={() => { setMobileMenuOpen(false); setAuthMode("login"); setAuthOpen(true); }}
                    className="w-full py-2.5 rounded-xl text-xs font-bold flex items-center justify-center gap-2 shadow-xs cursor-pointer"
                    style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  >
                    <User className="w-4 h-4" /> Log In / Register
                  </button>
                )}
              </div>
              {/* Install Store App button in mobile drawer */}
              <div className="pt-2">
                <button
                  type="button"
                  onClick={() => {
                    setMobileMenuOpen(false);
                    setInstallModalOpen(true);
                  }}
                  style={{
                    backgroundColor: selectedTheme.tagBg,
                    borderColor: selectedTheme.border,
                    color: selectedTheme.textForest,
                  }}
                  className="w-full py-2.5 px-3.5 rounded-xl border text-xs font-bold flex items-center justify-between cursor-pointer hover:opacity-90 shadow-xs"
                >
                  <span className="flex items-center gap-2">
                    <Download className="w-4 h-4" style={{ color: selectedTheme.accent }} />
                    <span>Install Store App</span>
                  </span>
                  <span className="text-[10px] px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 font-bold uppercase">
                    Free
                  </span>
                </button>
              </div>
            </div>

            {/* Contact details in mobile drawer footer */}
            <div className="pt-6 border-t text-[11px] space-y-2" style={{ borderColor: selectedTheme.border, color: selectedTheme.textMuted }}>
              {paymentSettings?.phone && (
                <p className="flex items-center gap-2 truncate">
                  <Phone className="w-3.5 h-3.5 shrink-0" /> {paymentSettings.phone}
                </p>
              )}
              {paymentSettings?.email && (
                <p className="flex items-center gap-2 truncate">
                  <Mail className="w-3.5 h-3.5 shrink-0" /> {paymentSettings.email}
                </p>
              )}
              {paymentSettings?.address && (
                <a
                  href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex items-start gap-2 line-clamp-2 hover:underline"
                  title="Get Google Maps directions"
                >
                  <MapPin className="w-3.5 h-3.5 shrink-0 mt-0.5" /> {paymentSettings.address}
                </a>
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- PAGE MAIN CONTENT --- */}
      <main className="flex-1 pt-20">
        {children}
      </main>

      {/* --- FOOTER --- */}
      <footer style={{ backgroundColor: selectedTheme.footerBg, borderTopColor: selectedTheme.border }} className="border-t px-4 sm:px-6 md:px-16 py-10 sm:py-16">
        <div className="max-w-6xl mx-auto grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-8 md:gap-12 text-sm mb-8 sm:mb-12">
          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Contact</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2">
              <li className="flex items-center gap-2">
                <Phone className="w-4 h-4 shrink-0" /> <span>{paymentSettings?.phone || "(000)-123-456"}</span>
              </li>
              <li className="flex items-start gap-2">
                <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                {paymentSettings?.address ? (
                  <a
                    href={getGoogleMapsDirectionsUrl(paymentSettings.address)}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="hover:underline"
                    title="Get Google Maps directions to this store"
                  >
                    {paymentSettings.address}
                  </a>
                ) : (
                  <span>123 Commerce Avenue, Lagos, Nigeria</span>
                )}
              </li>
              <li className="flex items-center gap-2">
                <Mail className="w-4 h-4 shrink-0" /> <span>{paymentSettings?.email || "hello@mystore.com"}</span>
              </li>
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Navigate</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2 font-medium">
              {[
                { label: "Home", path: "" },
                { label: "Products", path: "products" },
                { label: "Gallery", path: "gallery" },
                { label: "About", path: "about" },
                { label: "Contact", path: "contact" },
                { label: "Live Shopping", path: "live", isLive: true }
              ].filter(item => !item.isLive || merchantIsPremium).map((item) => (
                <li key={item.label}>
                  <Link
                    href={`/${slug}/${item.path}`}
                    className="hover:opacity-85 transition-opacity cursor-pointer text-left font-medium"
                  >
                    {item.label}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Categories</h4>
            <ul style={{ color: selectedTheme.textMuted }} className="space-y-2">
              <li key="all-menu">
                <Link href={`/${slug}/products`} className="hover:opacity-85 transition-opacity cursor-pointer text-left">
                  Full Selection
                </Link>
              </li>
              {["Products", "Services"].map((item) => (
                <li key={item}>
                  <Link
                    href={`/${slug}/products`}
                    className="hover:opacity-85 transition-opacity cursor-pointer text-left"
                  >
                    {item}
                  </Link>
                </li>
              ))}
            </ul>
          </div>

          <div className="space-y-4">
            <h4 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold">Follow Us</h4>
            <div className="flex gap-4">
              {["Facebook", "Instagram", "Twitter"].map((social) => (
                <a
                  key={social}
                  href="#"
                  style={{ color: selectedTheme.textMuted }}
                  className="hover:opacity-80 transition-opacity font-medium"
                >
                  {social}
                </a>
              ))}
            </div>
          </div>
        </div>

        <div style={{ borderColor: selectedTheme.border }} className="max-w-6xl mx-auto border-t pt-6 sm:pt-8 flex flex-col sm:flex-row items-center justify-between text-xs text-[#7A8A85] gap-4 text-center sm:text-left">
          <p>© {new Date().getFullYear()} {storeName}. All rights reserved.</p>
          <div className="flex gap-6">
            <a href="#" className="hover:text-[#1A3B32]">Privacy Policy</a>
            <a href="#" className="hover:text-[#1A3B32]">Terms of Service</a>
          </div>
        </div>
      </footer>
      </>
      )}

      {/* --- CART SLIDER --- */}
      {cartOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCartOpen(false)} />
          <div className="bg-[#FAF6EE] w-full max-w-full sm:max-w-md h-full relative z-10 shadow-2xl flex flex-col p-4 sm:p-6 text-[#1A3B32]">
            <div className="flex items-center justify-between pb-4 sm:pb-6 border-b border-[#E1DDD0]">
              <div className="flex items-center gap-2">
                <ShoppingBag className="w-5 h-5 text-[#EAA542]" />
                <h3 className="font-serif text-lg sm:text-xl font-bold">Your Cart</h3>
              </div>
              <button onClick={() => setCartOpen(false)} className="text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer p-1">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {cart.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-60">
                  <ShoppingBag className="w-12 h-12 text-[#7A8A85]" />
                  <p className="text-sm font-semibold">Your cart is empty.</p>
                </div>
              ) : (
                cart.map((item) => (
                  <div key={item._id} className="flex gap-3 bg-white p-3.5 rounded-2xl border border-[#E1DDD0]">
                    <div className="flex-1 min-w-0">
                      <span className="text-xs font-bold block truncate">{item.name}</span>
                      <span className="text-[10px] text-[#7A8A85] block mt-0.5">{currencySymbol}{item.price.toFixed(2)} each</span>
                      <div className="flex items-center gap-2 mt-2">
                        <button
                          onClick={() => removeFromCart(item._id)}
                          className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-[#1A3B32] hover:bg-gray-200 cursor-pointer"
                        >
                          <Minus className="w-3 h-3" />
                        </button>
                        <span className="text-xs font-bold w-4 text-center">{item.qty}</span>
                        <button
                          onClick={() => addToCart(item)}
                          className="w-6 h-6 rounded-md bg-gray-100 flex items-center justify-center text-[#1A3B32] hover:bg-gray-200 cursor-pointer"
                        >
                          <Plus className="w-3 h-3" />
                        </button>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-right self-end">
                      {currencySymbol}{(item.price * item.qty).toFixed(2)}
                    </span>
                  </div>
                ))
              )}
            </div>

            {/* Smart Upsell suggestions & Bundle alerts */}
            {merchantIsPremium && cart.length > 0 && upsellSuggestions.length > 0 && (
              <div className="mx-6 mt-4 border-t border-[#E1DDD0]/60 pt-4 space-y-3 shrink-0">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#EAA542] block">Smart Suggestions</span>
                <div className="space-y-2 max-h-[140px] overflow-y-auto pr-1">
                  {upsellSuggestions.map(({ categoryName, product }) => (
                    <div 
                      key={product._id} 
                      style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
                      className="border rounded-2xl p-3 flex items-center justify-between gap-3 text-xs shadow-xs animate-fade-in"
                    >
                      <div className="flex-1 min-w-0">
                        <span className="text-[9px] font-bold uppercase text-[#7A8A85] block mb-0.5">Add from {categoryName}</span>
                        <span style={{ color: selectedTheme.textForest }} className="font-bold block truncate">{product.name}</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block">{currencySymbol}{product.price.toFixed(2)}</span>
                      </div>
                      <button
                        onClick={() => addToCart(product)}
                        style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                        className="px-3 py-1.5 rounded-xl font-bold text-[10px] hover:opacity-90 transition-opacity cursor-pointer shadow-xs whitespace-nowrap"
                      >
                        + Add
                      </button>
                    </div>
                  ))}
                </div>

                {new Set(cart.map(item => item.categoryId)).size === 1 && (
                  <div 
                    style={{ backgroundColor: `${selectedTheme.accent}10`, borderColor: selectedTheme.accent }}
                    className="border border-dashed rounded-2xl p-3 text-[10px] leading-relaxed text-[#1A3B32] flex items-center gap-2 animate-fade-in"
                  >
                    <span>🎁</span>
                    <span>
                      <strong>Bundle & Save:</strong> Add an item from <strong>{upsellSuggestions[0].categoryName}</strong> to unlock an automatic <strong>10% off</strong> bundle discount on your entire order!
                    </span>
                  </div>
                )}
              </div>
            )}

            {cart.length > 0 && (
              <div className="border-t border-[#E1DDD0] pt-6 space-y-4">
                <div className="space-y-1.5 text-xs text-[#7A8A85]">
                  <div className="flex justify-between">
                    <span>Subtotal:</span>
                    <span className="font-bold text-[#1A3B32]">{currencySymbol}{cartTotal.toFixed(2)}</span>
                  </div>
                  {bundleDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700 font-medium">
                      <span>Bundle Discount (10%):</span>
                      <span className="font-bold">-{currencySymbol}{bundleDiscount.toFixed(2)}</span>
                    </div>
                  )}
                  {totalDiscount - bundleDiscount > 0 && (
                    <div className="flex justify-between text-emerald-700">
                      <span>Promotional Discount:</span>
                      <span className="font-bold">-{currencySymbol}{(totalDiscount - bundleDiscount).toFixed(2)}</span>
                    </div>
                  )}
                  <div className="flex justify-between">
                    <span>Fulfillment (Delivery Fee):</span>
                    <span className="font-bold text-[#1A3B32]">{currencySymbol}{deliveryFee.toFixed(2)}</span>
                  </div>
                  <div className="flex justify-between text-sm text-[#1A3B32] font-serif font-bold pt-2 border-t border-[#E1DDD0]/50">
                    <span>Estimated Total:</span>
                    <span className="text-[#EAA542]">{currencySymbol}{finalTotal.toFixed(2)}</span>
                  </div>
                </div>

                <button
                  onClick={() => {
                    setCartOpen(false);
                    router.push(`/${slug}/checkout`);
                  }}
                  className="w-full py-4 rounded-2xl bg-[#EAA542] hover:bg-[#EAA542]/90 text-white font-bold text-sm uppercase tracking-wider transition-all shadow-md flex items-center justify-center gap-2 cursor-pointer"
                >
                  Proceed to Checkout 🚀
                </button>
              </div>
            )}
          </div>
        </div>
      )}

      {/* --- AUTH MODAL --- */}
      {authOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setAuthOpen(false)} />
          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 relative z-10 shadow-2xl text-[#1A3B32]">
            <button onClick={() => setAuthOpen(false)} className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-3xl font-bold mb-1">
              {authMode === "login" ? "Welcome Back" : "Create Account"}
            </h3>
            <p className="text-xs text-[#7A8A85] mb-6">
              {authMode === "login" ? "Log in to check out and track your orders." : "Sign up for quick checkout and order logs."}
            </p>

            <div className="mb-6">
              <GoogleLoginButton
                onSuccess={(cred) => handleGoogleLogin(cred)}
                text={authMode === "login" ? "Continue with Google" : "Sign up with Google"}
                enableOneTap={true}
              />
              <div className="relative flex py-4 items-center">
                <div className="flex-grow border-t border-[#E1DDD0]"></div>
                <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-[#7A8A85]">or with email</span>
                <div className="flex-grow border-t border-[#E1DDD0]"></div>
              </div>
            </div>

            {authError && (
              <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 text-xs font-bold mb-4">
                ⚠️ {authError}
              </div>
            )}

            <form onSubmit={handleAuthSubmit} className="space-y-4">
              {authMode === "signup" && (
                <div className="space-y-1.5">
                  <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Full Name</label>
                  <input
                    type="text"
                    required
                    placeholder="John Doe"
                    value={authName}
                    onChange={(e) => setAuthName(e.target.value)}
                    className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                  />
                </div>
              )}
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Email Address</label>
                <input
                  type="email"
                  required
                  placeholder="name@example.com"
                  value={authEmail}
                  onChange={(e) => setAuthEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Password</label>
                <input
                  type="password"
                  required
                  placeholder="••••••••"
                  value={authPassword}
                  onChange={(e) => setAuthPassword(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>
              {authMode === "signup" && (
                <>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      placeholder="e.g. +1 555-0199"
                      value={authPhone}
                      onChange={(e) => setAuthPhone(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Delivery Address</label>
                    <input
                      type="text"
                      required
                      placeholder="Street, City, Postcode"
                      value={authAddress}
                      onChange={(e) => setAuthAddress(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                    />
                  </div>
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Date of Birth (Optional)</label>
                    <input
                      type="date"
                      value={authDob}
                      onChange={(e) => setAuthDob(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                    />
                    <p className="text-[10px] text-[#7A8A85]/80 italic">We ask for this so we can send you a special gift on your birthday! 🎁</p>
                  </div>
                </>
              )}

              <button
                type="submit"
                disabled={authLoading}
                className="w-full py-3.5 rounded-2xl bg-[#1A3B32] hover:bg-[#1A3B32]/95 text-white font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-55 cursor-pointer shadow-md"
              >
                {authLoading ? "Authenticating..." : authMode === "login" ? "Log In" : "Sign Up"}
              </button>
            </form>

            <div className="mt-6 pt-6 border-t border-[#E1DDD0]/60 text-center">
              <button
                onClick={() => setAuthMode(authMode === "login" ? "signup" : "login")}
                className="text-xs font-bold text-[#EAA542] hover:underline cursor-pointer"
              >
                {authMode === "login" ? "Don't have an account? Sign Up" : "Already have an account? Log In"}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- CHECKOUT SIDE-OVER --- */}
      {false && checkoutOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setCheckoutOpen(false)} />
          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-lg p-8 md:p-10 relative z-10 shadow-2xl max-h-[90vh] overflow-y-auto text-[#1A3B32]">
            <button onClick={() => setCheckoutOpen(false)} className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-3xl font-bold mb-2">Delivery Details</h3>
            <p className="text-xs text-[#7A8A85] mb-6">Verify your shipping address and contact details.</p>

            <form onSubmit={handleCheckoutSubmit} className="space-y-6">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#EAA542]" /> Delivery Address
                </label>
                <input
                  type="text"
                  required
                  placeholder="Where should we deliver?"
                  value={deliveryAddress}
                  onChange={(e) => setDeliveryAddress(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                  <Phone className="w-3.5 h-3.5 text-[#EAA542]" /> Delivery Contact Phone
                </label>
                <input
                  type="tel"
                  required
                  placeholder="Phone number for driver contact"
                  value={deliveryPhone}
                  onChange={(e) => setDeliveryPhone(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Delivery Notes (Optional)</label>
                <textarea
                  placeholder="e.g. Leave at gate, ring bell twice..."
                  rows={2}
                  value={deliveryNote}
                  onChange={(e) => setDeliveryNote(e.target.value)}
                  className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-sm focus:outline-none focus:border-[#EAA542] focus:ring-1 focus:ring-[#EAA542] resize-none"
                />
              </div>

              <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] space-y-3">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Payment Method</span>
                <div className="space-y-2">
                  {/* Pay on Delivery */}
                  {(!paymentSettings || paymentSettings.payOnDelivery?.enabled !== false) && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Pay on Delivery")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Pay on Delivery" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0">
                        <Truck className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Pay on Delivery</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Cash or card to driver on arrival</span>
                      </div>
                      {paymentMethod === "Pay on Delivery" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Bank Transfer */}
                  {paymentSettings?.bankTransfer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Bank Transfer")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Bank Transfer" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0">
                        <Landmark className="w-4 h-4" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Bank Transfer</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Direct bank account transfer</span>
                      </div>
                      {paymentMethod === "Bank Transfer" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Stripe Card */}
                  {paymentSettings?.stripe?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Stripe Card")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Stripe Card" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        S
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Stripe Card</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Credit/Debit Card</span>
                      </div>
                      {paymentMethod === "Stripe Card" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Paystack */}
                  {paymentSettings?.paystack?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Paystack")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Paystack" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        P
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Paystack</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Paystack</span>
                      </div>
                      {paymentMethod === "Paystack" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Flutterwave */}
                  {paymentSettings?.flutterwave?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Flutterwave")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Flutterwave" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        F
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Flutterwave</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Flutterwave</span>
                      </div>
                      {paymentMethod === "Flutterwave" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* PayPal */}
                  {paymentSettings?.paypal?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("PayPal")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "PayPal" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        PP
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">PayPal</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with PayPal</span>
                      </div>
                      {paymentMethod === "PayPal" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}

                  {/* Payoneer */}
                  {paymentSettings?.payoneer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Payoneer")}
                      className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all ${paymentMethod === "Payoneer" ? "bg-white border-[#EAA542] shadow-sm" : "border-[#E1DDD0] hover:bg-white/50"
                        }`}
                    >
                      <div className="w-9 h-9 rounded-lg bg-[#EAA542]/10 flex items-center justify-center text-[#EAA542] flex-shrink-0 font-bold text-xs">
                        Py
                      </div>
                      <div className="flex-1 min-w-0">
                        <span className="text-xs font-bold text-[#1A3B32] block">Payoneer</span>
                        <span className="text-[10px] text-[#7A8A85] block truncate">Pay securely with Payoneer</span>
                      </div>
                      {paymentMethod === "Payoneer" && <Check className="w-4 h-4 text-[#EAA542] flex-shrink-0" />}
                    </button>
                  )}
                </div>

                {/* Show Bank Details if selected */}
                {paymentMethod === "Bank Transfer" && paymentSettings?.bankTransfer && (
                  <div className="mt-3 p-3 bg-white rounded-xl border border-[#E1DDD0] space-y-2 text-xs">
                    <p className="font-bold text-[#1A3B32] border-b border-[#E1DDD0] pb-1">Make direct transfer to:</p>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Bank:</span>
                        <span className="font-bold text-[#1A3B32]">{paymentSettings.bankTransfer.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Account Name:</span>
                        <span className="font-bold text-[#1A3B32]">{paymentSettings.bankTransfer.accountName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span className="text-[#7A8A85]">Account No:</span>
                        <span className="font-bold text-[#1A3B32] font-mono">{paymentSettings.bankTransfer.accountNumber}</span>
                      </div>
                      {paymentSettings.bankTransfer.sortCode && (
                        <div className="flex justify-between">
                          <span className="text-[#7A8A85]">Sort Code:</span>
                          <span className="font-bold text-[#1A3B32] font-mono">{paymentSettings.bankTransfer.sortCode}</span>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = `Bank: ${paymentSettings.bankTransfer.bankName}\nAccount Name: ${paymentSettings.bankTransfer.accountName}\nAccount No: ${paymentSettings.bankTransfer.accountNumber}\nSort Code: ${paymentSettings.bankTransfer.sortCode || ""}`;
                        navigator.clipboard.writeText(txt);
                        setCopiedBank(true);
                        setTimeout(() => setCopiedBank(false), 2000);
                      }}
                      className="w-full flex items-center justify-center gap-1.5 py-1.5 bg-[#1B4235] hover:bg-[#1B4235]/90 text-white font-bold text-[10px] uppercase rounded-lg transition-colors cursor-pointer"
                    >
                      <Copy className="w-3 h-3" />
                      {copiedBank ? "Copied!" : "Copy Bank Details"}
                    </button>
                  </div>
                )}
              </div>

              {/* Coupon Code Entry Field */}
              <div style={{ borderColor: selectedTheme.border }} className="border rounded-2xl p-4 bg-white/50 space-y-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Coupon Code</span>
                <div className="flex gap-2">
                  <input
                    type="text"
                    disabled={!!appliedCoupon}
                    placeholder={appliedCoupon ? appliedCoupon.code : "e.g. WELCOME10"}
                    value={couponCode}
                    onChange={(e) => setCouponCode(e.target.value)}
                    className="flex-1 px-3 py-2 bg-white border border-[#E1DDD0] rounded-xl text-xs uppercase focus:outline-none focus:border-[#EAA542] disabled:bg-gray-100 disabled:text-gray-500 font-mono font-bold"
                  />
                  {appliedCoupon ? (
                    <button
                      type="button"
                      onClick={handleRemoveCoupon}
                      className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-xs font-bold hover:bg-red-50 transition-colors cursor-pointer"
                    >
                      Remove
                    </button>
                  ) : (
                    <button
                      type="button"
                      onClick={handleApplyCoupon}
                      className="px-4 py-2 bg-[#1A3B32] text-white rounded-xl text-xs font-bold hover:bg-[#EAA542] transition-colors cursor-pointer"
                    >
                      Apply
                    </button>
                  )}
                </div>
                {couponError && <p className="text-[10px] font-bold text-red-500">{couponError}</p>}
                {couponSuccess && <p className="text-[10px] font-bold text-green-600">{couponSuccess}</p>}
              </div>

              {/* Pricing Breakdown */}
              <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] space-y-2 text-xs">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block mb-1">Pricing Breakdown</span>
                <div className="flex justify-between">
                  <span className="text-[#7A8A85]">Subtotal</span>
                  <span className="font-semibold text-[#1A3B32]">{currencySymbol}{cartTotal.toFixed(2)}</span>
                </div>

                {maxAutoDiscount > 0 && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span className="flex items-center gap-1">
                      🏷️ Auto Discount ({bestAutoPromo?.description})
                    </span>
                    <span>-{currencySymbol}{maxAutoDiscount.toFixed(2)}</span>
                  </div>
                )}

                {appliedCoupon && (
                  <div className="flex justify-between text-green-600 font-medium">
                    <span>🎟️ Coupon ({appliedCoupon.code})</span>
                    <span>-{currencySymbol}{couponDiscount.toFixed(2)}</span>
                  </div>
                )}

                <div className="flex justify-between">
                  <span className="text-[#7A8A85]">Delivery Fee</span>
                  {hasFreeDelivery ? (
                    <span className="text-green-600 font-bold flex items-center gap-1">
                      <span className="line-through text-xs font-normal text-[#7A8A85]">{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span> FREE
                    </span>
                  ) : (
                    <span className="font-semibold text-[#1A3B32]">{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span>
                  )}
                </div>
              </div>

              <div className="border-t border-[#E1DDD0] pt-4 flex items-center justify-between">
                <div>
                  <span className="text-xs text-[#7A8A85] block">Total Amount Due</span>
                  <span className="text-2xl font-bold text-[#1A3B32]">{currencySymbol}{finalTotal.toFixed(2)}</span>
                </div>
                <button
                  type="submit"
                  disabled={checkoutLoading}
                  className="px-8 py-4 bg-[#1A3B32] text-white font-bold rounded-full text-sm hover:bg-[#EAA542] transition-colors cursor-pointer shadow-lg disabled:opacity-50"
                >
                  {checkoutLoading ? "Placing Order..." : "Confirm Order 📦"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* --- MY ORDERS SLIDER --- */}
      {ordersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end">
          <div className="fixed inset-0 bg-black/40 backdrop-blur-xs" onClick={() => setOrdersOpen(false)} />
          <div className="bg-[#FAF6EE] w-full max-w-md h-full relative z-10 shadow-2xl flex flex-col p-6 text-[#1A3B32] border-l border-[#E1DDD0]">
            <div className="flex items-center justify-between pb-6 border-b border-[#E1DDD0]">
              <h3 className="font-serif text-xl font-bold">Your Order Logs</h3>
              <button onClick={() => setOrdersOpen(false)} className="text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer">
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="flex-1 overflow-y-auto py-4 space-y-4">
              {/* Premium Customer Referral Section */}
              {merchantIsPremium && customer && customer.referralCode && (
                <div className="bg-gradient-to-br from-amber-50 to-orange-50/50 border border-amber-200/50 rounded-2xl p-4 space-y-3 shadow-xs">
                  <div className="flex justify-between items-start">
                    <div>
                      <p className="font-bold text-[#1A3B32] text-sm flex items-center gap-1.5">
                        Invite & Earn Rewards 🎁
                      </p>
                      <p className="text-[10px] text-[#7A8A85] mt-1 leading-relaxed">
                        Share your unique link. You'll get rewards when your friends register and place their first order!
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-center my-1 bg-white/70 p-2.5 rounded-xl border border-amber-100">
                    <div className="border-r border-amber-100">
                      <p className="text-[10px] text-[#7A8A85] uppercase tracking-wider font-bold">Signups</p>
                      <p className="text-base font-extrabold text-[#1A3B32] mt-0.5">{customer.referralSignedUpCount || 0}</p>
                    </div>
                    <div>
                      <p className="text-[10px] text-[#7A8A85] uppercase tracking-wider font-bold">Converted</p>
                      <p className="text-base font-extrabold text-amber-600 mt-0.5">{customer.referralConvertedCount || 0}</p>
                    </div>
                  </div>

                  {(customer.loyaltyPoints > 0 || customer.walletBalance > 0) && (
                    <div className="flex justify-between items-center text-[10px] bg-amber-100/40 px-3 py-1.5 rounded-lg text-[#1A3B32] font-semibold border border-amber-200/20">
                      <span>Your Referral Rewards Balance:</span>
                      <span className="font-bold">
                        {customer.loyaltyPoints > 0 ? `${customer.loyaltyPoints} Points` : ""}
                        {customer.loyaltyPoints > 0 && customer.walletBalance > 0 ? " | " : ""}
                        {customer.walletBalance > 0 ? `${currencySymbol}${customer.walletBalance.toFixed(2)}` : ""}
                      </span>
                    </div>
                  )}

                  <div className="space-y-1">
                    <label className="text-[9px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Referral Link</label>
                    <div className="flex gap-1.5">
                      <input
                        type="text"
                        readOnly
                        value={typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""}
                        className="flex-1 px-3 py-2 bg-white border border-[#E1DDD0] rounded-xl text-[10px] font-mono focus:outline-none select-all text-[#1A3B32]"
                      />
                      <button
                        onClick={() => {
                          const link = `${window.location.origin}/${slug}?ref=${customer.referralCode}`;
                          navigator.clipboard.writeText(link);
                          setCopiedRef(true);
                          setTimeout(() => setCopiedRef(false), 2000);
                        }}
                        className="px-3 bg-[#1A3B32] hover:bg-[#EAA542] text-white text-xs font-bold rounded-xl transition-colors flex items-center justify-center cursor-pointer"
                      >
                        {copiedRef ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                      </button>
                    </div>
                  </div>

                  {/* Share buttons */}
                  <div className="flex gap-2 justify-end pt-1">
                    <a
                      href={`https://wa.me/?text=${encodeURIComponent(
                        `Hey! Use my referral link to sign up at ${restaurantName} and get a welcome offer: ${
                          typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""
                        }`
                      )}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="px-3 py-1.5 bg-[#25D366] text-white font-bold rounded-lg text-[10px] hover:opacity-90 transition-opacity flex items-center gap-1 cursor-pointer"
                    >
                      Share WhatsApp
                    </a>
                    <a
                      href={`mailto:?subject=${encodeURIComponent(
                        "Join me at " + restaurantName
                      )}&body=${encodeURIComponent(
                        `Hi! I wanted to invite you to sign up at ${restaurantName}. Use my link to get a special welcome offer: ${
                          typeof window !== "undefined" ? `${window.location.origin}/${slug}?ref=${customer.referralCode}` : ""
                        }`
                      )}`}
                      className="px-3 py-1.5 bg-[#7A8A85] text-white font-bold rounded-lg text-[10px] hover:bg-[#1A3B32] transition-colors flex items-center gap-1 cursor-pointer"
                    >
                      Email Friend
                    </a>
                  </div>
                </div>
              )}

              {/* Premium Customer Loyalty Banners */}
              {merchantIsPremium && (showWinBack || showBirthdayBanner) && (
                <div className="space-y-3 mb-2">
                  <span className="text-[10px] font-bold uppercase tracking-widest text-[#7A8A85]">Your Exclusive Offers</span>
                  {showWinBack && (
                    <div className="bg-amber-50 border border-amber-200/50 rounded-2xl p-4 space-y-1.5 text-xs shadow-sm relative overflow-hidden animate-fade-in">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-[#1A3B32]">Welcome Back Gift! 💛</p>
                          <p className="text-[10px] text-[#7A8A85] mt-0.5 leading-relaxed">
                            It's been a while! Complete your next order with code <strong className="font-mono text-[#EAA542] bg-amber-50 px-1 py-0.5 rounded border border-amber-200/40 text-xs">MISSYOU15</strong> to get 15% off.
                          </p>
                        </div>
                        <span className="text-xl">🛍️</span>
                      </div>
                      <button onClick={dismissWinBack} className="text-[10px] font-bold text-amber-700 hover:text-amber-900 underline mt-1.5 cursor-pointer block">
                        Dismiss Offer
                      </button>
                    </div>
                  )}
                  {showBirthdayBanner && (
                    <div className="bg-rose-50 border border-rose-200/50 rounded-2xl p-4 space-y-1.5 text-xs shadow-sm relative overflow-hidden animate-fade-in">
                      <div className="flex justify-between items-start">
                        <div>
                          <p className="font-bold text-[#1A3B32]">Happy Birthday! 🎂</p>
                          <p className="text-[10px] text-[#7A8A85] mt-0.5 leading-relaxed">
                            Celebrate with 20% off your special day purchase using code <strong className="font-mono text-rose-500 bg-rose-50 px-1 py-0.5 rounded border border-rose-200/40 text-xs">HBD20</strong>.
                          </p>
                        </div>
                        <span className="text-xl">🎉</span>
                      </div>
                      <button onClick={dismissBirthdayBanner} className="text-[10px] font-bold text-rose-700 hover:text-rose-900 underline mt-1.5 cursor-pointer block">
                        Dismiss Offer
                      </button>
                    </div>
                  )}
                </div>
              )}

              {ordersLoading ? (
                <div className="h-full flex items-center justify-center">
                  <div className="w-8 h-8 border-3 border-[#1A3B32] border-t-transparent rounded-full animate-spin"></div>
                </div>
              ) : myOrders.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center space-y-3 opacity-60">
                  <span>📦 No previous orders found.</span>
                </div>
              ) : (
                myOrders.map((o) => (
                  <div key={o._id} className="bg-white p-4 rounded-2xl border border-[#E1DDD0] space-y-3 text-xs">
                    <div className="flex justify-between items-center border-b border-gray-100 pb-2">
                      <span className="font-bold font-mono">Order #{o.orderNumber}</span>
                      <span
                        className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold ${o.status === "Completed" || o.status === "Paid" ? "bg-emerald-50 text-emerald-800 border border-emerald-200" : "bg-[#FFF8ED] text-[#EAA542] border border-amber-200"
                          }`}
                      >
                        {o.status}
                      </span>
                    </div>

                    <ul className="space-y-1 text-[#7A8A85]">
                      {o.items.map((i: any, idx: number) => (
                        <li key={idx}>
                          • {i.name} <span className="font-bold text-[#1A3B32]">x{i.qty}</span>
                        </li>
                      ))}
                    </ul>

                    <div className="flex justify-between items-center pt-2 border-t border-gray-100">
                      <span className="text-[#7A8A85]">Total paid:</span>
                      <span className="font-bold text-[#1A3B32]">{currencySymbol}{(o.total || 0).toFixed(2)}</span>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        </div>
      )}

      {/* --- ORDER PLACED SUCCESS DIALOG --- */}
      {orderPlacedNum !== null && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setOrderPlacedNum(null)} />

          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 text-center relative z-10 shadow-2xl text-[#1A3B32]">
            <div className="w-20 h-20 bg-green-50 text-green-500 rounded-full flex items-center justify-center mx-auto mb-6 border border-green-200">
              <Check className="w-10 h-10" />
            </div>

            <h3 className="font-serif text-3xl font-bold text-[#1A3B32] mb-2">Order Confirmed!</h3>
            <p className="text-xs text-[#7A8A85] mb-6">
              Your order <span className="font-bold text-[#1A3B32]">#{orderPlacedNum}</span> has been confirmed and is being prepared for shipping.
            </p>

            <div className="bg-[#FFFBF5] rounded-2xl p-4 border border-[#E1DDD0] text-left space-y-2 mb-6">
              <div className="flex justify-between text-xs">
                <span className="text-[#7A8A85]">Estimated Delivery:</span>
                <span className="font-bold">2 - 5 business days</span>
              </div>
              <div className="flex justify-between text-xs">
                <span className="text-[#7A8A85]">Payment Mode:</span>
                <span className="font-bold">Pay on Delivery</span>
              </div>
            </div>

            <button
              onClick={() => setOrderPlacedNum(null)}
              className="w-full py-3.5 bg-[#1A3B32] text-white font-bold rounded-xl text-sm hover:bg-[#EAA542] transition-colors cursor-pointer shadow-md"
            >
              Continue Shopping
            </button>
          </div>
        </div>
      )}

      {/* --- WRITE A REVIEW DIALOG --- */}
      {reviewModalOpen && (
        <div className="fixed inset-0 z-55 flex items-center justify-center px-4">
          <div className="fixed inset-0 bg-black/60" onClick={() => setReviewModalOpen(false)} />

          <div className="bg-[#FAF6EE] border border-[#E1DDD0] rounded-[2.5rem] w-full max-w-md p-8 relative z-10 shadow-2xl text-[#1A3B32]">
            <button
              onClick={() => setReviewModalOpen(false)}
              className="absolute top-6 right-6 text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="font-serif text-2xl font-bold text-[#1A3B32] mb-1">Write a Review</h3>
            <p className="text-xs text-[#7A8A85] mb-6">Share your feedback about your shopping experience with us.</p>

            <form onSubmit={handleReviewSubmit} className="space-y-4">
              <div className="space-y-1.5 text-center">
                <span className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] block">Your Rating</span>
                <div className="flex gap-2 justify-center mt-1">
                  {[1, 2, 3, 4, 5].map((num) => (
                    <button
                      key={num}
                      type="button"
                      onClick={() => setReviewRating(num)}
                      className="cursor-pointer focus:outline-none"
                    >
                      <Star
                        className={`w-8 h-8 transition-transform hover:scale-110 ${num <= reviewRating ? "text-amber-500 fill-amber-500" : "text-gray-300"
                          }`}
                      />
                    </button>
                  ))}
                </div>
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Name</label>
                <input
                  type="text"
                  required
                  placeholder="e.g. John Doe"
                  value={reviewName}
                  onChange={(e) => setReviewName(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Your Email</label>
                <input
                  type="email"
                  required
                  placeholder="e.g. john@example.com"
                  value={reviewEmail}
                  onChange={(e) => setReviewEmail(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542]"
                />
              </div>

              <div className="space-y-1.5">
                <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Comments</label>
                <textarea
                  required
                  rows={3}
                  placeholder="Tell us what you liked or how we can improve..."
                  value={reviewComment}
                  onChange={(e) => setReviewComment(e.target.value)}
                  className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] resize-none"
                />
              </div>

              {reviewError && (
                <p className="text-[10px] font-bold text-red-500 text-center">{reviewError}</p>
              )}

              {reviewMessage && (
                <p className="text-[10px] font-bold text-green-600 text-center">{reviewMessage}</p>
              )}

              <button
                type="submit"
                disabled={reviewSubmitting}
                className="w-full py-3 bg-[#1A3B32] text-white font-bold rounded-xl text-xs hover:bg-[#EAA542] transition-colors cursor-pointer shadow-md disabled:opacity-50 mt-4"
              >
                {reviewSubmitting ? "Submitting Review..." : "Submit Review ⭐"}
              </button>
            </form>
          </div>
        </div>
      )}

      {/* --- PRODUCT DETAILS MODAL --- */}
      {selectedProductForDetails && (() => {
        const prod = selectedProductForDetails;
        const resolvedImg = isValidImageSrc(prod.img)
          ? prod.img
          : prod.img
            ? `https://images.unsplash.com/${prod.img}?auto=format&fit=crop&w=800&q=80`
            : "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=800&q=80";

        const prodCategory = categories.find(c => c._id === prod.categoryId)?.name || "Store Item";

        return (
          <div className="fixed inset-0 z-55 flex items-center justify-center p-4 sm:p-6 overflow-y-auto">
            <div className="fixed inset-0 bg-black/75 backdrop-blur-xs transition-opacity duration-300" onClick={() => setSelectedProductForDetails(null)} />

            <div 
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="w-full max-w-2xl rounded-2xl sm:rounded-[2.5rem] border overflow-hidden relative z-10 shadow-2xl flex flex-col md:flex-row transition-all duration-300 max-h-[92vh] md:max-h-[85vh] text-[#1A3B32]"
            >
              {/* Close Button */}
              <button
                onClick={() => setSelectedProductForDetails(null)}
                style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                className="absolute top-3 right-3 sm:top-4 sm:right-4 z-20 w-8 h-8 rounded-full border flex items-center justify-center text-[#7A8A85] hover:text-[#1A3B32] cursor-pointer shadow-sm hover:scale-105 transition-all"
              >
                <X className="w-4 h-4" />
              </button>

              {/* Left Column: Image */}
              <div className="w-full md:w-1/2 h-44 sm:h-56 md:h-full relative overflow-hidden bg-slate-50 shrink-0">
                <img
                  src={resolvedImg}
                  alt={prod.name}
                  className="w-full h-full object-cover"
                />
                {prod.featured && (
                  <span
                    style={{ backgroundColor: selectedTheme.accent, color: "#FFF" }}
                    className="absolute top-4 left-4 text-[9px] font-bold tracking-widest uppercase px-3 py-1 rounded-full shadow-sm"
                  >
                    Top Pick
                  </span>
                )}
              </div>

              {/* Right Column: Information & Actions */}
              <div className="w-full md:w-1/2 p-4 sm:p-6 md:p-8 flex flex-col justify-between overflow-y-auto h-full">
                <div className="space-y-4">
                  <div className="space-y-1">
                    <span style={{ color: selectedTheme.accent }} className="text-[10px] font-bold uppercase tracking-widest block">
                      {prodCategory}
                    </span>
                    <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl md:text-3xl font-bold leading-tight">
                      {prod.name}
                    </h3>
                  </div>

                  {!showPrices || !prod.price || prod.price === 0 ? (
                    <span style={{ color: selectedTheme.textForest }} className="text-lg font-semibold opacity-75 block">
                      Chat for Price
                    </span>
                  ) : (
                    <span style={{ color: selectedTheme.textForest }} className="text-2xl font-bold block">
                      {currencySymbol}{prod.price.toFixed(2)}
                    </span>
                  )}

                  <div className="border-t border-gray-100 pt-3">
                    <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
                      {prod.desc || "Premium quality product, carefully curated for our store."}
                    </p>
                  </div>
                </div>

                <div className="space-y-4 pt-6 border-t border-gray-100 mt-6">
                  {!showPrices || !prod.price || prod.price === 0 ? (
                    <button
                      onClick={() => {
                        const cleanPhone = (chatPhone || paymentSettings?.phone || '').replace(/\D/g, '');
                        const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I am interested in "${prod.name}" and would like to get the price.`)}`;
                        window.open(url, '_blank');
                        setSelectedProductForDetails(null);
                      }}
                      style={{ backgroundColor: "#25D366", color: "#FFF" }}
                      className="w-full py-3.5 rounded-full text-xs font-bold hover:opacity-90 hover:scale-101 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer border-none"
                    >
                      Chat to Buy 💬
                    </button>
                  ) : (
                    <>
                      {/* Quantity Selector */}
                      <div className="flex items-center justify-between text-xs">
                        <span style={{ color: selectedTheme.textMuted }} className="font-bold uppercase tracking-wider">Quantity</span>
                        <div style={{ borderColor: selectedTheme.border }} className="flex items-center border rounded-full overflow-hidden bg-white">
                          <button
                            type="button"
                            onClick={() => setDetailQty(q => Math.max(1, q - 1))}
                            className="px-3 py-1.5 hover:bg-gray-50 text-gray-500 font-bold transition-colors cursor-pointer"
                          >
                            <Minus className="w-3.5 h-3.5" />
                          </button>
                          <span className="px-3 font-bold text-center min-w-[2.5rem]">{detailQty}</span>
                          <button
                            type="button"
                            onClick={() => setDetailQty(q => q + 1)}
                            className="px-3 py-1.5 hover:bg-gray-50 text-gray-500 font-bold transition-colors cursor-pointer"
                          >
                            <Plus className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </div>

                      {/* Add to Cart Button */}
                      <button
                        onClick={() => {
                          addToCart(prod, detailQty);
                          setSelectedProductForDetails(null);
                        }}
                        style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                        className="w-full py-3.5 rounded-full text-xs font-bold hover:opacity-90 hover:scale-101 transition-all shadow-md flex items-center justify-center gap-1.5 cursor-pointer"
                      >
                        <Plus className="w-3.5 h-3.5" /> Add to Cart ({(prod.price * detailQty).toFixed(2)})
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          </div>
        );
      })()}

      {/* Dynamic PWA Install Prompt Banner & Breakout Modal */}
      <StorefrontInstallPrompt />
    </div>
  );
};

const RESERVED_SLUGS = ["chat", "dashboard", "pos", "support", "login", "onboarding", "site", "api", "design-system", "api-debug", "apply", "features"];

export default function StorefrontLayout({ children }: { children: React.ReactNode }) {
  const params = useParams();
  const rawSlug = typeof params?.slug === "string" ? params.slug : Array.isArray(params?.slug) ? params.slug[0] : "";
  const slug = rawSlug || "";

  if (slug && RESERVED_SLUGS.includes(slug.toString().toLowerCase())) {
    return <>{children}</>;
  }

  return (
    <StorefrontProvider slug={slug}>
      <LayoutContent>{children}</LayoutContent>
    </StorefrontProvider>
  );
}
