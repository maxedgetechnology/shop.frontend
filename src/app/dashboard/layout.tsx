"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useCallback } from "react";
import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { CURRENCIES, getCurrencySymbol } from "@/lib/currencies";
import {
  LayoutDashboard, ClipboardList, UtensilsCrossed, QrCode, Globe,
  Truck, Users, Megaphone, Star, Package, UserCog, BarChart2,
  CreditCard, Settings, ChevronLeft, ChevronRight, Bell, BellOff, LogOut,
  Utensils, MonitorSmartphone, ExternalLink, ChevronDown, ShieldAlert, Loader2,
  Clock, X, Check, Lock, Sparkles, HelpCircle, AlertTriangle, ShoppingBag, Menu, Plus, Building, Film, Download
} from "lucide-react";

const NAV_CATEGORIES = [
  {
    category: "Platform Admin",
    items: [
      { icon: Users, label: "Platform Merchants", desc: "Manage registered store merchants", href: "/dashboard/platform-admin?tab=merchants" },
      { icon: CreditCard, label: "Platform Billing", desc: "View platform subscriptions & revenue", href: "/dashboard/platform-admin?tab=billing" },
      { icon: BarChart2, label: "Platform Analytics", desc: "Global system performance & stats", href: "/dashboard/platform-admin?tab=analytics" },
      { icon: ShieldAlert, label: "Platform Admin", desc: "Super admin controls and tools", href: "/dashboard/platform-admin" },
    ]
  },
  {
    category: "Selling",
    items: [
      { icon: LayoutDashboard, label: "Home", desc: "Store performance and summary", href: "/dashboard" },
      { icon: ClipboardList, label: "Orders", desc: "Track and manage customer orders", href: "/dashboard/orders" },
      { icon: Truck, label: "Deliveries", desc: "Driver assignment & dispatch status", href: "/dashboard/delivery" },
      { icon: Globe, label: "My Website", desc: "Customize and view your online store", href: "/dashboard/website" },
      { icon: Film, label: "Video Gallery", desc: "Showcase videos on your storefront", href: "/dashboard/gallery" },
      { icon: QrCode, label: "QR Code", desc: "Print QR code for instant checkout", href: "/dashboard/qr-menu" },
      { icon: MonitorSmartphone, label: "Live Sales", desc: "Host live video shopping streams", href: "/dashboard/live-shopping" },
    ],
  },
  {
    category: "Stock",
    items: [
      { icon: ShoppingBag, label: "Products", desc: "Add, edit, and manage store items", href: "/dashboard/products" },
    ],
  },
  {
    category: "Customers",
    items: [
      { icon: Users, label: "Customers", desc: "View customer list and order history", href: "/dashboard/customers" },
      { icon: Star, label: "Reviews", desc: "Customer ratings and feedback", href: "/dashboard/reviews" },
      { icon: Megaphone, label: "Discounts & Ads", desc: "Promotions, coupons, and marketing", href: "/dashboard/marketing" },
    ],
  },
  {
    category: "Money",
    items: [
      { icon: CreditCard, label: "Payouts", desc: "Bank accounts & payment collection", href: "/dashboard/payments" },
      { icon: BarChart2, label: "Sales Reports", desc: "Revenue analytics & income charts", href: "/dashboard/reports" },
      { icon: Sparkles, label: "AI Helper", desc: "Smart AI insights for your business", href: "/dashboard/ai-sales-assistant" },
    ],
  },
  {
    category: "Setup",
    items: [
      { icon: UserCog, label: "My Staff", desc: "Team members & cashier logins", href: "/dashboard/staff" },
      { icon: Settings, label: "Settings", desc: "Store name, logo, and bank details", href: "/dashboard/settings" },
      { icon: Building, label: "My Stores", desc: "Switch between your store locations", href: "/dashboard/businesses" },
    ],
  },
];

function useLiveClock() {
  const [time, setTime] = useState("");
  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setTime(now.toLocaleTimeString("en-NG", { hour: "2-digit", minute: "2-digit" }));
    };
    tick();
    const id = setInterval(tick, 1000);
    return () => clearInterval(id);
  }, []);
  return time;
}

function greeting(name: string) {
  const h = new Date().getHours();
  const salut = h < 12 ? "Good morning" : h < 17 ? "Good afternoon" : "Good evening";
  return `${salut}, ${name} 👋`;
}

const DEFAULT_ROLE_PERMISSIONS: Record<string, string[]> = {
  Owner: ["POS", "Orders", "Menu", "Products", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments", "Settings"],
  Admin: ["POS", "Orders", "Menu", "Products", "Delivery", "Customers", "Marketing", "Inventory", "Staff", "Reports", "Payments"],
  "Store Manager": ["POS", "Orders", "Menu", "Products", "Delivery", "Customers", "Marketing", "Inventory", "Staff"],
  "Fulfillment Specialist": ["Orders", "Delivery", "Inventory"],
  "Catalog Manager": ["Menu", "Products", "Inventory"],
  "Support Agent": ["POS", "Orders", "Customers"],
  "Marketing Manager": ["Customers", "Marketing"],
  // Legacy roles
  Manager: ["POS", "Orders", "Menu", "Products", "Delivery", "Customers", "Marketing", "Inventory", "Staff"],
  Chef: ["Orders", "Menu", "Products", "Inventory"],
  Driver: ["Delivery"],
  Cashier: ["POS", "Orders"],
};

function isNavAllowed(label: string, allowedModules: string[], userRole: string): boolean {
  if (userRole === "PlatformAdmin") {
    return ["Platform Merchants", "Platform Billing", "Platform Analytics", "Platform Admin"].includes(label);
  }
  if (["Platform Merchants", "Platform Billing", "Platform Analytics", "Platform Admin"].includes(label)) return false;
  if (label === "Home" || label === "Dashboard") return true;
  if (label === "Orders") return allowedModules.includes("Orders");
  if (label === "Menu" || label === "Products" || label === "QR Menu" || label === "Storefront QR" || label === "QR Code") {
    return allowedModules.includes("Products") || allowedModules.includes("Menu");
  }
  if (label === "Website" || label === "My Website" || label === "Video Gallery") return allowedModules.includes("Settings");
  if (label === "Live Shopping" || label === "Live Sales") return allowedModules.includes("Products") || allowedModules.includes("Settings");
  if (label === "Delivery" || label === "Deliveries") return allowedModules.includes("Delivery");
  if (label === "Customers" || label === "Reviews") return allowedModules.includes("Customers");
  if (label === "Marketing" || label === "Discounts & Ads") return allowedModules.includes("Marketing");
  if (label === "Staff" || label === "My Staff") return allowedModules.includes("Staff");
  if (label === "Reports" || label === "Sales Reports") return allowedModules.includes("Reports");
  if (label === "AI Sales Assistant" || label === "AI Helper") return allowedModules.includes("Reports");
  if (label === "Payments" || label === "Payouts") return allowedModules.includes("Payments");
  if (label === "Settings") return allowedModules.includes("Settings");
  if (label === "My Stores" || label === "My Businesses") return true;
  return false;
}

function getModuleForPath(pathname: string): string | null {
  if (pathname.startsWith("/dashboard/orders")) return "Orders";
  if (pathname.startsWith("/dashboard/menu") || pathname.startsWith("/dashboard/products") || pathname.startsWith("/dashboard/qr-menu")) {
    return "Products";
  }
  if (pathname.startsWith("/dashboard/live-shopping")) return "Products";
  if (pathname.startsWith("/dashboard/website") || pathname.startsWith("/dashboard/settings")) return "Settings";
  if (pathname.startsWith("/dashboard/delivery")) return "Delivery";
  if (pathname.startsWith("/dashboard/customers") || pathname.startsWith("/dashboard/reviews")) return "Customers";
  if (pathname.startsWith("/dashboard/marketing")) return "Marketing";
  if (pathname.startsWith("/dashboard/staff")) return "Staff";
  if (pathname.startsWith("/dashboard/reports")) return "Reports";
  if (pathname.startsWith("/dashboard/payments")) return "Payments";
  return null;
}

function checkAndMarkSoundPlayed(orderId: string): boolean {
  if (typeof window === "undefined") return false;
  try {
    const key = "my247_played_orders";
    const played = localStorage.getItem(key);
    let list = [];
    if (played) {
      list = JSON.parse(played);
      if (!Array.isArray(list)) list = [];
    }
    if (list.includes(orderId)) {
      return true; // Already played
    }
    list.push(orderId);
    if (list.length > 100) {
      list = list.slice(list.length - 100);
    }
    localStorage.setItem(key, JSON.stringify(list));
    return false; // Not played before, marked as played
  } catch (e) {
    return false;
  }
}

export default function DashboardLayout({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const [currentTab, setCurrentTab] = useState("merchants");

  useEffect(() => {
    const handleUrlChange = () => {
      const params = new URLSearchParams(window.location.search);
      setCurrentTab(params.get("tab") || "merchants");
    };
    handleUrlChange();
    window.addEventListener("popstate", handleUrlChange);
    const interval = setInterval(handleUrlChange, 500);
    return () => {
      window.removeEventListener("popstate", handleUrlChange);
      clearInterval(interval);
    };
  }, [pathname]);

  const [collapsed, setCollapsed] = useState(false);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);
  const [currentUser, setCurrentUser] = useState("Store Owner");
  const [liveSlug, setLiveSlug] = useState("");
  const [userRole, setUserRole] = useState("Owner");
  const [allowedModules, setAllowedModules] = useState<string[]>([]);
  const [loadingPermissions, setLoadingPermissions] = useState(true);
  const [loadingSettings, setLoadingSettings] = useState(true);
  const time = useLiveClock();

  // Sound notifications state
  const [notificationsEnabled, setNotificationsEnabled] = useState(true);

  // Currency Setup Modal states
  const [showCurrencyModal, setShowCurrencyModal] = useState(false);
  const [selectedCurrency, setSelectedCurrency] = useState<any>(null);
  const [currencySearch, setCurrencySearch] = useState("");
  const [savingCurrency, setSavingCurrency] = useState(false);

  // Onboarding trial / Conversion engine state
  const [welcomeSeen, setWelcomeSeen] = useState(true);
  const [demoMode, setDemoMode] = useState(false);
  const [trialStart, setTrialStart] = useState<number | null>(null);
  const [trialExpired, setTrialExpired] = useState(false);
  const [subscribed, setSubscribed] = useState(false);
  const [trialExtended, setTrialExtended] = useState(false);
  const [credits, setCredits] = useState<number>(0);
  const [isPremium, setIsPremium] = useState(false);
  const [purchaseCreditsAmount, setPurchaseCreditsAmount] = useState<number>(5000);
  const [country, setCountry] = useState<string>("");
  const [setupFeePaid, setSetupFeePaid] = useState<boolean>(true);

  const [unseenReferrals, setUnseenReferrals] = useState<string[]>([]);
  const [showReferralModal, setShowReferralModal] = useState(false);

  // Billing and subscription modal states
  const [showSubscriptionModal, setShowSubscriptionModal] = useState(false);
  const [showRecoveryModal, setShowRecoveryModal] = useState(false);
  const [billingCurrency, setBillingCurrency] = useState<"NGN" | "USD">("USD");
  const [hasDiscountOffer, setHasDiscountOffer] = useState(false);
  const [discountAccepted, setDiscountAccepted] = useState(false);
  const [remainingTimeText, setRemainingTimeText] = useState("");

  // PWA Install prompt state
  const [deferredPrompt, setDeferredPrompt] = useState<any>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  // Business Switcher states
  const [childBusinesses, setChildBusinesses] = useState<any[]>([]);
  const [isChildContext, setIsChildContext] = useState(false);
  const [parentName, setParentName] = useState("");
  const [showAddBusinessModal, setShowAddBusinessModal] = useState(false);
  const [newBusinessName, setNewBusinessName] = useState("");
  const [newBusinessEmail, setNewBusinessEmail] = useState("");
  const [newBusinessPassword, setNewBusinessPassword] = useState("");
  const [modalLoading, setModalLoading] = useState(false);
  const [modalError, setModalError] = useState("");

  useEffect(() => {
    if (typeof window === "undefined") return;

    // Detect if already running as standalone PWA
    const isStandalone =
      window.matchMedia("(display-mode: standalone)").matches ||
      (window.navigator as any).standalone === true;

    // Clear old permanent dismissed flag if present
    if (localStorage.getItem("my247_install_dismissed")) {
      localStorage.removeItem("my247_install_dismissed");
    }

    const dismissedAt = localStorage.getItem("my247_install_dismissed_at");
    const isRecentlyDismissed =
      dismissedAt && Date.now() - Number(dismissedAt) < 7 * 24 * 60 * 60 * 1000;

    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      setDeferredPrompt(e);
      if (!isStandalone && !isRecentlyDismissed) {
        setShowInstallBanner(true);
      }
    };

    window.addEventListener("beforeinstallprompt", handleBeforeInstallPrompt);

    // If inside an iframe or on iOS where beforeinstallprompt does not fire
    const inIframe = window.self !== window.top;
    const isIOS = /iPhone|iPad|iPod/.test(window.navigator.userAgent);
    if ((inIframe || isIOS) && !isStandalone && !isRecentlyDismissed) {
      const timer = setTimeout(() => setShowInstallBanner(true), 2500);
      return () => {
        clearTimeout(timer);
        window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
      };
    }

    return () => {
      window.removeEventListener("beforeinstallprompt", handleBeforeInstallPrompt);
    };
  }, []);

  const handleInstallClick = async () => {
    if (deferredPrompt) {
      deferredPrompt.prompt();
      const { outcome } = await deferredPrompt.userChoice;
      console.log(`User response to PWA install prompt: ${outcome}`);
      setDeferredPrompt(null);
      setShowInstallBanner(false);
      return;
    }

    // Fallback if deferredPrompt is null (iframe, iOS, or browser address bar)
    const inIframe = typeof window !== "undefined" && window.self !== window.top;
    if (inIframe) {
      window.open(window.location.origin + "/dashboard?action=install", "_blank");
      setShowInstallBanner(false);
      return;
    }

    const isIOS = typeof window !== "undefined" && /iPhone|iPad|iPod/.test(navigator.userAgent);
    if (isIOS) {
      alert("To install 247Shop on your iPhone:\n1. Tap the Share button (⎋) at the bottom of Safari\n2. Scroll and tap 'Add to Home Screen' (⊞)");
      setShowInstallBanner(false);
      return;
    }

    alert("To install 247Shop:\nLook for the Install (⊕) icon in your browser's address bar next to the URL, or select 'Install 247Shop' from the browser menu (⋮).");
    setShowInstallBanner(false);
  };

  const handleDismissInstall = () => {
    localStorage.setItem("my247_install_dismissed_at", Date.now().toString());
    setShowInstallBanner(false);
  };

  // Setup Progress Checklist
  const [checklist, setChecklist] = useState({
    profile: true,
    product: false,
    category: false,
    payment: false,
    published: false,
  });

  const refreshSettings = useCallback(() => {
    const tokenVal = localStorage.getItem("jwt_token");
    if (!tokenVal) return;
    fetch(apiUrl("/settings"), {
      headers: {
        Authorization: `Bearer ${tokenVal}`,
        "Content-Type": "application/json",
      },
    })
      .then((r) => r.ok ? r.json() : null)
      .then((data) => {
        if (data) {
          if (data.country !== undefined) {
            setCountry(data.country);
            localStorage.setItem("my247_country", data.country);
          }
          if (data.setupFeePaid !== undefined) {
            setSetupFeePaid(data.setupFeePaid);
          }
          if (data.plan !== undefined) {
            localStorage.setItem("my247_plan", data.plan);
            setIsPremium(data.plan === "Premium");
          }
          if (data.credits !== undefined && data.credits !== null) {
            setCredits(data.credits);
            localStorage.setItem("my247_credits", data.credits.toString());
          }
        }
      })
      .catch(() => { });
  }, []);

  const handlePayLayoutSetupFee = async () => {
    try {
      localStorage.setItem("my247_pending_setup_fee_payment", "true");
      const callbackUrl = `${window.location.origin}/dashboard`;
      let email = localStorage.getItem("jwt_email") || "";
      if (!email.includes("@")) {
        throw new Error("No valid email found in session. Please log in again.");
      }
      const tokenVal = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl("/payments/stripe/setup-fee-session"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${tokenVal}`,
        },
        body: JSON.stringify({ email, callbackUrl }),
      });

      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to initialize Stripe setup fee payment.");
      }

      const data = await res.json();
      window.location.href = data.checkoutUrl;
    } catch (err: any) {
      alert(err.message || "An error occurred while initiating setup fee payment.");
    }
  };

  useEffect(() => {
    window.addEventListener("my247_state_update", refreshSettings);
    return () => window.removeEventListener("my247_state_update", refreshSettings);
  }, [refreshSettings]);

  // Load sound notification preference
  useEffect(() => {
    if (typeof window !== "undefined") {
      const saved = localStorage.getItem("my247_sound_enabled");
      if (saved === "false") {
        setNotificationsEnabled(false);
      }
    }
  }, []);

  // Poll for new pending/held storefront orders to play sound and trigger real-time UI refresh
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;

    const seenOrderIds = new Set<string>();
    let isInitialFetch = true;

    const checkNewOrders = async () => {
      try {
        const currentToken = localStorage.getItem("jwt_token");
        if (!currentToken) return;

        const res = await fetch(apiUrl("/orders/held"), {
          headers: {
            Authorization: `Bearer ${currentToken}`,
          },
        });
        if (!res.ok) return;

        const data = await res.json();
        if (!Array.isArray(data)) return;

        let hasNewOrder = false;

        data.forEach((order: any) => {
          if (!seenOrderIds.has(order._id)) {
            // Check if it's new and hasn't been played in this tab or any other active tab
            if (!isInitialFetch) {
              const alreadyPlayed = checkAndMarkSoundPlayed(order._id);
              if (!alreadyPlayed) {
                hasNewOrder = true;
              }
            } else {
              // On initial load, mark existing active held orders as played so we don't spam the merchant on reload
              checkAndMarkSoundPlayed(order._id);
            }
            seenOrderIds.add(order._id);
          }
        });

        isInitialFetch = false;

        if (hasNewOrder) {
          const isSoundEnabled = localStorage.getItem("my247_sound_enabled") !== "false";
          if (isSoundEnabled) {
            const audio = new Audio("/new-order.mp3");
            audio.play().catch((err) => {
              console.warn("Sound autoplay was blocked or failed:", err);
            });
          }
          // Dispatch custom event to notify other components/pages to update their data (e.g. OrdersPage)
          window.dispatchEvent(new Event("my247_state_update"));
        }
      } catch (err) {
        console.error("Failed to check for new storefront orders:", err);
      }
    };

    // Run first check immediately
    checkNewOrders();

    // Check periodically every 10 seconds
    const intervalId = setInterval(checkNewOrders, 10000);

    return () => clearInterval(intervalId);
  }, []);

  useEffect(() => {
    const u = localStorage.getItem("current_user");
    if (u) setCurrentUser(u);

    const cached = localStorage.getItem("website_slug");
    if (cached) setLiveSlug(cached);

    const role = localStorage.getItem("user_role") || "Owner";
    setUserRole(role);

    const plan = localStorage.getItem("my247_plan") || "Basic";
    setIsPremium(plan === "Premium");

    if (role === "Owner") {
      setAllowedModules(DEFAULT_ROLE_PERMISSIONS.Owner);
      setLoadingPermissions(false);
    } else {
      const token = localStorage.getItem("jwt_token");
      if (token) {
        fetch(apiUrl("/staff/permissions"), {
          headers: {
            Authorization: `Bearer ${token}`,
            "Content-Type": "application/json",
          },
        })
          .then((r) => r.ok ? r.json() : null)
          .then((data) => {
            if (data) {
              const perms = data[role] || DEFAULT_ROLE_PERMISSIONS[role] || [];
              setAllowedModules(perms);
            } else {
              setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
            }
          })
          .catch(() => {
            setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
          })
          .finally(() => {
            setLoadingPermissions(false);
          });
      } else {
        setAllowedModules(DEFAULT_ROLE_PERMISSIONS[role] || []);
        setLoadingPermissions(false);
      }
    }

    const token = localStorage.getItem("jwt_token");
    if (token) {
      fetch(apiUrl("/website"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data?.slug) {
            setLiveSlug(data.slug);
            localStorage.setItem("website_slug", data.slug);
          } else {
            setLiveSlug("");
            localStorage.removeItem("website_slug");
          }
        })
        .catch(() => { });
    }

    // Fetch settings from API first to sync database settings to localStorage if logged in
    if (token) {
      fetch(apiUrl("/settings"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      })
        .then((r) => r.ok ? r.json() : null)
        .then((data) => {
          if (data) {
            if (data.trialStart !== undefined && data.trialStart !== null) {
              localStorage.setItem("my247_trial_start", data.trialStart.toString());
            }
            if (data.welcomeSeen !== undefined) {
              localStorage.setItem("my247_welcome_seen", data.welcomeSeen ? "true" : "false");
            }
            if (data.subscribed !== undefined) {
              localStorage.setItem("my247_subscribed", data.subscribed ? "true" : "false");
            }
            if (data.trialExtended !== undefined) {
              localStorage.setItem("my247_extended", data.trialExtended ? "true" : "false");
            }
            if (data.currency !== undefined) {
              localStorage.setItem("my247_currency", data.currency);
            }
            if (data.hasSetCurrency !== undefined) {
              localStorage.setItem("my247_has_set_currency", data.hasSetCurrency ? "true" : "false");
              if (!data.hasSetCurrency) {
                setShowCurrencyModal(true);
              }
            }
            if (data.demoMode !== undefined) {
              localStorage.setItem("my247_demo_mode", data.demoMode ? "true" : "false");
            }
            if (data.discountApplied !== undefined) {
              localStorage.setItem("my247_discount_applied", data.discountApplied ? "true" : "false");
            }
            if (data.credits !== undefined) {
              setCredits(data.credits);
              localStorage.setItem("my247_credits", data.credits.toString());
            }
            if (data.country !== undefined) {
              setCountry(data.country);
              localStorage.setItem("my247_country", data.country);
            }
            if (data.plan !== undefined) {
              localStorage.setItem("my247_plan", data.plan);
              setIsPremium(data.plan === "Premium");
            }
            if (data.setupFeePaid !== undefined) {
              setSetupFeePaid(data.setupFeePaid);
            }
            if (data.unseenReferrals && data.unseenReferrals.length > 0) {
              setUnseenReferrals(data.unseenReferrals);
              setShowReferralModal(true);
            }

            // Sync local React states
            setWelcomeSeen(localStorage.getItem("my247_welcome_seen") === "true");
            setDemoMode(localStorage.getItem("my247_demo_mode") === "true");
            const startVal = localStorage.getItem("my247_trial_start");
            setTrialStart(startVal ? parseInt(startVal) : null);
            setSubscribed(localStorage.getItem("my247_subscribed") === "true");
            setTrialExtended(localStorage.getItem("my247_extended") === "true");
            setBillingCurrency((localStorage.getItem("my247_currency") || "NGN") as "NGN" | "USD");
            setCountry(localStorage.getItem("my247_country") || "");
            const storedCredits = localStorage.getItem("my247_credits");
            if (storedCredits !== null) {
              setCredits(parseInt(storedCredits));
            }
            setIsPremium(localStorage.getItem("my247_plan") === "Premium");

            window.dispatchEvent(new Event("my247_state_update"));
          }
        })
        .catch(() => { })
        .finally(() => {
          setLoadingSettings(false);
        });
    } else {
      setLoadingSettings(false);
    }

    // Trial state loads
    const welcome = localStorage.getItem("my247_welcome_seen") === "true";
    setWelcomeSeen(welcome);

    const demo = localStorage.getItem("my247_demo_mode") === "true";
    setDemoMode(demo);

    let startVal = localStorage.getItem("my247_trial_start");
    if (!startVal && welcome) {
      startVal = Date.now().toString();
      localStorage.setItem("my247_trial_start", startVal);
    }
    setTrialStart(startVal ? parseInt(startVal) : null);

    const sub = localStorage.getItem("my247_subscribed") === "true";
    setSubscribed(sub);

    const ext = localStorage.getItem("my247_extended") === "true";
    setTrialExtended(ext);

    const storedCurr = localStorage.getItem("my247_currency") || "NGN";
    setBillingCurrency(storedCurr as "NGN" | "USD");
    // Handle redirect success from Stripe/Paystack credit purchase
    const params = new URLSearchParams(window.location.search);
    const status = params.get("status");
    const pMethod = params.get("payment_method");
    if (status === "success" && pMethod) {
      const pendingCredits = localStorage.getItem("my247_pending_credits_purchase");
      const pendingPlatformFee = localStorage.getItem("my247_pending_platform_fee_payment");
      const pendingSetupFee = localStorage.getItem("my247_pending_setup_fee_payment");
      const activeToken = localStorage.getItem("jwt_token");

      if (pendingCredits && activeToken) {
        const creditsVal = parseInt(pendingCredits);
        const costVal = parseFloat(localStorage.getItem("my247_pending_credits_cost") || "0");
        const currencyVal = localStorage.getItem("my247_pending_credits_currency") || "NGN";

        localStorage.removeItem("my247_pending_credits_purchase");
        localStorage.removeItem("my247_pending_credits_cost");
        localStorage.removeItem("my247_pending_credits_currency");

        fetch(apiUrl("/payments/purchase-credits"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            credits: creditsVal,
            cost: costVal,
            currency: currencyVal,
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              setCredits(data.credits);
              localStorage.setItem("my247_credits", data.credits.toString());
              alert(`Success! You have purchased ${creditsVal.toLocaleString()} credits. Your balance is now ${data.credits.toLocaleString()} credits.`);
              window.dispatchEvent(new Event("my247_state_update"));
            }
          })
          .catch((err) => console.error("Error confirming credit purchase:", err))
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      } else if (pendingPlatformFee && activeToken) {
        const amountUsd = parseFloat(pendingPlatformFee);
        localStorage.removeItem("my247_pending_platform_fee_payment");
        fetch(apiUrl("/payments/pay-platform-fee"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            amountUsd,
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              alert(`Success! You have paid $${amountUsd.toFixed(2)} USD towards your annual platform fee.`);
              refreshSettings();
            }
          })
          .catch((err) => console.error("Error confirming platform fee payment:", err))
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      } else if (pendingSetupFee && activeToken) {
        localStorage.removeItem("my247_pending_setup_fee_payment");
        fetch(apiUrl("/payments/pay-setup-fee"), {
          method: "POST",
          headers: {
            Authorization: `Bearer ${activeToken}`,
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            paymentMethod: pMethod,
          }),
        })
          .then((r) => (r.ok ? r.json() : null))
          .then((data) => {
            if (data) {
              alert(`Success! Your one-time UK setup fee of £50.00 GBP has been paid.`);
              refreshSettings();
            }
          })
          .finally(() => {
            window.history.replaceState({}, document.title, "/dashboard");
          });
      }
    }

    const updateChecklist = () => {
      const hasAddedProduct = localStorage.getItem("my247_added_product") === "true";
      const hasCreatedCat = localStorage.getItem("my247_created_category") === "true";
      const hasPayment = !!localStorage.getItem("bank_name");
      const hasPublished = !!localStorage.getItem("website_slug");
      setChecklist({
        profile: true,
        product: hasAddedProduct,
        category: hasCreatedCat,
        payment: hasPayment,
        published: hasPublished,
      });
    };
    updateChecklist();

    const openSubscription = () => {
      setShowSubscriptionModal(true);
    };

    window.addEventListener("storage", updateChecklist);
    window.addEventListener("my247_state_update", updateChecklist);
    window.addEventListener("my247_open_subscription", openSubscription);

    return () => {
      window.removeEventListener("storage", updateChecklist);
      window.removeEventListener("my247_state_update", updateChecklist);
      window.removeEventListener("my247_open_subscription", openSubscription);
    };
  }, [welcomeSeen]);



  const syncSettingsToBackend = (payload: any) => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    if (!token) return;
    fetch(apiUrl("/settings"), {
      method: "PUT",
      headers: {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      },
      body: JSON.stringify(payload),
    })
      .then((r) => r.ok ? r.json() : null)
      .catch(() => { });
  };

  const handleDismissReferrals = async () => {
    setShowReferralModal(false);
    const activeToken = localStorage.getItem("jwt_token");
    if (!activeToken) return;
    try {
      await fetch(apiUrl("/settings/dismiss-referrals"), {
        method: "POST",
        headers: {
          Authorization: `Bearer ${activeToken}`,
          "Content-Type": "application/json",
        },
      });
    } catch (e) {
      console.error("Failed to dismiss referrals:", e);
    }
  };

  const signOut = () => {
    localStorage.removeItem("current_user");
    localStorage.removeItem("website_slug");
    localStorage.removeItem("user_role");
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("parent_jwt_token");
    localStorage.removeItem("parent_user_name");
    localStorage.removeItem("parent_user_id");
    router.push("/");
  };

  // Load workspace child businesses
  const fetchChildBusinesses = async () => {
    const activeToken = localStorage.getItem("parent_jwt_token") || localStorage.getItem("jwt_token");
    if (!activeToken) return;
    try {
      const res = await fetch(apiUrl("/auth/child-businesses"), {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (res.ok) {
        const list = await res.json();
        setChildBusinesses(list);
      }
    } catch (_) { }
  };

  useEffect(() => {
    setIsChildContext(!!localStorage.getItem("parent_jwt_token"));
    setParentName(localStorage.getItem("parent_user_name") || "");
    fetchChildBusinesses();
  }, []);

  const handleSwitchBusiness = async (targetUserId: string) => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;
    try {
      const res = await fetch(apiUrl("/auth/switch-business"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ targetUserId })
      });
      if (res.ok) {
        const data = await res.json();
        // Save current parent state if not already switched
        if (!localStorage.getItem("parent_jwt_token")) {
          localStorage.setItem("parent_jwt_token", token);
          localStorage.setItem("parent_user_name", localStorage.getItem("current_user") || "Parent Owner");
          localStorage.setItem("parent_user_id", localStorage.getItem("user_id") || "");
        }

        // Save new token & session
        localStorage.setItem("jwt_token", data.access_token);
        localStorage.setItem("current_user", data.user.name);
        localStorage.setItem("user_role", data.user.role || "Owner");
        localStorage.setItem("user_id", data.user.id);

        // Reload page to apply changes
        window.location.reload();
      }
    } catch (e) {
      console.error(e);
    }
  };

  const handleSwitchBackToParent = async () => {
    const parentToken = localStorage.getItem("parent_jwt_token");
    if (!parentToken) return;

    // Simply restore parent token and clear child session
    localStorage.setItem("jwt_token", parentToken);
    localStorage.setItem("current_user", localStorage.getItem("parent_user_name") || "Owner");
    localStorage.removeItem("parent_jwt_token");
    localStorage.removeItem("parent_user_name");
    localStorage.removeItem("parent_user_id");

    // Reload page
    window.location.reload();
  };

  const handleCreateChildBusiness = async (e: React.FormEvent) => {
    e.preventDefault();
    setModalLoading(true);
    setModalError("");
    const token = localStorage.getItem("parent_jwt_token") || localStorage.getItem("jwt_token");
    if (!token) {
      setModalError("Authentication session expired. Please log in again.");
      setModalLoading(false);
      return;
    }
    try {
      const res = await fetch(apiUrl("/auth/register-child-business"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: newBusinessName,
          email: newBusinessEmail,
          password: newBusinessPassword
        })
      });
      if (res.ok) {
        setShowAddBusinessModal(false);
        setNewBusinessName("");
        setNewBusinessEmail("");
        setNewBusinessPassword("");
        fetchChildBusinesses(); // Refresh list
      } else {
        const err = await res.json();
        setModalError(err.message || "Failed to create business");
      }
    } catch (err) {
      setModalError("Network error. Please try again.");
    } finally {
      setModalLoading(false);
    }
  };

  // Currency Setup Modal Handler
  const handleSaveCurrencySelection = async () => {
    if (!selectedCurrency) return;
    setSavingCurrency(true);
    try {
      const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
      const res = await fetch(apiUrl("/settings"), {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          currency: selectedCurrency.code,
          hasSetCurrency: true,
        }),
      });

      if (!res.ok) throw new Error("Failed to save currency");

      localStorage.setItem("my247_currency", selectedCurrency.code);
      localStorage.setItem("my247_has_set_currency", "true");
      setBillingCurrency(selectedCurrency.code);

      window.dispatchEvent(new Event("my247_state_update"));
      setShowCurrencyModal(false);
    } catch (err) {
      alert("Failed to save currency configuration. Please try again.");
    } finally {
      setSavingCurrency(false);
    }
  };

  // Welcome modal handlers
  const handleStartBuilding = () => {
    localStorage.setItem("my247_welcome_seen", "true");
    const start = Date.now().toString();
    localStorage.setItem("my247_trial_start", start);
    setTrialStart(parseInt(start));
    setWelcomeSeen(true);
    syncSettingsToBackend({ welcomeSeen: true, trialStart: parseInt(start) });
    window.dispatchEvent(new Event("my247_state_update"));
  };



  // Subscribe action / Buy Credits
  const handleBuyCredits = async (creditsAmount: number) => {
    if (creditsAmount < 5000) {
      alert("Minimum credit purchase is 5,000 credits.");
      return;
    }

    let amount = 0;
    let curr: "NGN" | "USD" | "GBP" = billingCurrency;
    if (country === "United Kingdom") {
      curr = "GBP";
      amount = creditsAmount / 1500;
    } else if (billingCurrency === "NGN") {
      amount = creditsAmount;
    } else {
      amount = creditsAmount / 1000;
    }

    try {
      localStorage.setItem("my247_pending_credits_purchase", creditsAmount.toString());
      localStorage.setItem("my247_pending_credits_cost", amount.toString());
      localStorage.setItem("my247_pending_credits_currency", curr);
      const callbackUrl = `${window.location.origin}/dashboard`;

      let email = localStorage.getItem("jwt_email") || "";
      if (!email.includes("@")) {
        throw new Error("No valid email found in session. Please log in again.");
      }

      if (curr === "USD" || curr === "GBP") {
        const res = await fetch(apiUrl("/payments/stripe/session"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: "platform",
            amount,
            currency: curr,
            email,
            callbackUrl,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Stripe checkout.");
        }

        const data = await res.json();
        window.location.href = data.checkoutUrl;
      } else {
        const res = await fetch(apiUrl("/payments/paystack/initialize"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            merchantId: "platform",
            amount,
            email,
            callbackUrl,
          }),
        });

        if (!res.ok) {
          const err = await res.json();
          throw new Error(err.message || "Failed to initialize Paystack checkout.");
        }

        const data = await res.json();
        window.location.href = data.checkoutUrl;
      }
    } catch (err: any) {
      alert(err.message || "Something went wrong initializing your credit checkout. Please try again.");
    }
  };

  const handleCloseSubscription = () => {
    setShowSubscriptionModal(false);
  };

  // Developer bypass tool for testing expired credits flow
  const forceExpireTrial = () => {
    setCredits(0);
    localStorage.setItem("my247_credits", "0");
    alert("Credits set to 0! (Developer test mode)");
  };

  const toggleCurrencySetting = (curr: "NGN" | "USD") => {
    setBillingCurrency(curr);
    localStorage.setItem("my247_currency", curr);
    syncSettingsToBackend({ currency: curr });
    window.dispatchEvent(new Event("my247_state_update"));
  };

  // Calculate setup checklist score
  const checklistCount = Object.values(checklist).filter(Boolean).length;
  const completionPercentage = Math.round((checklistCount / 5) * 100);

  const initials = currentUser.slice(0, 2).toUpperCase();
  const today = new Date().toLocaleDateString("en-NG", { weekday: "long", day: "numeric", month: "long" });

  const isEditorRoute = pathname !== "/dashboard";
  const isFrozen = credits <= 0;

  return (
    <div className="h-screen w-screen flex overflow-hidden bg-cream font-sans relative">
      {/* Full Width/Height App Wrapper */}
      <div className="flex-1 h-full w-full bg-cream flex flex-col overflow-hidden relative">
        {/* Content Container holding Sidebar and Pages */}
        <div className="flex-1 flex overflow-hidden relative">

          {/* Welcome Screen Choice Overlay (Phase 1) */}
          {!welcomeSeen ? (
            <div className="fixed inset-0 bg-bark/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-lg w-full shadow-2xl text-center space-y-8 animate-fade-in">
                <div className="w-20 h-20 bg-forest/10 text-forest rounded-2xl flex items-center justify-center mx-auto shadow-md">
                  <Sparkles className="w-10 h-10" />
                </div>

                <div className="space-y-3">
                  <h2 className="font-serif text-3xl font-bold text-forest">Welcome to my247.shop</h2>
                  <p className="text-sm font-semibold text-bark/80">Your store setup is complete!</p>
                  <p className="text-xs text-bark/70 leading-relaxed max-w-sm mx-auto font-light">
                    Explore every single feature. Everything is credit-based, and your credits <strong>never expire</strong>.
                  </p>
                </div>

                <div className="flex justify-center pt-2">
                  <button
                    onClick={handleStartBuilding}
                    className="w-full sm:w-auto bg-forest hover:bg-forest-dark text-cream py-3.5 px-8 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    <span>Start Building My Store</span>
                    <Sparkles className="w-3.5 h-3.5" />
                  </button>
                </div>

                <p className="text-[10px] text-bark/70">
                  Begin adding your categories, products, settings, and start receiving live checkouts.
                </p>
              </div>
            </div>
          ) : showCurrencyModal ? (
            <div className="fixed inset-0 bg-bark/85 backdrop-blur-md z-[100] flex items-center justify-center p-4">
              <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-lg w-full shadow-2xl space-y-6 text-left animate-fade-in">
                <div className="w-16 h-16 bg-forest/10 text-forest rounded-2xl flex items-center justify-center shadow-md">
                  <ShoppingBag className="w-8 h-8" />
                </div>

                <div className="space-y-2">
                  <h2 className="font-serif text-2xl font-bold text-forest">Set Your Store Currency</h2>
                  <p className="text-xs text-bark/70 leading-relaxed font-light">
                    Choose the primary currency for your store. This will be applied to your products, orders, and your public storefront. You can update this later in Settings.
                  </p>
                </div>

                {/* Popular Currencies Quick Select */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-bark/50 block">Popular Currencies</span>
                  <div className="flex gap-2 flex-wrap">
                    {[
                      { code: "USD", symbol: "$" },
                      { code: "NGN", symbol: "₦" },
                      { code: "GBP", symbol: "£" },
                      { code: "EUR", symbol: "€" },
                      { code: "CAD", symbol: "C$" },
                      { code: "ZAR", symbol: "R" }
                    ].map((item) => (
                      <button
                        key={item.code}
                        onClick={() => {
                          const found = CURRENCIES.find(c => c.code === item.code);
                          if (found) setSelectedCurrency(found);
                        }}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer ${selectedCurrency?.code === item.code
                          ? "bg-forest border-forest text-cream shadow-sm"
                          : "bg-ivory border-sand/20 text-bark/70 hover:border-forest/50"
                          }`}
                      >
                        <span className="opacity-80">{item.symbol}</span>
                        <span>{item.code}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* All Currencies Search & List */}
                <div className="space-y-2">
                  <span className="text-[10px] font-bold uppercase tracking-wider text-bark/50 block">Search All Currencies</span>
                  <div className="relative">
                    <input
                      type="text"
                      placeholder="Search currency code, name or symbol..."
                      className="w-full bg-ivory pl-4 pr-10 py-3 rounded-xl border border-sand/25 focus:border-forest outline-none text-xs text-forest transition-colors shadow-inner"
                      value={currencySearch}
                      onChange={(e) => setCurrencySearch(e.target.value)}
                    />
                  </div>

                  {/* Scrollable List */}
                  <div className="max-h-40 overflow-y-auto border border-sand/15 rounded-xl divide-y divide-sand/10 bg-ivory shadow-inner">
                    {CURRENCIES.filter(
                      (c) =>
                        c.code.toLowerCase().includes(currencySearch.toLowerCase()) ||
                        c.name.toLowerCase().includes(currencySearch.toLowerCase()) ||
                        c.symbol.toLowerCase().includes(currencySearch.toLowerCase())
                    ).map((c) => (
                      <button
                        key={c.code}
                        onClick={() => setSelectedCurrency(c)}
                        className={`w-full flex items-center justify-between px-4 py-2.5 text-xs text-left transition-colors hover:bg-sand/10 ${selectedCurrency?.code === c.code ? "bg-forest/10 text-forest font-bold" : "text-bark/85"
                          }`}
                      >
                        <span className="flex items-center gap-2">
                          <span className="w-8 h-8 rounded-lg bg-sand/10 flex items-center justify-center text-sm font-semibold">{c.symbol}</span>
                          <span className="truncate">{c.name} ({c.code})</span>
                        </span>
                        {selectedCurrency?.code === c.code && <Check className="w-4 h-4 text-forest shrink-0" />}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Save Button */}
                <div className="pt-2">
                  <button
                    onClick={handleSaveCurrencySelection}
                    disabled={!selectedCurrency || savingCurrency}
                    className="w-full bg-forest hover:bg-forest/90 disabled:opacity-50 text-cream py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    {savingCurrency ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Saving primary currency...</span>
                      </>
                    ) : (
                      <>
                        <span>Confirm {selectedCurrency ? `${selectedCurrency.code} (${selectedCurrency.symbol})` : ""} as Store Currency</span>
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          ) : null}

          {/* Buy API Credits modal */}
          {showSubscriptionModal && (
            <div className="fixed inset-0 bg-bark/80 backdrop-blur-md z-[90] flex items-center justify-center p-4 overflow-y-auto">
              <div className="bg-cream border border-sand/20 rounded-3xl p-6 sm:p-8 max-w-xl w-full shadow-2xl space-y-6 animate-fade-in my-8">
                <div className="flex justify-between items-center pb-4 border-b border-sand/10">
                  <div>
                    <h2 className="font-serif text-2xl font-bold text-forest flex items-center gap-2">
                      <Sparkles className="w-6 h-6 text-olive animate-pulse" /> Buy API Credits
                    </h2>
                    <p className="text-xs text-bark/70">Top up your store API credits to keep running your operations smoothly.</p>
                  </div>
                  <button
                    onClick={handleCloseSubscription}
                    className="w-8 h-8 rounded-full bg-ivory hover:bg-ivory-dark border border-sand/20 flex items-center justify-center text-bark/80 cursor-pointer"
                  >
                    <X className="w-4 h-4" />
                  </button>
                </div>

                {/* Currency switcher */}
                {country === "United Kingdom" ? (
                  <div className="bg-forest/5 border border-forest/15 rounded-2xl p-4 text-xs space-y-1 text-forest text-center">
                    <p className="font-bold flex items-center justify-center gap-1.5">
                      <Sparkles className="w-4 h-4 text-olive animate-spin" /> UK Billing Rules
                    </p>
                    <p className="font-light leading-relaxed">
                      Your store region is locked to the United Kingdom. Billing is processed in <strong>GBP (£)</strong> at a rate of <strong>1,500 credits per £1 GBP</strong>.
                    </p>
                  </div>
                ) : (
                  <div className="flex justify-center">
                    <div className="bg-ivory border border-sand/20 p-1 rounded-xl flex gap-1">
                      <button
                        onClick={() => toggleCurrencySetting("NGN")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${billingCurrency === "NGN" ? "bg-forest text-cream shadow-sm" : "text-bark/70 hover:text-forest"
                          }`}
                      >
                        Nigeria (₦)
                      </button>
                      <button
                        onClick={() => toggleCurrencySetting("USD")}
                        className={`px-4 py-2 rounded-lg text-xs font-bold transition-all ${billingCurrency === "USD" ? "bg-forest text-cream shadow-sm" : "text-bark/70 hover:text-forest"
                          }`}
                      >
                        Global ($)
                      </button>
                    </div>
                  </div>
                )}

                {/* Preset Options */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-forest uppercase tracking-wider">Select Preset Amount</label>
                  <div className="grid grid-cols-2 gap-2">
                    {[5000, 10000, 25000, 50000].map((amt) => {
                      const cost = country === "United Kingdom" ? amt / 1500 : billingCurrency === "NGN" ? amt : amt / 1000;
                      const formattedCost = country === "United Kingdom" ? `£${cost.toFixed(2)}` : billingCurrency === "NGN" ? `₦${cost.toLocaleString()}` : `$${cost.toLocaleString()}`;
                      return (
                        <button
                          key={amt}
                          onClick={() => setPurchaseCreditsAmount(amt)}
                          className={`p-3.5 rounded-xl border text-left transition-all ${purchaseCreditsAmount === amt
                            ? "border-forest bg-forest/5 text-forest shadow-sm"
                            : "border-sand/25 bg-ivory text-bark hover:border-olive/40"
                            }`}
                        >
                          <div className="text-xs font-bold">{amt.toLocaleString()} Credits</div>
                          <div className="text-[10px] opacity-75 mt-0.5">{formattedCost}</div>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Custom Amount Input */}
                <div className="space-y-2">
                  <label className="text-xs font-bold text-forest uppercase tracking-wider block">Or Enter Custom Amount</label>
                  <div className="relative">
                    <input
                      type="number"
                      min={5000}
                      step={1000}
                      value={purchaseCreditsAmount}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setPurchaseCreditsAmount(isNaN(val) ? 0 : val);
                      }}
                      className="w-full bg-ivory border border-sand/25 rounded-xl p-3 text-xs text-bark/90 focus:outline-none focus:border-forest"
                      placeholder="Enter credits amount (min 5,000)"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-[10px] font-semibold text-bark/60">
                      Credits
                    </span>
                  </div>
                  <p className="text-[10px] text-bark/60">
                    Minimum purchase is 5,000 credits. 1 credit is charged per API call.
                  </p>
                </div>

                {/* Pricing Calculation Summary Box */}
                <div className="bg-ivory border border-sand/20 rounded-2xl p-4 flex justify-between items-center">
                  <div>
                    <div className="text-[10px] uppercase font-bold text-bark/60 tracking-wider">Summary</div>
                    <div className="text-xs font-bold text-forest mt-0.5">{purchaseCreditsAmount.toLocaleString()} Credits</div>
                  </div>
                  <div className="text-right">
                    <div className="text-[10px] uppercase font-bold text-bark/60 tracking-wider">Total Cost</div>
                    <div className="text-lg font-serif font-bold text-forest mt-0.5">
                      {country === "United Kingdom"
                        ? `£${(purchaseCreditsAmount / 1500).toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
                        : billingCurrency === "NGN"
                          ? `₦${purchaseCreditsAmount.toLocaleString()}`
                          : `$${(purchaseCreditsAmount / 1000).toLocaleString(undefined, { minimumFractionDigits: 0, maximumFractionDigits: 2 })}`}
                    </div>
                  </div>
                </div>

                {/* Checkout Button */}
                <button
                  onClick={() => handleBuyCredits(purchaseCreditsAmount)}
                  disabled={purchaseCreditsAmount < 5000}
                  className="w-full bg-forest hover:bg-forest-dark disabled:opacity-50 text-cream py-3.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                >
                  <CreditCard className="w-4 h-4" />
                  <span>Proceed to Checkout</span>
                </button>

                <p className="text-[10px] text-bark/60 text-center">
                  Secure checkout handled via Stripe (USD) or Paystack (NGN). Credits are applied instantly upon successful payment.
                </p>
              </div>
            </div>
          )}

          {/* ── Business Switcher Bar ──────────────────── */}
          {!loadingPermissions && userRole !== "PlatformAdmin" && (
            <div
              style={{ backgroundColor: "#a1bcf1" }}
              className="hidden md:flex flex-col items-center py-4 w-16 border-r border-sand/15 flex-shrink-0 justify-between select-none"
            >
              <div className="flex flex-col items-center gap-3 w-full">
                {/* Active/Parent business */}
                <button
                  onClick={handleSwitchBackToParent}
                  disabled={!isChildContext}
                  title={isChildContext ? `Switch back to Parent: ${parentName}` : `Active Parent Business: ${currentUser}`}
                  className={`relative w-10 h-10 rounded-xl bg-forest text-cream flex items-center justify-center font-serif font-bold text-sm shadow-sm transition-all hover:scale-105 cursor-pointer ${!isChildContext ? 'ring-2 ring-forest ring-offset-2 ring-offset-cream' : 'opacity-60 hover:opacity-100'
                    }`}
                >
                  {isChildContext ? parentName.slice(0, 2).toUpperCase() : initials}
                  {!isChildContext && (
                    <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-cream" />
                  )}
                </button>

                <div className="w-8 h-[1px] bg-sand/20 my-1" />

                {/* Child businesses list */}
                <div className="flex flex-col items-center gap-3 overflow-y-auto max-h-[50vh] w-full px-1.5">
                  {childBusinesses.map((biz) => {
                    const isActive = isChildContext && currentUser === biz.name;
                    return (
                      <button
                        key={biz._id}
                        onClick={() => handleSwitchBusiness(biz._id)}
                        title={`Switch to: ${biz.name}`}
                        className={`relative w-10 h-10 rounded-xl bg-sand/10 hover:bg-sand/20 text-forest flex items-center justify-center font-bold text-xs transition-all hover:scale-105 cursor-pointer flex-shrink-0 ${isActive ? 'ring-2 ring-forest ring-offset-2 ring-offset-cream' : ''
                          }`}
                      >
                        {biz.name.slice(0, 2).toUpperCase()}
                        {isActive && (
                          <span className="absolute -bottom-1 -right-1 w-2.5 h-2.5 bg-emerald-500 rounded-full border border-cream" />
                        )}
                      </button>
                    );
                  })}
                </div>
              </div>

              {/* Add Business button */}
              <button
                onClick={() => setShowAddBusinessModal(true)}
                title="Create New Business"
                className="w-10 h-10 rounded-xl border-2 border-dashed border-sand/40 hover:border-forest text-bark/60 hover:text-forest flex items-center justify-center transition-all hover:scale-105 cursor-pointer"
              >
                <Plus className="w-4 h-4" />
              </button>
            </div>
          )}

          {/* ── Mobile Backdrop ──────────────────── */}
          {mobileNavOpen && (
            <div
              className="absolute inset-0 bg-bark/50 backdrop-blur-sm z-30 md:hidden"
              onClick={() => setMobileNavOpen(false)}
            />
          )}

          {/* ── Sidebar ───────────────────────────── */}
          <aside
            style={{ backgroundColor: "#d1e1ff" }}
            className={`
              flex-shrink-0 flex flex-col border-r border-sand/15 transition-all duration-300
              absolute md:relative inset-y-0 left-0 z-40
              ${mobileNavOpen ? "translate-x-0" : "-translate-x-full"}
              md:translate-x-0
              ${collapsed ? "w-16" : "w-72 md:w-72"}
            `}
          >
            {/* Logo */}
            <div className="h-16 flex items-center justify-between px-3.5 border-b border-sand/10 flex-shrink-0">
              {!collapsed && (
                <div className="flex items-center gap-2">
                  <img src="/my247shop-logo.png" alt="247Shop Logo" className="w-7 h-7 object-contain rounded-lg flex-shrink-0" />
                  <span className="font-serif text-lg font-semibold text-forest tracking-wide">247Shop</span>
                </div>
              )}
              {collapsed && (
                <img src="/my247shop-logo.png" alt="247Shop Logo" className="w-7 h-7 object-contain rounded-lg mx-auto" />
              )}
              {!collapsed && (
                <button
                  onClick={() => setCollapsed(true)}
                  className="w-6 h-6 rounded-md bg-sand/10 hover:bg-sand/20 flex items-center justify-center text-bark/70 transition-colors cursor-pointer"
                >
                  <ChevronLeft className="w-3.5 h-3.5" />
                </button>
              )}
            </div>

            <nav className="flex-1 overflow-y-auto py-3 space-y-4 px-2">
              {!loadingPermissions && NAV_CATEGORIES.map((cat) => {
                const allowedItems = cat.items.filter(item => isNavAllowed(item.label, allowedModules, userRole));
                if (allowedItems.length === 0) return null;

                return (
                  <div key={cat.category} className="space-y-1">
                    {!collapsed && (
                      <div className="text-[10px] uppercase font-bold text-bark/70 tracking-wider px-2.5 mb-1.5 select-none">
                        {cat.category}
                      </div>
                    )}
                    {allowedItems.map(({ icon: Icon, label, desc, href }: any) => {
                      const active = href.includes("?tab=")
                        ? (pathname === href.split("?")[0] && currentTab === href.split("?tab=")[1])
                        : pathname === href;
                      const isPremiumFeature = ["Live Sales", "Live Shopping", "Deliveries", "Delivery"].includes(label);
                      return (
                        <Link
                          key={href}
                          href={href}
                          title={collapsed ? label : undefined}
                          onClick={() => setMobileNavOpen(false)}
                          className={`flex items-start gap-3 px-3 py-2 rounded-xl text-xs font-semibold transition-all group ${active
                            ? "bg-forest text-cream shadow-sm"
                            : "text-bark/80 hover:bg-sand/15 hover:text-forest"
                            }`}
                        >
                          <Icon className="w-4 h-4 flex-shrink-0 mt-0.5" />
                          {!collapsed && (
                            <div className="flex-1 min-w-0 flex flex-col">
                              <div className="flex items-center justify-between gap-1">
                                <span className="font-bold text-xs truncate">{label}</span>
                                {isPremiumFeature && !isPremium && (
                                  <span className="text-[8px] font-bold uppercase tracking-wider bg-olive/20 text-olive px-1.5 py-0.5 rounded">PRO</span>
                                )}
                              </div>
                              {desc && (
                                <span className={`text-[10px] font-normal truncate mt-0.5 ${active ? "text-cream/80" : "text-bark/60"}`}>
                                  {desc}
                                </span>
                              )}
                            </div>
                          )}
                        </Link>
                      );
                    })}
                  </div>
                );
              })}
            </nav>



            {/* Expand toggle when collapsed */}
            {collapsed && (
              <button
                onClick={() => setCollapsed(false)}
                className="mb-4 mx-auto w-8 h-8 rounded-lg bg-sand/10 hover:bg-sand/20 flex items-center justify-center text-bark/70 transition-colors cursor-pointer"
              >
                <ChevronRight className="w-4 h-4" />
              </button>
            )}

            {/* Bottom POS shortcut */}
            {!collapsed && !loadingPermissions && allowedModules.includes("POS") && (
              <div className="p-3 border-t border-sand/10 flex-shrink-0">
                <Link
                  href="/pos"
                  className="flex items-center gap-2.5 px-3 py-2 rounded-lg bg-sand/5 hover:bg-sand/10 text-bark/80 hover:text-forest text-xs font-semibold transition-all"
                >
                  <MonitorSmartphone className="w-4 h-4" />
                  <span>Open POS Terminal</span>
                  <ExternalLink className="w-3 h-3 ml-auto opacity-70" />
                </Link>
              </div>
            )}

            {/* Install App sidebar shortcut */}
            {!collapsed && (
              <div className="px-3 pb-2 flex-shrink-0">
                <button
                  onClick={handleInstallClick}
                  className="w-full flex items-center gap-2.5 px-3 py-2 rounded-lg bg-forest/5 hover:bg-forest/10 text-forest text-xs font-semibold transition-all cursor-pointer"
                >
                  <Download className="w-4 h-4" />
                  <span>Install 247Shop App</span>
                </button>
              </div>
            )}

            {/* Mobile close button at bottom of drawer */}
            <div className="p-3 border-t border-sand/10 md:hidden flex-shrink-0">
              <button
                onClick={() => setMobileNavOpen(false)}
                className="w-full flex items-center justify-center gap-2 py-2 rounded-lg bg-sand/10 text-bark/70 text-xs font-semibold"
              >
                <X className="w-4 h-4" />
                Close Menu
              </button>
            </div>
          </aside>

          {/* ── Right Area ────────────────────────── */}
          <div className="flex-1 flex flex-col overflow-hidden">

            {/* Top Header */}
            <header className="h-16 bg-cream border-b border-sand/15 flex items-center justify-between px-3 md:px-4 flex-shrink-0 z-10">
              <div className="flex items-center gap-2">
                {/* Mobile hamburger */}
                <button
                  className="md:hidden w-9 h-9 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center text-bark/80 transition-colors cursor-pointer flex-shrink-0"
                  onClick={() => setMobileNavOpen(true)}
                >
                  <Menu className="w-4 h-4" />
                </button>
                <div>
                  <p className="text-xs sm:text-sm font-semibold text-forest leading-tight">{greeting(currentUser)}</p>
                  <p className="text-[9px] sm:text-[10px] text-bark/70 font-medium">{today} · {time}</p>
                </div>
              </div>

              <div className="flex items-center gap-1.5 sm:gap-3">
                {/* Credits Balance Widget */}
                {userRole !== "PlatformAdmin" && (
                  <div
                    onClick={() => setShowSubscriptionModal(true)}
                    onDoubleClick={forceExpireTrial}
                    title="Click to buy credits, double-click to test 0 credits"
                    className="flex items-center gap-1 sm:gap-1.5 bg-olive/15 px-2 sm:px-3 py-1 sm:py-1.5 rounded-lg border border-olive/25 text-[9px] sm:text-[11px] font-bold text-forest transition-all duration-300 hover:border-terracotta/30 select-none cursor-pointer"
                  >
                    <Sparkles className="w-3.5 h-3.5 text-olive" />
                    <span>Credits: {credits !== undefined && credits !== null ? credits.toLocaleString() : "0"}</span>
                  </div>
                )}

                {/* Notification Bell (Sound Mute/Unmute toggle for new orders) */}
                {notificationsEnabled ? (
                  <button
                    onClick={() => {
                      setNotificationsEnabled(false);
                      localStorage.setItem("my247_sound_enabled", "false");
                    }}
                    title="Mute new order alert sounds"
                    className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center transition-colors cursor-pointer"
                  >
                    <Bell className="w-4 h-4 text-forest" />
                    <span className="absolute top-1.5 right-1.5 w-2 h-2 rounded-full bg-forest border-2 border-cream animate-ping" />
                  </button>
                ) : (
                  <button
                    onClick={() => {
                      setNotificationsEnabled(true);
                      localStorage.setItem("my247_sound_enabled", "true");
                      // Play a quick test sound to confirm unmuting
                      const audio = new Audio("/new-order.mp3");
                      audio.play().catch(() => { });
                    }}
                    title="Unmute new order alert sounds (plays test ring)"
                    className="relative w-8 h-8 sm:w-9 sm:h-9 rounded-lg bg-ivory hover:bg-ivory-dark border border-sand/15 flex items-center justify-center transition-colors cursor-pointer opacity-60 hover:opacity-100"
                  >
                    <BellOff className="w-4 h-4 text-bark/60" />
                  </button>
                )}

                {/* Profile */}
                <div className="relative">
                  <button
                    onClick={() => setProfileOpen(!profileOpen)}
                    className="flex items-center gap-1.5 sm:gap-2 bg-ivory hover:bg-ivory-dark border border-sand/15 rounded-xl px-2 sm:px-3 py-1.5 transition-colors cursor-pointer"
                  >
                    <div className="w-7 h-7 rounded-lg bg-forest text-cream text-xs font-bold flex items-center justify-center flex-shrink-0">
                      {initials}
                    </div>
                    <span className="text-xs font-semibold text-forest hidden sm:block max-w-[80px] truncate">{currentUser}</span>
                    <ChevronDown className="w-3.5 h-3.5 text-bark/70" />
                  </button>

                  {profileOpen && (
                    <div className="absolute right-0 top-12 w-64 bg-cream border border-sand/15 rounded-xl shadow-xl z-50 overflow-hidden">
                      <div className="px-4 py-3 border-b border-sand/10">
                        <p className="text-[10px] text-bark/70 font-medium uppercase tracking-wider">Signed in as</p>
                        <p className="text-xs font-bold text-forest truncate">{currentUser}</p>
                      </div>
                      <Link
                        href={liveSlug ? `/${liveSlug}` : "#"}
                        target={liveSlug ? "_blank" : undefined}
                        rel={liveSlug ? "noopener noreferrer" : undefined}
                        onClick={(e) => {
                          if (!liveSlug) {
                            e.preventDefault();
                            alert("Your website has not been published yet. Please configure and publish it in the Website Builder.");
                          }
                          setProfileOpen(false);
                        }}
                        className="flex items-start gap-2.5 px-4 py-3 hover:bg-ivory transition-colors group"
                      >
                        <Globe className="w-3.5 h-3.5 text-bark/70 group-hover:text-forest mt-0.5 flex-shrink-0" />
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-semibold text-bark/70 group-hover:text-forest block">Live Website</span>
                          <span className="text-[10px] text-bark/70 group-hover:text-olive truncate block font-mono">
                            {liveSlug ? `localhost:3000/${liveSlug}` : "Not published yet"}
                          </span>
                        </div>
                        <ExternalLink className="w-3 h-3 opacity-60 group-hover:opacity-70 mt-0.5 flex-shrink-0" />
                      </Link>
                      <Link
                        href="/pos"
                        onClick={() => setProfileOpen(false)}
                        className="flex items-center gap-2.5 px-4 py-2.5 text-xs text-bark/70 hover:bg-ivory hover:text-forest transition-colors"
                      >
                        <MonitorSmartphone className="w-3.5 h-3.5" /> POS Terminal
                      </Link>
                      <button
                        onClick={() => {
                          setProfileOpen(false);
                          handleInstallClick();
                        }}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-forest hover:bg-forest/5 font-semibold transition-colors cursor-pointer"
                      >
                        <Download className="w-3.5 h-3.5" /> Install 247Shop App
                      </button>
                      <button
                        onClick={signOut}
                        className="w-full flex items-center gap-2.5 px-4 py-2.5 text-xs text-terracotta hover:bg-terracotta/5 transition-colors cursor-pointer"
                      >
                        <LogOut className="w-3.5 h-3.5" /> Sign Out
                      </button>
                    </div>
                  )}
                </div>
              </div>
            </header>



            {/* Page Content */}
            {/* pb-16 md:pb-0 leaves room for mobile bottom nav */}
            <main className="flex-1 overflow-y-auto pb-16 md:pb-0">
              {loadingPermissions || loadingSettings ? (
                <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/70">
                  <Loader2 className="w-6 h-6 animate-spin text-olive mb-2" />
                  <span className="text-xs font-semibold">Loading dashboard settings...</span>
                </div>
              ) : (
                (() => {
                  const activeModule = getModuleForPath(pathname);

                  if (activeModule === "Delivery" && !isPremium) {
                    return (
                      <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6 font-sans">
                        <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
                        <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

                        <div className="flex justify-center">
                          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
                            <Sparkles className="w-3.5 h-3.5" /> Premium Delivery Management
                          </span>
                        </div>

                        <div className="text-center space-y-3 max-w-xl mx-auto font-sans">
                          <h2 className="font-serif text-3xl font-bold text-forest leading-tight">Delivery Management Dashboard</h2>
                          <p className="text-xs text-bark/60 leading-relaxed font-medium">
                            Register drivers with custom vehicles, manage driver shifts, assign and track delivery orders in real time, and monitor rider ratings.
                          </p>
                        </div>

                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left font-sans">
                          <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                              <Truck className="w-5 h-5" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-forest">Rider Registry & Vehicles</h4>
                              <p className="text-[10px] text-bark/50 font-medium">Manage e-bikes, motorcycles, and cars. Register drivers, assign shift schedules, and check performance ratings.</p>
                            </div>
                          </div>

                          <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
                            <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
                              <ClipboardList className="w-5 h-5" />
                            </div>
                            <div className="space-y-1">
                              <h4 className="text-xs font-bold text-forest">Live Order Assignment</h4>
                              <p className="text-[10px] text-bark/50 font-medium">Assign new deliveries to riders directly from the Live Order Desk, or reassign active runs as needed.</p>
                            </div>
                          </div>
                        </div>

                        <div className="border-t border-sand/10 pt-6 text-center font-sans">
                          <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
                            ⚠️ Delivery Management is locked for Basic plans. Contact your platform administrator to request an upgrade to the **Premium** plan today.
                          </p>
                        </div>
                      </div>
                    );
                  }

                  const isAllowed = !activeModule || userRole === "Owner" || allowedModules.includes(activeModule);

                  if (!isAllowed) {
                    return (
                      <div className="flex flex-col items-center justify-center min-h-[60vh] p-6 text-center">
                        <div className="w-16 h-16 bg-terracotta/10 rounded-full flex items-center justify-center text-terracotta mb-4">
                          <ShieldAlert className="w-8 h-8" />
                        </div>
                        <h2 className="font-serif text-xl font-bold text-forest mb-2">Access Denied</h2>
                        <p className="text-xs text-bark/80 max-w-sm">
                          Your staff account role ({userRole}) is not authorized to access this dashboard panel. Please contact the administrator.
                        </p>
                      </div>
                    );
                  }

                  // UK setup fee enforcer
                  if (country === "United Kingdom" && !setupFeePaid && userRole !== "PlatformAdmin") {
                    return (
                      <div className="relative min-h-[60vh] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-ivory/50 backdrop-blur-sm z-10" />
                        <div className="relative bg-[#fff9e6] border border-[#f0c23a]/40 rounded-2xl p-8 max-w-md shadow-xl text-center z-20 space-y-6 animate-fade-in">
                          <div className="w-14 h-14 bg-terracotta/10 text-terracotta rounded-full flex items-center justify-center mx-auto shadow-sm">
                            <AlertTriangle className="w-6 h-6 text-terracotta animate-pulse" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="font-serif text-xl font-bold text-forest">UK Setup Fee Required</h3>
                            <p className="text-xs text-bark/80 leading-relaxed font-light">
                              To activate and access your store dashboard in the United Kingdom region, a one-time setup fee of <strong>£50.00 GBP</strong> is required.
                            </p>
                          </div>
                          <div className="flex flex-col gap-2 pt-2">
                            <button
                              onClick={handlePayLayoutSetupFee}
                              className="w-full bg-terracotta hover:bg-terracotta/95 text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer flex items-center justify-center gap-1.5"
                            >
                              <CreditCard className="w-4 h-4" />
                              <span>Pay Setup Fee Now</span>
                            </button>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  // Freeze state block (Phase 5)
                  if (isFrozen && isEditorRoute) {
                    return (
                      <div className="relative min-h-[60vh] flex items-center justify-center p-6">
                        <div className="absolute inset-0 bg-ivory/50 backdrop-blur-sm z-10" />
                        <div className="relative bg-cream border border-sand/15 rounded-2xl p-8 max-w-md shadow-xl text-center z-20 space-y-6 animate-fade-in">
                          <div className="w-14 h-14 bg-terracotta/10 text-terracotta rounded-full flex items-center justify-center mx-auto shadow-sm">
                            <Lock className="w-6 h-6 animate-bounce" />
                          </div>
                          <div className="space-y-2">
                            <h3 className="font-serif text-xl font-bold text-forest">Store Settings Frozen</h3>
                            <p className="text-xs text-bark/80 leading-relaxed font-light">
                              Your API credit balance has run out. Access to editor panels is temporarily restricted until you purchase credits.
                            </p>
                          </div>
                          <div className="flex flex-col gap-2 pt-2">
                            <button
                              onClick={() => setShowSubscriptionModal(true)}
                              className="w-full bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all shadow-md cursor-pointer"
                            >
                              Unlock Store & Buy Credits
                            </button>
                            <Link
                              href="/dashboard"
                              className="text-xs text-bark/70 hover:text-forest underline transition-colors"
                            >
                              Return to Dashboard Home
                            </Link>
                          </div>
                        </div>
                      </div>
                    );
                  }

                  return children;
                })()
              )}
            </main>
          </div>
        </div>

        {/* ── Custom Install Prompt Banner ───────── */}
        {showInstallBanner && (
          <div className="fixed bottom-20 md:bottom-6 left-4 right-4 md:left-auto md:right-6 md:w-[320px] bg-white/95 border border-sand/20 rounded-2xl p-4 shadow-xl z-[80] backdrop-blur-md flex items-start gap-3 animate-fade-in transition-all">
            <img src="/my247shop-logo.png" alt="247Shop Logo" className="w-10 h-10 object-contain rounded-xl flex-shrink-0 shadow-sm" />
            <div className="flex-1 space-y-1.5 min-w-0">
              <h4 className="text-xs font-bold text-forest">Install 247Shop App</h4>
              <p className="text-[10px] text-bark/80 leading-relaxed font-light">
                Add the store builder to your home screen for quick access.
              </p>
              <div className="flex gap-2 pt-1">
                <button
                  onClick={handleInstallClick}
                  className="bg-forest hover:bg-forest-dark text-cream text-[10px] font-bold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Install Now
                </button>
                <button
                  onClick={handleDismissInstall}
                  className="bg-sand/15 hover:bg-sand/35 text-bark/80 text-[10px] font-semibold px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                >
                  Maybe Later
                </button>
              </div>
            </div>
            <button
              onClick={handleDismissInstall}
              className="w-5 h-5 rounded-full hover:bg-sand/10 flex items-center justify-center text-bark/70 cursor-pointer flex-shrink-0"
            >
              <X className="w-3 h-3" />
            </button>
          </div>
        )}

        {/* ── Mobile Bottom Nav Bar ─────────────── */}
        <nav className="md:hidden absolute bottom-0 left-0 right-0 h-16 bg-cream border-t border-sand/15 flex items-center justify-around px-2 z-20 flex-shrink-0 shadow-[0_-4px_12px_rgba(0,0,0,0.06)]">
          {[
            { icon: LayoutDashboard, label: "Home", href: "/dashboard" },
            { icon: ClipboardList, label: "Orders", href: "/dashboard/orders" },
            { icon: ShoppingBag, label: "Products", href: "/dashboard/products" },
            { icon: Users, label: "Customers", href: "/dashboard/customers" },
            { icon: Menu, label: "More", href: "#", action: () => setMobileNavOpen(true) },
          ].map(({ icon: Icon, label, href, action }) => {
            const active = pathname === href;
            if (action) {
              return (
                <button
                  key={label}
                  onClick={action}
                  className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 rounded-lg transition-colors ${mobileNavOpen ? "text-forest" : "text-bark/50 hover:text-bark/80"
                    }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="text-[9px] font-semibold tracking-wide">{label}</span>
                </button>
              );
            }
            return (
              <Link
                key={href}
                href={href}
                className={`flex flex-col items-center justify-center gap-0.5 flex-1 py-1 rounded-lg transition-colors ${active ? "text-forest" : "text-bark/50 hover:text-bark/80"
                  }`}
              >
                <Icon className={`w-5 h-5 ${active ? "stroke-[2.5px]" : ""}`} />
                <span className="text-[9px] font-semibold tracking-wide">{label}</span>
              </Link>
            );
          })}
        </nav>

        {/* Create Business Modal */}
        {showAddBusinessModal && (
          <div className="fixed inset-0 bg-bark/60 backdrop-blur-sm z-[100] flex items-center justify-center p-4">
            <div className="bg-cream border border-sand/20 rounded-3xl p-6 sm:p-8 max-w-md w-full shadow-2xl space-y-6 animate-fade-in">
              <div className="flex justify-between items-center">
                <h3 className="font-serif text-xl font-bold text-forest">Create New Business</h3>
                <button
                  onClick={() => {
                    setShowAddBusinessModal(false);
                    setModalError("");
                  }}
                  className="text-bark/50 hover:text-bark transition-colors cursor-pointer"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleCreateChildBusiness} className="space-y-4">
                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-forest">Business Name</label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Green Garden Bistro"
                    value={newBusinessName}
                    onChange={(e) => setNewBusinessName(e.target.value)}
                    className="w-full bg-ivory border border-sand/20 focus:border-forest focus:ring-1 focus:ring-forest/10 rounded-xl px-4 py-2.5 text-xs text-forest outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-forest">Login Email</label>
                  <input
                    type="email"
                    required
                    placeholder="e.g. green@my247.shop"
                    value={newBusinessEmail}
                    onChange={(e) => setNewBusinessEmail(e.target.value)}
                    className="w-full bg-ivory border border-sand/20 focus:border-forest focus:ring-1 focus:ring-forest/10 rounded-xl px-4 py-2.5 text-xs text-forest outline-none transition-all"
                  />
                </div>

                <div className="space-y-1.5">
                  <label className="text-xs font-semibold text-forest">Login Password</label>
                  <input
                    type="password"
                    required
                    placeholder="••••••••"
                    value={newBusinessPassword}
                    onChange={(e) => setNewBusinessPassword(e.target.value)}
                    className="w-full bg-ivory border border-sand/20 focus:border-forest focus:ring-1 focus:ring-forest/10 rounded-xl px-4 py-2.5 text-xs text-forest outline-none transition-all"
                  />
                </div>

                {modalError && (
                  <p className="text-[11px] text-terracotta font-semibold">{modalError}</p>
                )}

                <button
                  type="submit"
                  disabled={modalLoading}
                  className="w-full bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-2"
                >
                  {modalLoading && <Loader2 className="w-4 h-4 animate-spin text-cream" />}
                  Create Business
                </button>
              </form>
            </div>
          </div>
        )}

        {/* Referral Congratulations Modal */}
        {showReferralModal && unseenReferrals.length > 0 && (
          <div className="fixed inset-0 bg-bark/80 backdrop-blur-sm z-[110] flex items-center justify-center p-4">
            <div className="bg-cream border border-sand/20 rounded-3xl p-8 max-w-md w-full shadow-2xl text-center space-y-6 animate-fade-in animate-once">
              <div className="w-16 h-16 bg-forest/10 text-forest rounded-2xl flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-8 h-8 animate-bounce text-olive" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-forest">Congratulations!</h3>
                <p className="text-xs text-bark/60">
                  New merchants registered using your referral link:
                </p>
                <div className="bg-white border border-sand/15 rounded-2xl p-4 my-2 max-h-36 overflow-y-auto divide-y divide-sand/10">
                  {unseenReferrals.map((name, index) => (
                    <div key={index} className="py-2 text-xs font-semibold text-forest flex items-center justify-between">
                      <span>{name}</span>
                      <span className="text-[10px] bg-olive/10 text-olive px-2.5 py-0.5 rounded-full font-bold">+1,000 credits</span>
                    </div>
                  ))}
                </div>
                <p className="text-xs text-bark/70 leading-relaxed max-w-sm mx-auto pt-2 font-light">
                  You have been credited with <strong className="text-forest font-bold">{(unseenReferrals.length * 1000).toLocaleString()} free credits</strong> to your balance!
                </p>
              </div>
              <button
                onClick={handleDismissReferrals}
                className="w-full bg-forest hover:bg-forest-dark text-cream py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
              >
                Awesome!
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
