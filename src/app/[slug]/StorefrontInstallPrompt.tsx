"use client";

import React, { useState, useEffect } from "react";
import {
  Download, X, Share2, PlusSquare, ExternalLink, Smartphone, Check, ArrowRight,
  ShieldCheck, Sparkles
} from "lucide-react";
import { useStorefront } from "./StorefrontContext";

export default function StorefrontInstallPrompt() {
  const {
    slug,
    config,
    paymentSettings,
    selectedTheme,
    installModalOpen,
    setInstallModalOpen,
  } = useStorefront();

  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showBanner, setShowBanner] = useState(false);
  const [localModalOpen, setLocalModalOpen] = useState(false);
  const [isInIframe, setIsInIframe] = useState(false);
  const [isStandalone, setIsStandalone] = useState(false);
  const [isIOS, setIsIOS] = useState(false);
  const [isAndroid, setIsAndroid] = useState(false);

  const isModalVisible = installModalOpen || localModalOpen;

  const closeModal = () => {
    setLocalModalOpen(false);
    if (setInstallModalOpen) setInstallModalOpen(false);
  };

  const openModal = () => {
    setLocalModalOpen(true);
    if (setInstallModalOpen) setInstallModalOpen(true);
  };

  const storeName =
    paymentSettings?.businessName ||
    config?.heroTitle ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    slug ||
    "Store";

  const storeLogo = config?.logoImg;

  // Safe localStorage helper for iframe sandboxes
  const safeGet = (key: string): string | null => {
    try {
      return localStorage.getItem(key);
    } catch (_) {
      return null;
    }
  };

  const safeSet = (key: string, val: string) => {
    try {
      localStorage.setItem(key, val);
    } catch (_) {}
  };

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect iframe safely (handles cross-origin sandboxes)
    let inIframe = false;
    try {
      inIframe = window.self !== window.top;
    } catch (_) {
      inIframe = true;
    }
    setIsInIframe(inIframe);

    // In an iframe, the store is NEVER running standalone because it is embedded inside another page
    let standalone = false;
    try {
      standalone =
        !inIframe &&
        (window.matchMedia("(display-mode: standalone)").matches ||
          (window.navigator as any).standalone === true ||
          (typeof document !== "undefined" && document.referrer && document.referrer.includes("android-app://")));
    } catch (_) {
      standalone = false;
    }
    setIsStandalone(standalone);

    // Detect iOS & Android
    const ua = window.navigator.userAgent;
    const iOS =
      (/iPad|iPhone|iPod/.test(ua) ||
        (window.navigator.platform === "MacIntel" && window.navigator.maxTouchPoints > 1)) &&
      !(window as any).MSStream;
    setIsIOS(iOS);

    const android = /Android/.test(ua);
    setIsAndroid(android);

    // Check if dismissed recently (3 days cooldown)
    const dismissKey = `storefront_install_dismissed_${slug}`;
    const dismissedAt = safeGet(dismissKey);
    const isDismissed =
      dismissedAt && Date.now() - Number(dismissedAt) < 3 * 24 * 60 * 60 * 1000;

    // Check for ?action=install parameter (arrival from iframe breakout)
    const params = new URLSearchParams(window.location.search);
    const actionInstall = params.get("action") === "install";
    if (actionInstall) {
      openModal();
      try {
        const cleanUrl = window.location.pathname;
        window.history.replaceState({}, "", cleanUrl);
      } catch (_) {}
    }

    // Capture beforeinstallprompt (when available in top-level Chromium)
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!standalone && !isDismissed && !actionInstall) {
        setShowBanner(true);
      }
      if (actionInstall) {
        try {
          (e as any).prompt();
        } catch (_) {}
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // Show floating banner after 1.2s delay if not standalone and not dismissed
    let bannerTimer: NodeJS.Timeout | null = null;
    if (!standalone && !isDismissed && !actionInstall) {
      bannerTimer = setTimeout(() => {
        setShowBanner(true);
      }, 1200);
    }

    // Listen for custom trigger event
    const handleCustomTrigger = () => {
      openModal();
    };
    window.addEventListener("my247:open-install", handleCustomTrigger);
    document.addEventListener("my247:open-install", handleCustomTrigger);

    // Listen for successful installation
    const handleAppInstalled = () => {
      setIsStandalone(true);
      setShowBanner(false);
      closeModal();
    };
    window.addEventListener("appinstalled", handleAppInstalled);

    return () => {
      if (bannerTimer) clearTimeout(bannerTimer);
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      window.removeEventListener("my247:open-install", handleCustomTrigger);
      document.removeEventListener("my247:open-install", handleCustomTrigger);
      window.removeEventListener("appinstalled", handleAppInstalled);
    };
  }, [slug]);

  // Handle clicking Install on the floating banner
  const handleBannerInstall = () => {
    if (isInIframe || isIOS || !deferredPrompt) {
      openModal();
    } else {
      try {
        deferredPrompt.prompt();
        deferredPrompt.userChoice.then((choice: any) => {
          if (choice?.outcome === "accepted") {
            setShowBanner(false);
          }
          setDeferredPrompt(null);
        });
      } catch (_) {
        openModal();
      }
    }
  };

  // Handle dismissing floating banner
  const handleDismissBanner = () => {
    safeSet(`storefront_install_dismissed_${slug}`, Date.now().toString());
    setShowBanner(false);
  };

  // Action: Launch Direct Breakout to main window / new tab
  const handleOpenAndInstall = (newTab: boolean = true) => {
    const directUrl = `${window.location.origin}/${slug}?action=install`;
    if (newTab) {
      window.open(directUrl, "_blank");
    } else {
      if (window.top) {
        try {
          window.top.location.href = directUrl;
        } catch (_) {
          window.location.href = directUrl;
        }
      } else {
        window.location.href = directUrl;
      }
    }
    closeModal();
  };

  return (
    <>
      {/* ─── FLOATING INSTALL BANNER ─── */}
      {showBanner && !isStandalone && (
        <aside
          role="complementary"
          aria-label="Install App"
          style={{
            backgroundColor: selectedTheme.cardBg,
            borderColor: selectedTheme.border,
          }}
          className="fixed bottom-4 left-3 right-3 sm:left-auto sm:right-6 sm:w-96 z-[70] border rounded-2xl p-3.5 sm:p-4 shadow-2xl backdrop-blur-md flex items-center gap-3 animate-fade-in transition-all"
        >
          {/* Logo / Icon */}
          <div className="relative shrink-0">
            {storeLogo ? (
              <img
                src={storeLogo}
                alt={storeName}
                className="w-11 h-11 rounded-xl object-cover border border-black/5 shadow-xs"
              />
            ) : (
              <div
                style={{
                  backgroundColor: selectedTheme.buttonBg,
                  color: selectedTheme.buttonText,
                }}
                className="w-11 h-11 rounded-xl flex items-center justify-center font-serif text-base font-bold shadow-xs"
              >
                {storeName.slice(0, 1)}
              </div>
            )}
            <span
              style={{ backgroundColor: selectedTheme.accent }}
              className="absolute -bottom-1 -right-1 w-4 h-4 rounded-full flex items-center justify-center text-white text-[9px] shadow-xs"
            >
              <Smartphone className="w-2.5 h-2.5" />
            </span>
          </div>

          {/* Details */}
          <div className="flex-1 min-w-0">
            <div className="flex items-center gap-1.5">
              <h4
                style={{ color: selectedTheme.textForest }}
                className="text-xs font-bold truncate leading-tight"
              >
                Install {storeName} App
              </h4>
              <span className="bg-emerald-100 text-emerald-800 text-[8px] font-bold px-1.5 py-0.2 rounded-full uppercase tracking-wider shrink-0">
                PWA
              </span>
            </div>
            <p
              style={{ color: selectedTheme.textMuted }}
              className="text-[10px] leading-tight truncate mt-0.5"
            >
              {isInIframe
                ? "Tap to add store to home screen"
                : "1-tap ordering & fast checkout on your phone"}
            </p>

            <div className="flex items-center gap-2 mt-2">
              <button
                onClick={handleBannerInstall}
                style={{
                  backgroundColor: selectedTheme.buttonBg,
                  color: selectedTheme.buttonText,
                }}
                className="text-[10px] font-bold px-3 py-1.5 rounded-lg flex items-center gap-1 cursor-pointer hover:opacity-90 active:scale-95 transition-all shadow-xs"
              >
                <Download className="w-3 h-3" />
                Install
              </button>
              <button
                onClick={handleDismissBanner}
                style={{ color: selectedTheme.textMuted }}
                className="text-[10px] font-semibold hover:underline cursor-pointer px-1 py-1"
              >
                Later
              </button>
            </div>
          </div>

          {/* Close X */}
          <button
            onClick={handleDismissBanner}
            aria-label="Dismiss banner"
            className="w-6 h-6 rounded-full hover:bg-black/5 flex items-center justify-center text-gray-400 hover:text-gray-700 cursor-pointer shrink-0 -mt-6"
          >
            <X className="w-3.5 h-3.5" />
          </button>
        </aside>
      )}

      {/* ─── INTERACTIVE INSTALL / BREAKOUT MODAL ─── */}
      {isModalVisible && (
        <div className="fixed inset-0 z-[80] flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs animate-fade-in">
          <div
            style={{
              backgroundColor: selectedTheme.cardBg,
              borderColor: selectedTheme.border,
            }}
            className="relative w-full max-w-md border rounded-3xl p-6 sm:p-8 shadow-2xl space-y-6 text-center animate-scale-in"
          >
            {/* Close button */}
            <button
              onClick={closeModal}
              className="absolute top-4 right-4 w-8 h-8 rounded-full hover:bg-black/5 flex items-center justify-center text-gray-500 hover:text-black cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>

            {/* App Icon */}
            <div className="mx-auto w-16 h-16 sm:w-20 sm:h-20 rounded-2xl overflow-hidden shadow-lg border border-black/10 flex items-center justify-center bg-white relative">
              {storeLogo ? (
                <img src={storeLogo} alt={storeName} className="w-full h-full object-cover" />
              ) : (
                <div
                  style={{
                    backgroundColor: selectedTheme.buttonBg,
                    color: selectedTheme.buttonText,
                  }}
                  className="w-full h-full flex items-center justify-center font-serif text-2xl font-bold"
                >
                  {storeName.slice(0, 1)}
                </div>
              )}
            </div>

            {/* Titles */}
            <div className="space-y-1.5">
              <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider bg-emerald-100 text-emerald-800">
                <ShieldCheck className="w-3 h-3 text-emerald-600" />
                Verified Progressive Web App
              </div>
              <h3
                style={{ color: selectedTheme.textForest }}
                className="font-serif text-xl sm:text-2xl font-bold"
              >
                Install {storeName} App
              </h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed max-w-sm mx-auto">
                Add to your phone or desktop home screen for instant access, instant checkout, and offline catalog browsing.
              </p>
            </div>

            {/* Condition 1: When running inside Iframe / Frameset */}
            {isInIframe && (
              <div
                style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.tagBg }}
                className="border rounded-2xl p-4 text-left space-y-3"
              >
                <div className="flex items-center gap-2">
                  <ExternalLink className="w-4 h-4" style={{ color: selectedTheme.accent }} />
                  <span
                    style={{ color: selectedTheme.textForest }}
                    className="text-xs font-bold"
                  >
                    Custom Domain Frame Detected
                  </span>
                </div>
                <p style={{ color: selectedTheme.textMuted }} className="text-[11px] leading-relaxed">
                  Browser security requires opening the store directly in your browser to install it onto your device home screen.
                </p>

                <div className="space-y-2 pt-1">
                  <button
                    onClick={() => handleOpenAndInstall(true)}
                    style={{
                      backgroundColor: selectedTheme.buttonBg,
                      color: selectedTheme.buttonText,
                    }}
                    className="w-full py-3 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md hover:opacity-90 active:scale-98 transition-all"
                  >
                    <span>Open & Install App</span>
                    <ArrowRight className="w-4 h-4" />
                  </button>

                  <button
                    onClick={() => handleOpenAndInstall(false)}
                    style={{
                      borderColor: selectedTheme.border,
                      color: selectedTheme.textForest,
                    }}
                    className="w-full py-2 border rounded-xl font-semibold text-[11px] hover:bg-black/5 cursor-pointer transition-colors"
                  >
                    Switch to Full Screen (Same Tab)
                  </button>
                </div>
              </div>
            )}

            {/* Condition 2: iOS Safari Instructions (When not in iframe or already broken out) */}
            {!isInIframe && isIOS && (
              <div
                style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.tagBg }}
                className="border rounded-2xl p-4 text-left space-y-3"
              >
                <span
                  style={{ color: selectedTheme.textForest }}
                  className="text-xs font-bold block"
                >
                  How to install on iPhone & iPad:
                </span>
                <ol className="text-xs space-y-2.5 text-gray-700">
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      1
                    </span>
                    <span>
                      Tap the <strong className="font-bold">Share</strong> button{" "}
                      <Share2 className="w-3.5 h-3.5 inline mx-1 text-blue-600" /> at the bottom of Safari.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      2
                    </span>
                    <span>
                      Scroll down and tap <strong className="font-bold">Add to Home Screen</strong>{" "}
                      <PlusSquare className="w-3.5 h-3.5 inline mx-1" />.
                    </span>
                  </li>
                  <li className="flex items-start gap-2.5">
                    <span className="w-5 h-5 rounded-full bg-black/10 flex items-center justify-center font-bold text-[10px] shrink-0 mt-0.5">
                      3
                    </span>
                    <span>
                      Tap <strong className="font-bold">Add</strong> in the top-right corner.
                    </span>
                  </li>
                </ol>
              </div>
            )}

            {/* Condition 3: Android / Chrome native prompt available outside iframe */}
            {!isInIframe && !isIOS && deferredPrompt && (
              <div className="space-y-3">
                <button
                  onClick={() => {
                    deferredPrompt.prompt();
                    deferredPrompt.userChoice.then((choice: any) => {
                      if (choice?.outcome === "accepted") {
                        closeModal();
                      }
                      setDeferredPrompt(null);
                    });
                  }}
                  style={{
                    backgroundColor: selectedTheme.buttonBg,
                    color: selectedTheme.buttonText,
                  }}
                  className="w-full py-3.5 rounded-xl font-bold text-xs uppercase tracking-wider flex items-center justify-center gap-2 cursor-pointer shadow-md hover:opacity-90 active:scale-98 transition-all"
                >
                  <Download className="w-4 h-4" />
                  <span>Tap to Confirm Installation</span>
                </button>
              </div>
            )}

            {/* Condition 4: Desktop Chrome / Edge address bar tip */}
            {!isInIframe && !isIOS && !deferredPrompt && (
              <div
                style={{ borderColor: selectedTheme.border, backgroundColor: selectedTheme.tagBg }}
                className="border rounded-2xl p-4 text-left space-y-2 text-xs"
              >
                <span style={{ color: selectedTheme.textForest }} className="font-bold block">
                  Desktop App Installation:
                </span>
                <p style={{ color: selectedTheme.textMuted }} className="text-[11px] leading-relaxed">
                  Look for the <strong className="font-bold">Install (⊕)</strong> icon in your browser&apos;s address bar next to the URL, or click your browser menu (⋮) and select <strong className="font-bold">Install {storeName}</strong>.
                </p>
              </div>
            )}

            {/* Features check list */}
            <div className="grid grid-cols-3 gap-2 pt-2 border-t text-[10px] text-gray-500" style={{ borderColor: selectedTheme.border }}>
              <div className="flex flex-col items-center gap-1">
                <span className="text-base">⚡</span>
                <span>Fast Loading</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-base">🛍️</span>
                <span>1-Tap Reorder</span>
              </div>
              <div className="flex flex-col items-center gap-1">
                <span className="text-base">🔔</span>
                <span>Order Status</span>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
