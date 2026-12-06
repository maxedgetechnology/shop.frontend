"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import {
  Tag, Plus, RefreshCw, Search, ToggleLeft, ToggleRight, Trash2,
  Edit3, Calendar, Mail, MessageSquare, Play, Settings, AlertCircle, Loader2,
  Sparkles, Globe, Copy, Check, Lock, Gift, Award, Coins, Users, Percent,
  Contact, Share2
} from "lucide-react";
import { getCurrencySymbol } from "@/lib/currencies";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
interface Promotion {
  _id: string;
  type: "Coupon Code" | "Automatic Discount" | "Free Delivery";
  code?: string;
  description: string;
  value: string;
  minOrder: number;
  startDate: string;
  endDate: string;
  maxUsage: number;
  currentUsage: number;
  status: "Active" | "Paused" | "Expired";
}

interface Campaign {
  _id: string;
  name: string;
  channel: "Email" | "SMS";
  trigger: "Abandoned Cart" | "First-Time Customer" | "Inactive Customer (30 Days)";
  status: "Active" | "Inactive";
  recipientsCount: number;
}

const CAMPAIGN_TEMPLATES = [
  {
    id: "welcome",
    name: "Welcome Offers",
    icon: Sparkles,
    defaultSubject: "Welcome to our store! 🎁",
    defaultBody: "Hi {CustomerName},\n\nThank you for signing up at {BusinessName}! We're thrilled to have you. Use coupon code {CouponCode} at checkout to get 10% off your first order.\n\nShop now: {StoreUrl}",
    defaultCoupon: "WELCOME10"
  },
  {
    id: "winback",
    name: "Win-back Campaigns",
    icon: RefreshCw,
    defaultSubject: "We miss you! Here's a special treat 🍕",
    defaultBody: "Hi {CustomerName},\n\nIt's been a while since your last order at {BusinessName}. We miss you! We've prepared a special return gift for you. Use code {CouponCode} to get 15% off your next purchase.\n\nBrowse menu: {StoreUrl}",
    defaultCoupon: "MISSYOU15"
  },
  {
    id: "birthday",
    name: "Birthday Discounts",
    icon: Gift,
    defaultSubject: "Happy Birthday from {BusinessName}! 🎂",
    defaultBody: "Happy Birthday {CustomerName}! 🎈\n\nWe hope you have a wonderful day. To celebrate your birthday, we're giving you a special dessert/gift coupon. Apply code {CouponCode} on your checkout order!\n\nTreat yourself: {StoreUrl}",
    defaultCoupon: "HBD20"
  },
  {
    id: "abandoned",
    name: "Abandoned Cart Reminders",
    icon: Tag,
    defaultSubject: "Did you forget something delicious? 🛒",
    defaultBody: "Hi {CustomerName},\n\nYou left some items in your cart at {BusinessName}. Don't miss out on enjoying them! Complete your checkout now and get 5% off with code {CouponCode}.\n\nComplete order: {StoreUrl}",
    defaultCoupon: "FINISH5"
  },
  {
    id: "announcement",
    name: "New Menu Announcements",
    icon: Globe,
    defaultSubject: "New arrivals on our menu! 📢",
    defaultBody: "Hey {CustomerName},\n\nWe've just added some amazing new items to our selection at {BusinessName}! Be the first to try them. Use coupon code {CouponCode} for a special tasting discount.\n\nDiscover new additions: {StoreUrl}",
    defaultCoupon: "NEWITEMS"
  },
  {
    id: "seasonal",
    name: "Seasonal Promotions",
    icon: Calendar,
    defaultSubject: "Celebrate the season with us! 🍂",
    defaultBody: "Hi {CustomerName},\n\nSeasonal specials are now live at {BusinessName}! Enjoy the tastes of the season with our special collection. Use coupon code {CouponCode} for an exclusive discount.\n\nView details: {StoreUrl}",
    defaultCoupon: "SEASONAL"
  },
  {
    id: "flash",
    name: "Flash Deals",
    icon: Play,
    defaultSubject: "⚡ Flash Sale: 24 Hours Only!",
    defaultBody: "Hi {CustomerName},\n\nQuick! We're running an exclusive 24-hour flash sale at {BusinessName}. Get a massive discount on your order using code {CouponCode} before it ends!\n\nOrder instantly: {StoreUrl}",
    defaultCoupon: "FLASH50"
  }
];

const renderCardMockup = (
  businessName: string,
  discountVal: string,
  discountType: "percentage" | "fixed",
  maxUsage: string,
  code: string,
  style: "gold" | "emerald" | "midnight" | "rose",
  logoImg: string,
  storeUrl: string,
  isPreview: boolean,
  currSymbol: string
) => {
  // Select gradient based on style
  let cardBg = "from-[#D4AF37] via-[#AA7C11] to-[#674C06]"; // gold
  let borderTheme = "border-[#ffd700]/30 shadow-[#aa7c11]/15";
  let fontTheme = "font-serif text-[#F8F1D4]";
  let labelTheme = "text-[#F8F1D4]/60";

  if (style === "emerald") {
    cardBg = "from-[#0B4D3A] via-[#05231a] to-[#010a08]";
    borderTheme = "border-[#10b981]/25 shadow-black/40";
    fontTheme = "font-serif text-[#D1FAE5]";
    labelTheme = "text-[#D1FAE5]/65";
  } else if (style === "midnight") {
    cardBg = "from-neutral-900 via-neutral-950 to-black";
    borderTheme = "border-neutral-800 shadow-black/50";
    fontTheme = "font-sans text-neutral-100";
    labelTheme = "text-neutral-400";
  } else if (style === "rose") {
    cardBg = "from-rose-800 via-pink-900 to-rose-950";
    borderTheme = "border-rose-700/35 shadow-black/45";
    fontTheme = "font-serif text-rose-100";
    labelTheme = "text-rose-200/65";
  }

  const cleanBusinessName = businessName || "Our Store";
  const limitText = `Valid for ${maxUsage} use${parseInt(maxUsage) > 1 ? "s" : ""}`;
  const qrTargetUrl = code !== "XXXX-XXXX" ? `${storeUrl}?code=${code}` : storeUrl;

  return (
    <div className={`w-full max-w-[380px] aspect-[1.586/1] rounded-2xl p-5 border relative overflow-hidden flex flex-col justify-between shadow-xl text-white select-none bg-gradient-to-br ${cardBg} ${borderTheme}`}>
      {/* Decorative refractions */}
      <div className="absolute -right-16 -bottom-16 w-48 h-48 bg-white/5 rounded-full blur-2xl pointer-events-none" />
      <div className="absolute -left-16 -top-16 w-32 h-32 bg-white/10 rounded-full blur-xl pointer-events-none" />

      {/* Top row */}
      <div className="relative z-10 flex justify-between items-start w-full">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-full overflow-hidden bg-white/10 backdrop-blur-sm border border-white/20 flex items-center justify-center text-xs font-bold text-white shrink-0">
            {logoImg ? (
              <img src={logoImg} className="w-full h-full object-cover" alt="logo" />
            ) : (
              cleanBusinessName.slice(0, 1).toUpperCase()
            )}
          </div>
          <div className="min-w-0">
            <div className="text-xs font-bold tracking-wider capitalize truncate max-w-[140px] leading-tight">{cleanBusinessName}</div>
            <div className={`text-[7px] uppercase tracking-widest font-semibold mt-0.5 opacity-80 ${labelTheme}`}>Premium Partner</div>
          </div>
        </div>

        <span className="inline-block text-[7px] font-bold tracking-widest uppercase bg-white/10 backdrop-blur-sm border border-white/10 px-2 py-0.5 rounded-full">
          GIFT CARD
        </span>
      </div>

      {/* Middle row */}
      <div className="relative z-10 flex justify-between items-center w-full mt-2">
        <div className={fontTheme}>
          <div className="text-3xl font-extrabold tracking-tight leading-none flex items-baseline gap-1">
            {discountType === "percentage" ? `${discountVal}%` : `${currSymbol}${discountVal}`} 
            <span className="text-xs font-bold tracking-wider uppercase">OFF</span>
          </div>
          <div className={`text-[8px] font-semibold tracking-wider mt-1 uppercase opacity-90 ${labelTheme}`}>
            Storewide Discount · {limitText}
          </div>
        </div>

        <div className="w-16 h-16 bg-white p-1 rounded-xl shadow-md flex items-center justify-center shrink-0">
          <img
            src={`https://api.qrserver.com/v1/create-qr-code/?size=150x150&data=${encodeURIComponent(qrTargetUrl)}`}
            alt="Store QR"
            className="w-14 h-14 object-contain"
          />
        </div>
      </div>

      {/* Bottom row */}
      <div className="relative z-10 flex justify-between items-end w-full border-t border-white/10 pt-2.5 mt-2">
        <div className="flex flex-col gap-0.5">
          <span className={`text-[6px] uppercase tracking-widest opacity-85 ${labelTheme}`}>Redeem Coupon Code</span>
          <span className="font-mono text-xs font-bold tracking-widest select-all bg-white/10 px-2 py-0.5 rounded border border-white/5">{code}</span>
        </div>

        <div className="text-right flex flex-col justify-end">
          <span className={`text-[6px] uppercase tracking-widest opacity-85 ${labelTheme}`}>Powered by</span>
          <span className="text-[8px] font-extrabold tracking-wider opacity-90">my247shop</span>
        </div>
      </div>
    </div>
  );
};

export default function MarketingPage() {
  const [activeTab, setActiveTab] = useState<"promotions" | "campaigns" | "premiumCampaigns" | "referrals" | "eBusinessCard">("promotions");
  const [search, setSearch] = useState("");
  const [promotions, setPromotions] = useState<Promotion[]>([]);
  const [campaigns, setCampaigns] = useState<Campaign[]>([]);
  const [loading, setLoading] = useState(false);

  // E-Business Card States
  const [ebcPhone, setEbcPhone] = useState("");
  const [ebcDiscountVal, setEbcDiscountVal] = useState("");
  const [ebcDiscountType, setEbcDiscountType] = useState<"percentage" | "fixed">("percentage");
  const [ebcMaxUsage, setEbcMaxUsage] = useState("1");
  const [ebcCardStyle, setEbcCardStyle] = useState<"gold" | "emerald" | "midnight" | "rose">("gold");
  const [ebcCreating, setEbcCreating] = useState(false);
  const [generatedEbc, setGeneratedEbc] = useState<{
    code: string;
    phone: string;
    discountVal: string;
    discountType: "percentage" | "fixed";
    maxUsage: string;
  } | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState("₦");
  const [logoImg, setLogoImg] = useState("");

  // Referral campaign state variables
  const [referralConfig, setReferralConfig] = useState({
    enabled: false,
    friendRewardValue: 100,
    referrerRewardType: "Points" as "Points" | "Wallet",
    referrerRewardValue: 100,
  });
  const [referralStats, setReferralStats] = useState({
    totalReferrals: 0,
    pendingReferrals: 0,
    convertedReferrals: 0,
    suspectedAbuseCount: 0,
  });
  const [referralLogs, setReferralLogs] = useState<any[]>([]);
  const [savingReferralConfig, setSavingReferralConfig] = useState(false);
  const [loadingReferrals, setLoadingReferrals] = useState(false);

  // Premium Campaign States
  const [isPremium, setIsPremium] = useState(false);
  const [checkingPlan, setCheckingPlan] = useState(true);
  const [customers, setCustomers] = useState<any[]>([]);
  const [customersLoading, setCustomersLoading] = useState(false);

  const [selectedTemplateId, setSelectedTemplateId] = useState<string>("welcome");
  const [campaignSubject, setCampaignSubject] = useState("Welcome to our store! 🎁");
  const [campaignBody, setCampaignBody] = useState(
    "Hi {CustomerName},\n\nThank you for signing up at {BusinessName}! We're thrilled to have you. Use coupon code {CouponCode} at checkout to get 10% off your first order.\n\nShop now: {StoreUrl}"
  );
  const [campaignCouponCode, setCampaignCouponCode] = useState("WELCOME10");
  const [premiumCampaignSearch, setPremiumCampaignSearch] = useState("");

  // Flash Deal States
  const [flashDeals, setFlashDeals] = useState<any[]>([]);
  const [fdTitle, setFdTitle] = useState("");
  const [fdDescription, setFdDescription] = useState("");
  const [fdDiscount, setFdDiscount] = useState("");
  const [fdCoupon, setFdCoupon] = useState("");
  const [fdStartsAt, setFdStartsAt] = useState("");
  const [fdEndsAt, setFdEndsAt] = useState("");
  const [fdCreating, setFdCreating] = useState(false);
  const [businessName, setBusinessName] = useState("Tasty Shop");
  const [slug, setSlug] = useState("shop");

  // Snackbar notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch marketing data
  const fetchMarketingData = async () => {
    setLoading(true);
    const curr = localStorage.getItem("my247_currency");
    if (curr) setCurrencySymbol(getCurrencySymbol(curr));
    try {
      const headers = getHeaders();
      const promoRes = await fetch(apiUrl("/marketing/promotions"), { headers });
      if (!promoRes.ok) throw new Error("Failed to fetch promotions");
      const promoData = await promoRes.json();
      setPromotions(promoData);

      const campaignRes = await fetch(apiUrl("/marketing/campaigns"), { headers });
      if (!campaignRes.ok) throw new Error("Failed to fetch automated campaigns");
      const campaignData = await campaignRes.json();
      setCampaigns(campaignData);
    } catch (err: any) {
      triggerToast(err.message || "Error fetching marketing data");
    } finally {
      setLoading(false);
    }
  };

  const fetchAdditionalData = async () => {
    const token = localStorage.getItem("jwt_token");
    try {
      const headers = {
        Authorization: `Bearer ${token}`,
        "Content-Type": "application/json",
      };
      const webRes = await fetch(apiUrl("/website"), { headers });
      if (webRes.ok) {
        const webData = await webRes.json();
        if (webData.slug) setSlug(webData.slug);
        if (webData.logoImg) setLogoImg(webData.logoImg);
      }
      const settingsRes = await fetch(apiUrl("/settings"), { headers });
      if (settingsRes.ok) {
        const settingsData = await settingsRes.json();
        if (settingsData.businessName) setBusinessName(settingsData.businessName);
        if (settingsData.currency) {
          setCurrencySymbol(getCurrencySymbol(settingsData.currency));
          localStorage.setItem("my247_currency", settingsData.currency);
        }
      }
    } catch (err) {
      console.error("Failed to load website details", err);
    }
  };

  const checkMerchantPlan = async () => {
    setCheckingPlan(true);
    const token = localStorage.getItem("jwt_token");
    if (!token) {
      setCheckingPlan(false);
      return;
    }
    try {
      const res = await fetch(apiUrl("/settings"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const settings = await res.json();
        setIsPremium(settings.plan === "Premium");
      }
    } catch (err) {
      console.error("Error checking plan", err);
    } finally {
      setCheckingPlan(false);
    }
  };

  const fetchCustomers = async () => {
    setCustomersLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl("/customers"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json"
        }
      });
      if (res.ok) {
        const data = await res.json();
        setCustomers(data);
      }
    } catch (err) {
      console.error("Error fetching customers for campaigns", err);
    } finally {
      setCustomersLoading(false);
    }
  };

  // Flash Deal Handlers
  const fetchFlashDeals = async () => {
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/marketing/flash-deals"), { headers });
      if (res.ok) setFlashDeals(await res.json());
    } catch (err) {
      console.error("Error fetching flash deals", err);
    }
  };

  const handleCreateFlashDeal = async () => {
    if (!fdTitle.trim() || !fdDiscount.trim() || !fdStartsAt || !fdEndsAt) {
      triggerToast("Please fill in title, discount, start and end time.");
      return;
    }
    setFdCreating(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/marketing/flash-deals"), {
        method: "POST",
        headers,
        body: JSON.stringify({
          title: fdTitle,
          description: fdDescription,
          discountValue: fdDiscount,
          couponCode: fdCoupon,
          startsAt: new Date(fdStartsAt).toISOString(),
          endsAt: new Date(fdEndsAt).toISOString(),
        }),
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create flash deal");
      }
      triggerToast("Flash deal created successfully!");
      setFdTitle(""); setFdDescription(""); setFdDiscount(""); setFdCoupon(""); setFdStartsAt(""); setFdEndsAt("");
      fetchFlashDeals();
    } catch (err: any) {
      triggerToast(err.message || "Error creating flash deal");
    } finally {
      setFdCreating(false);
    }
  };

  const handleDeleteFlashDeal = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/marketing/flash-deals/${id}`), { method: "DELETE", headers });
      if (!res.ok) throw new Error("Failed to delete flash deal");
      triggerToast("Flash deal deleted.");
      fetchFlashDeals();
    } catch (err: any) {
      triggerToast(err.message || "Error deleting flash deal");
    }
  };

  const fetchReferralData = async () => {
    setLoadingReferrals(true);
    try {
      const headers = getHeaders();
      const settingsRes = await fetch(apiUrl("/settings"), { headers });
      if (settingsRes.ok) {
        const settings = await settingsRes.json();
        if (settings.referralConfig) {
          setReferralConfig({
            enabled: settings.referralConfig.enabled || false,
            friendRewardValue: settings.referralConfig.friendRewardValue ?? 100,
            referrerRewardType: settings.referralConfig.referrerRewardType || "Points",
            referrerRewardValue: settings.referralConfig.referrerRewardValue ?? 100,
          });
        }
      }

      const statsRes = await fetch(apiUrl("/customers/referrals/stats"), { headers });
      if (statsRes.ok) {
        setReferralStats(await statsRes.json());
      }

      const logsRes = await fetch(apiUrl("/customers/referrals/logs"), { headers });
      if (logsRes.ok) {
        setReferralLogs(await logsRes.json());
      }
    } catch (err) {
      console.error("Error loading referrals data:", err);
    } finally {
      setLoadingReferrals(false);
    }
  };

  const handleSaveReferralConfig = async (e: React.FormEvent) => {
    e.preventDefault();
    setSavingReferralConfig(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/settings"), {
        method: "PUT",
        headers,
        body: JSON.stringify({ referralConfig }),
      });
      if (!res.ok) throw new Error("Failed to save configuration settings");
      triggerToast("Referral campaign configuration updated successfully!");
      fetchReferralData();
    } catch (err: any) {
      triggerToast(err.message || "Error saving configuration");
    } finally {
      setSavingReferralConfig(false);
    }
  };

  const handleReleaseFraud = async (logId: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/customers/referrals/release/${logId}`), {
        method: "POST",
        headers,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to release suspended referral");
      }
      triggerToast("Referral successfully approved and fraud hold released!");
      fetchReferralData();
    } catch (err: any) {
      triggerToast(err.message || "Error releasing referral");
    }
  };

  useEffect(() => {
    fetchMarketingData();
    fetchAdditionalData();
    checkMerchantPlan();
    fetchCustomers();
    fetchFlashDeals();
    fetchReferralData();
  }, []);

  const handleGenerateEbc = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!ebcDiscountVal) {
      triggerToast("Please enter a discount value");
      return;
    }

    setEbcCreating(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const headers = {
        "Content-Type": "application/json",
        Authorization: `Bearer ${token}`,
      };

      // Generate a unique code
      const randomSuffix = Math.random().toString(36).substring(2, 6).toUpperCase();
      const cleanSlug = slug ? slug.substring(0, 4).toUpperCase() : "SHOP";
      const code = `BIZ-${cleanSlug}-${randomSuffix}`;

      const valueStr = ebcDiscountType === "percentage" ? `${ebcDiscountVal}%` : `${ebcDiscountVal}`;
      const desc = `E-Business Card for ${ebcPhone || "General Share"}`;

      const payload = {
        type: "Coupon Code",
        code,
        description: desc,
        value: valueStr,
        minOrder: 0,
        startDate: new Date().toISOString().split("T")[0],
        endDate: new Date(Date.now() + 365*24*60*60*1000).toISOString().split("T")[0], // 1 year
        maxUsage: parseInt(ebcMaxUsage) || 1,
        currentUsage: 0,
        status: "Active",
      };

      const res = await fetch(apiUrl("/marketing/promotions"), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create e-business card coupon");

      const newPromo = await res.json();
      setPromotions(prev => [...prev, newPromo]);

      setGeneratedEbc({
        code,
        phone: ebcPhone,
        discountVal: ebcDiscountVal,
        discountType: ebcDiscountType,
        maxUsage: ebcMaxUsage
      });

      triggerToast(`E-Business Card generated successfully: ${code}`);
    } catch (err: any) {
      triggerToast(err.message || "Error generating card");
    } finally {
      setEbcCreating(false);
    }
  };

  const handleResetEbc = () => {
    setGeneratedEbc(null);
    setEbcPhone("");
    setEbcDiscountVal("");
    setEbcDiscountType("percentage");
    setEbcMaxUsage("1");
  };

  // Promotion Dialog state
  const [isPromoModalOpen, setIsPromoModalOpen] = useState(false);
  const [promoType, setPromoType] = useState<"Coupon Code" | "Automatic Discount" | "Free Delivery">("Coupon Code");
  const [promoCode, setPromoCode] = useState("");
  const [promoDesc, setPromoDesc] = useState("");
  const [promoVal, setPromoVal] = useState("");
  const [promoMinOrder, setPromoMinOrder] = useState("");
  const [promoStart, setPromoStart] = useState("");
  const [promoEnd, setPromoEnd] = useState("");
  const [promoMaxUsage, setPromoMaxUsage] = useState("");

  // Broadcast campaign variables
  const [bcChannel, setBcChannel] = useState<"Email" | "SMS">("Email");
  const [bcTrigger, setBcTrigger] = useState<string>("All Customers");
  const [bcSubject, setBcSubject] = useState("");
  const [bcBody, setBcBody] = useState("");

  // Filter promotions or campaigns
  const filteredPromos = promotions.filter(p => {
    const text = search.toLowerCase();
    return p.description.toLowerCase().includes(text) || (p.code && p.code.toLowerCase().includes(text));
  });

  // ──────── Actions ────────
  const handleTogglePromoStatus = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/marketing/promotions/${id}/status`), {
        method: "PUT",
        headers,
      });
      if (!res.ok) {
        const errData = await res.json();
        throw new Error(errData.message || "Failed to toggle promotion status");
      }
      const updatedPromo = await res.json();
      setPromotions(prev => prev.map(p => p._id === id ? updatedPromo : p));
      triggerToast(`Promotion status changed to ${updatedPromo.status}.`);
    } catch (err: any) {
      triggerToast(err.message || "Error toggling status");
    }
  };

  const handleDeletePromo = async (id: string) => {
    if (confirm("Are you sure you want to delete this promotion? This action is permanent.")) {
      try {
        const headers = getHeaders();
        const res = await fetch(apiUrl(`/marketing/promotions/${id}`), {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete promotion");
        setPromotions(prev => prev.filter(p => p._id !== id));
        triggerToast("Promotion deleted.");
      } catch (err: any) {
        triggerToast(err.message || "Error deleting promotion");
      }
    }
  };

  const handleCreatePromo = async () => {
    if (promoType !== "Free Delivery" && !promoVal) {
      triggerToast("Please enter a discount value.");
      return;
    }
    if (promoType === "Coupon Code" && !promoCode) {
      triggerToast("Coupon codes require a unique code identifier.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        type: promoType,
        code: promoType === "Coupon Code" ? promoCode.toUpperCase().replace(/\s+/g, "") : undefined,
        description: promoDesc || `${promoType} discount`,
        value: promoType === "Free Delivery" ? "Free Delivery" : promoVal,
        minOrder: parseFloat(promoMinOrder) || 0,
        startDate: promoStart || new Date().toISOString().split("T")[0],
        endDate: promoEnd || new Date(Date.now() + 30 * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
        maxUsage: parseInt(promoMaxUsage) || 1000,
        currentUsage: 0,
        status: "Active",
      };

      const res = await fetch(apiUrl("/marketing/promotions"), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to create promotion");
      const newPromo = await res.json();
      setPromotions([...promotions, newPromo]);
      setIsPromoModalOpen(false);
      triggerToast(`Created promotion successfully.`);

      // Reset inputs
      setPromoCode("");
      setPromoDesc("");
      setPromoVal("");
      setPromoMinOrder("");
      setPromoStart("");
      setPromoEnd("");
      setPromoMaxUsage("");
    } catch (err: any) {
      triggerToast(err.message || "Error creating promotion");
    }
  };

  const storeUrl = typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `${slug}.my247shop.com`;

  const getRenderedMessage = (customerName: string) => {
    let text = campaignBody;
    text = text.replace(/{CustomerName}/g, customerName || "Customer");
    text = text.replace(/{BusinessName}/g, businessName || "our store");
    text = text.replace(/{CouponCode}/g, campaignCouponCode || "WELCOME10");
    text = text.replace(/{StoreUrl}/g, storeUrl);
    return text;
  };

  const getRenderedSubject = (customerName: string) => {
    let text = campaignSubject;
    text = text.replace(/{CustomerName}/g, customerName || "Customer");
    text = text.replace(/{BusinessName}/g, businessName || "our store");
    text = text.replace(/{CouponCode}/g, campaignCouponCode || "WELCOME10");
    text = text.replace(/{StoreUrl}/g, storeUrl);
    return text;
  };

  const renderPremiumLocked = () => (
    <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6">
      <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex justify-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Premium Marketing Features
        </span>
      </div>

      <div className="text-center space-y-3 max-w-xl mx-auto">
        <h2 className="font-serif text-3xl font-bold text-forest leading-tight">1-Click CRM & WhatsApp Campaigns</h2>
        <p className="text-xs text-bark/60 leading-relaxed font-medium">
          Unlock high-converting outreach templates. Draft Welcome Offers, Win-back campaigns, Birthday discounts, Abandoned cart reminders, New menu/item announcements, Seasonal promotions, and Flash deals. Send them directly to your customers' emails or WhatsApp in 1-click!
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Mail className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">1-Click Email Outreach</h4>
            <p className="text-[10px] text-bark/50 font-medium">Instantly compose custom templates prefilled with customer names, unique discount coupon codes, and storefront links.</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <MessageSquare className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">WhatsApp Integration</h4>
            <p className="text-[10px] text-bark/50 font-medium">Draft outreach copy and open the official WhatsApp web client to directly chat and dispatch messages in 1-click.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-sand/10 pt-6 text-center">
        <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
          ⚠️ Premium Marketing Campaigns are locked for Basic plans. Contact your platform administrator to request an upgrade to **Premium** plan today.
        </p>
      </div>
    </div>
  );

  const handleToggleCampaignStatus = async (id: string) => {
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/marketing/campaigns/${id}/status`), {
        method: "PUT",
        headers,
      });
      if (!res.ok) throw new Error("Failed to toggle campaign status");
      const updatedCampaign = await res.json();
      setCampaigns(prev => prev.map(c => c._id === id ? updatedCampaign : c));
      triggerToast(`Automation campaign trigger toggled ${updatedCampaign.status}.`);
    } catch (err: any) {
      triggerToast(err.message || "Error toggling campaign status");
    }
  };

  const handleSendBroadcast = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bcBody.trim()) {
      triggerToast("Broadcast body text cannot be empty.");
      return;
    }

    try {
      const headers = getHeaders();
      const payload = {
        channel: bcChannel,
        trigger: bcTrigger,
        subject: bcChannel === "Email" ? bcSubject : undefined,
        body: bcBody,
      };

      const res = await fetch(apiUrl("/marketing/broadcast"), {
        method: "POST",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to send broadcast campaign");
      const result = await res.json();
      triggerToast(result.message || "Broadcast successfully queued!");
      setBcSubject("");
      setBcBody("");
    } catch (err: any) {
      triggerToast(err.message || "Error sending broadcast");
    }
  };

  return (
    <div className="p-6 w-full space-y-6 font-sans">

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Marketing & Promotions</h1>
          <p className="text-xs text-bark/50">Manage dynamic cart coupons, active discount thresholds, and automated customer emails.</p>
        </div>
      </div>

      {/* Tabs Selector */}
      <div className="flex gap-2 border-b border-sand/15 pb-2">
        <button
          onClick={() => { setActiveTab("promotions"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === "promotions" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
        >
          Promotions & Coupons
        </button>
        <button
          onClick={() => { setActiveTab("campaigns"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer ${activeTab === "campaigns" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
        >
          Customer Campaigns
        </button>
        <button
          onClick={() => { setActiveTab("premiumCampaigns"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === "premiumCampaigns" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
        >
          <span>Premium Campaigns 🌟</span>
        </button>
        <button
          onClick={() => { setActiveTab("eBusinessCard"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === "eBusinessCard" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
        >
          <span>E-Business Card 📇</span>
        </button>
        <button
          onClick={() => { setActiveTab("referrals"); setSearch(""); }}
          className={`px-4 py-2 text-xs font-bold uppercase tracking-wider border-b-2 transition-all cursor-pointer flex items-center gap-1.5 ${activeTab === "referrals" ? "border-forest text-forest" : "border-transparent text-bark/40 hover:text-forest"
            }`}
        >
          <span>Referral Program 👥</span>
        </button>
      </div>

      {/* Loading Spinner */}
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading marketing modules...</p>
        </div>
      )}

      {/* Tab Content 1: Promotions */}
      {!loading && activeTab === "promotions" && (
        <div className="space-y-6">

          {/* Controls */}
          <div className="flex flex-col sm:flex-row items-center gap-3">
            <div className="relative flex-1 w-full">
              <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
              <input
                value={search}
                onChange={e => setSearch(e.target.value)}
                placeholder="Search promotions by code or description..."
                className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
              />
            </div>
            <div className="flex gap-2 w-full sm:w-auto">
              <button
                onClick={() => setIsPromoModalOpen(true)}
                className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
              >
                <Plus className="w-3.5 h-3.5" /> Create Promotion
              </button>
            </div>
          </div>

          {/* Promotions Table */}
          <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full text-xs">
                <thead>
                  <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">ID</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Promotion Type</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Details / Description</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Value</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Min Spend</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Dates</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Usage</th>
                    <th className="p-2.5 text-left font-bold uppercase tracking-wider">Status</th>
                    <th className="p-2.5 text-center font-bold uppercase tracking-wider">Actions</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-sand/5">
                  {filteredPromos.map(p => (
                    <tr key={p._id} className="hover:bg-ivory/50 transition-colors">
                      <td className="p-2.5 font-mono text-bark/40">{p._id.substring(Math.max(0, p._id.length - 6))}</td>
                      <td className="p-2.5 font-semibold text-forest">{p.type}</td>
                      <td className="p-2.5 text-bark/60">
                        {p.code && <span className="bg-sand/20 text-forest font-mono font-bold px-1.5 py-0.5 rounded text-[10px] mr-1.5">{p.code}</span>}
                        {p.description}
                      </td>
                      <td className="p-2.5 font-bold text-forest">{p.value}</td>
                      <td className="p-2.5 text-bark/50">₦{p.minOrder.toFixed(2)}</td>
                      <td className="p-2.5 text-bark/40 font-semibold">{p.startDate} to {p.endDate}</td>
                      <td className="p-2.5 text-bark/50">
                        <strong>{p.currentUsage}</strong> / {p.maxUsage}
                      </td>
                      <td className="p-2.5">
                        <span className={`px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider ${p.status === "Active" ? "bg-forest/10 text-forest" :
                            p.status === "Paused" ? "bg-amber-100 text-amber-700" :
                              "bg-terracotta/10 text-terracotta"
                          }`}>
                          {p.status}
                        </span>
                      </td>
                      <td className="p-2.5 text-center">
                        <div className="flex justify-center items-center gap-1.5">
                          <button
                            onClick={() => handleTogglePromoStatus(p._id)}
                            className="bg-ivory hover:bg-sand/15 border border-sand/25 text-forest p-1 rounded transition-colors cursor-pointer"
                            title={p.status === "Active" ? "Pause promotion" : "Activate promotion"}
                          >
                            {p.status === "Active" ? <ToggleRight className="w-4 h-4 text-forest" /> : <ToggleLeft className="w-4 h-4 text-bark/40" />}
                          </button>
                          <button
                            onClick={() => handleDeletePromo(p._id)}
                            className="bg-terracotta/5 hover:bg-terracotta/10 text-terracotta p-1 rounded transition-colors cursor-pointer"
                            title="Delete"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  ))}
                  {filteredPromos.length === 0 && (
                    <tr>
                      <td colSpan={9} className="text-center py-12 text-bark/40">
                        No active promotions found matching filter.
                      </td>
                    </tr>
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {/* Tab Content 2: Customer Campaigns */}
      {!loading && activeTab === "campaigns" && (
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">

          {/* Automated Campaigns List (3 Cols) */}
          <div className="lg:col-span-3 space-y-6">
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-forest">Automated CRM Triggers</h2>
                <p className="text-[10px] text-bark/50">Configure auto-sender engines for abandoned carts or sleeping customer profiles.</p>
              </div>

              <div className="space-y-3 pt-2">
                {campaigns.map(c => (
                  <div key={c._id} className="bg-ivory/50 rounded-xl p-4 border border-sand/10 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                    <div className="space-y-1">
                      <div className="flex items-center gap-1.5">
                        <span className={`px-2 py-0.5 rounded text-[8px] font-bold uppercase tracking-wider ${c.channel === "Email" ? "bg-forest/10 text-forest" : "bg-olive/15 text-olive"
                          }`}>
                          {c.channel}
                        </span>
                        <p className="text-xs font-bold text-forest">{c.name}</p>
                      </div>
                      <p className="text-[10px] text-bark/60">
                        Triggered on: <strong className="text-bark">{c.trigger}</strong>
                      </p>
                      <p className="text-[9px] text-bark/40 font-semibold">Active recipients targeted: {c.recipientsCount}</p>
                    </div>

                    <div className="flex items-center gap-2">
                      <span className={`text-[9px] font-bold uppercase tracking-wider px-2 py-0.5 rounded ${c.status === "Active" ? "bg-forest/15 text-forest" : "bg-sand/20 text-bark/50"
                        }`}>
                        {c.status}
                      </span>
                      <button
                        onClick={() => handleToggleCampaignStatus(c._id)}
                        className="bg-white hover:bg-sand/10 border border-sand/20 text-forest px-3 py-1 rounded-lg text-[10px] font-bold uppercase cursor-pointer transition-colors"
                      >
                        {c.status === "Active" ? "Pause" : "Resume"}
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Broadcast Form (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div>
                <h2 className="text-sm font-bold text-forest">One-Off Broadcast blast</h2>
                <p className="text-[10px] text-bark/50">Send quick marketing text blasts or email notifications immediately.</p>
              </div>

              <form onSubmit={handleSendBroadcast} className="space-y-4 pt-2">
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Marketing Channel</label>
                    <select
                      value={bcChannel}
                      onChange={e => setBcChannel(e.target.value as any)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-2.5 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="Email">📧 Email Campaign</option>
                      <option value="SMS">💬 SMS Broadcast</option>
                    </select>
                  </div>

                  <div>
                    <label className="text-[9px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Target Audience</label>
                    <select
                      value={bcTrigger}
                      onChange={e => setBcTrigger(e.target.value)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-2.5 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="All Customers">All Subscribed Users</option>
                      <option value="VIP Customers">VIP Regulars</option>
                      <option value="New Users">Subscribed (Last 7d)</option>
                    </select>
                  </div>
                </div>

                {bcChannel === "Email" && (
                  <TextField
                    label="Subject Line"
                    placeholder="e.g. Treat Yourself: Free Dessert inside!"
                    value={bcSubject}
                    onChange={e => setBcSubject(e.target.value)}
                  />
                )}

                <div>
                  <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Campaign Message</label>
                  <textarea
                    rows={4}
                    placeholder={bcChannel === "Email" ? "Write email newsletter body content..." : "Enter text message payload..."}
                    value={bcBody}
                    onChange={e => setBcBody(e.target.value)}
                    className="w-full bg-ivory rounded-lg text-xs border border-sand/15 p-3 outline-none focus:border-olive font-medium text-forest resize-none"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm"
                >
                  <Play className="w-3.5 h-3.5 fill-cream" /> Send Broadcast Run
                </button>
              </form>
            </div>
          </div>

        </div>
      )}

      {/* Tab Content 3: Premium Campaigns */}
      {!loading && activeTab === "premiumCampaigns" && (
        !isPremium ? (
          renderPremiumLocked()
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
            {/* Left Panel: Campaign Select & Edit (5 Cols) */}
            <div className="lg:col-span-5 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5 border-b border-sand/10 pb-2">
                    <Sparkles className="w-4 h-4 text-olive" /> Select Campaign Type
                  </h2>
                </div>

                <div className="space-y-2">
                  {CAMPAIGN_TEMPLATES.map((tmpl) => {
                    const IconComponent = tmpl.icon;
                    const isSelected = selectedTemplateId === tmpl.id;
                    return (
                      <button
                        key={tmpl.id}
                        onClick={() => {
                          setSelectedTemplateId(tmpl.id);
                          setCampaignSubject(tmpl.defaultSubject);
                          setCampaignBody(tmpl.defaultBody);
                          setCampaignCouponCode(tmpl.defaultCoupon);
                        }}
                        className={`w-full flex items-center gap-3 p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected ? "bg-forest/5 border-forest text-forest" : "bg-ivory border-sand/20 text-bark/60 hover:bg-sand/5"
                        }`}
                      >
                        <div className={`w-8 h-8 rounded-lg flex items-center justify-center shrink-0 ${
                          isSelected ? "bg-forest/10 text-forest" : "bg-sand/10 text-bark/40"
                        }`}>
                          <IconComponent className="w-4 h-4" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <span className="text-xs font-bold block">{tmpl.name}</span>
                        </div>
                      </button>
                    );
                  })}
                </div>

                <div className="space-y-4 border-t border-sand/10 pt-4">
                  <h3 className="text-xs font-bold text-forest uppercase tracking-wider">Campaign Customization</h3>
                  
                  <TextField
                    label="Email Subject Line"
                    value={campaignSubject}
                    onChange={(e) => setCampaignSubject(e.target.value)}
                  />

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Promo Coupon Code</label>
                    <input
                      type="text"
                      value={campaignCouponCode}
                      onChange={(e) => setCampaignCouponCode(e.target.value.toUpperCase().replace(/\s+/g, ""))}
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Campaign Body</label>
                      <span className="text-[9px] text-bark/40 font-semibold">{campaignBody.length} chars</span>
                    </div>
                    <textarea
                      rows={6}
                      value={campaignBody}
                      onChange={(e) => setCampaignBody(e.target.value)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 p-3 outline-none focus:border-olive font-medium text-forest resize-none"
                    />
                    <div className="p-2.5 bg-ivory rounded-lg border border-sand/10 text-[9px] text-bark/50 space-y-1">
                      <span className="font-bold block uppercase tracking-wider">Dynamic Placeholders:</span>
                      <p>Use <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{CustomerName}`}</code>, <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{BusinessName}`}</code>, <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{CouponCode}`}</code>, or <code className="font-mono bg-sand/20 px-1 rounded text-forest font-bold">{`{StoreUrl}`}</code> to insert details dynamically.</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>

            {/* Right Panel: Target Directory & Send Actions (7 Cols) */}
            <div className="lg:col-span-7 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex justify-between items-center">
                  <div>
                    <h2 className="text-xs font-bold text-forest uppercase tracking-wider">Target Customers</h2>
                    <p className="text-[10px] text-bark/50">Select a customer below to preview message and send manually.</p>
                  </div>
                  <span className="text-[10px] font-bold bg-sand/20 px-2 py-0.5 rounded-full text-forest">{customers.length} total</span>
                </div>

                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-3.5 h-3.5 text-bark/30" />
                  <input
                    value={premiumCampaignSearch}
                    onChange={(e) => setPremiumCampaignSearch(e.target.value)}
                    placeholder="Search customers by name, email, or phone..."
                    className="w-full bg-ivory pl-9 pr-4 py-2 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
                  />
                </div>

                <div className="space-y-2 max-h-[500px] overflow-y-auto pr-1">
                  {customersLoading ? (
                    <div className="py-12 flex justify-center text-bark/40 text-xs font-semibold gap-1.5 items-center">
                      <Loader2 className="w-4 h-4 animate-spin text-olive" />
                      Loading customer directory...
                    </div>
                  ) : customers.length === 0 ? (
                    <div className="py-12 text-center text-bark/40 text-xs font-semibold">
                      No customers found. Add customer profiles under Customer Directory first.
                    </div>
                  ) : (
                    customers
                      .filter(c => {
                        const q = premiumCampaignSearch.toLowerCase();
                        return c.name.toLowerCase().includes(q) || c.email.toLowerCase().includes(q) || c.phone.includes(q);
                      })
                      .map((cust) => {
                        const finalMsg = getRenderedMessage(cust.name);
                        const finalSubj = getRenderedSubject(cust.name);
                        const cleanPhone = cust.phone.replace(/[^0-9]/g, "");
                        const waLink = `https://api.whatsapp.com/send?phone=${cleanPhone}&text=${encodeURIComponent(finalMsg)}`;
                        const mailtoLink = `mailto:${cust.email}?subject=${encodeURIComponent(finalSubj)}&body=${encodeURIComponent(finalMsg)}`;

                        return (
                          <div key={cust.id || cust._id} className="bg-ivory/50 rounded-xl p-4 border border-sand/10 space-y-3 hover:border-sand/30 transition-all">
                            <div className="flex justify-between items-start gap-4">
                              <div>
                                <h4 className="text-xs font-bold text-forest">{cust.name}</h4>
                                <div className="text-[10px] text-bark/60 mt-0.5 space-x-2">
                                  <span>📧 {cust.email}</span>
                                  <span>📞 {cust.phone || "No phone number"}</span>
                                </div>
                              </div>
                              <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border bg-white ${
                                cust.tag === "VIP Regular" ? "text-forest border-forest/25" :
                                cust.tag === "Inactive" ? "text-terracotta border-terracotta/25" :
                                "text-bark/50 border-sand/20"
                              }`}>
                                {cust.tag || "Customer"}
                              </span>
                            </div>

                            {/* Message Preview Box */}
                            <div className="p-3 bg-white rounded-lg border border-sand/10 text-[10px] text-bark/60 whitespace-pre-wrap font-sans max-h-24 overflow-y-auto relative">
                              <span className="text-[8px] font-bold uppercase text-olive tracking-widest block border-b border-sand/10 pb-1 mb-1 select-none">Message Preview</span>
                              {finalMsg}
                            </div>

                            <div className="flex gap-2 justify-end">
                              <button
                                onClick={() => {
                                  navigator.clipboard.writeText(finalMsg);
                                  triggerToast(`Copied template for ${cust.name}!`);
                                }}
                                className="bg-white hover:bg-sand/10 border border-sand/20 text-bark/60 p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                                title="Copy content to clipboard"
                              >
                                <Copy className="w-3.5 h-3.5" />
                                <span>Copy Message</span>
                              </button>
                              <a
                                href={mailtoLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-forest hover:bg-forest-dark text-cream p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <Mail className="w-3.5 h-3.5" />
                                <span>Mail Client</span>
                              </a>
                              <a
                                href={waLink}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="bg-emerald-500 hover:bg-emerald-600 text-white p-2 rounded-lg text-[10px] font-bold uppercase flex items-center gap-1 cursor-pointer transition-colors"
                              >
                                <MessageSquare className="w-3.5 h-3.5" />
                                <span>WhatsApp</span>
                              </a>
                            </div>
                          </div>
                        );
                      })
                  )}
                </div>
              </div>
            </div>
          </div>
        )
      )}

      {/* Flash Deals Manager (Premium Only) */}
      {!loading && activeTab === "premiumCampaigns" && isPremium && (
        <div className="space-y-6 mt-8 animate-fade-in">
          <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
            <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5 border-b border-sand/10 pb-2">
              <Play className="w-4 h-4 text-olive" /> Flash Deals Manager
            </h2>

            {/* Create Flash Deal Form */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Deal Title *</label>
                <input type="text" value={fdTitle} onChange={(e) => setFdTitle(e.target.value)} placeholder="e.g. Summer Flash Sale!" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Discount Value *</label>
                <input type="text" value={fdDiscount} onChange={(e) => setFdDiscount(e.target.value)} placeholder="e.g. 25% or 500" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Coupon Code (optional)</label>
                <input type="text" value={fdCoupon} onChange={(e) => setFdCoupon(e.target.value.toUpperCase().replace(/\s+/g, ""))} placeholder="e.g. FLASH50" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Description</label>
                <input type="text" value={fdDescription} onChange={(e) => setFdDescription(e.target.value)} placeholder="Short deal description for storefront banner" className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-medium text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Starts At *</label>
                <input type="datetime-local" value={fdStartsAt} onChange={(e) => setFdStartsAt(e.target.value)} className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
              <div className="space-y-1.5">
                <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Ends At *</label>
                <input type="datetime-local" value={fdEndsAt} onChange={(e) => setFdEndsAt(e.target.value)} className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest" />
              </div>
            </div>

            <button
              onClick={handleCreateFlashDeal}
              disabled={fdCreating}
              className="bg-forest hover:bg-forest-dark text-cream px-5 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center gap-1.5 shadow-sm disabled:opacity-50"
            >
              <Play className="w-3.5 h-3.5 fill-cream" />
              {fdCreating ? "Creating..." : "Create Flash Deal"}
            </button>

            {/* Flash Deals List */}
            {flashDeals.length > 0 && (
              <div className="space-y-2 border-t border-sand/10 pt-4">
                <h3 className="text-[10px] font-bold text-bark/50 uppercase tracking-wider">Your Flash Deals</h3>
                {flashDeals.map((deal: any) => (
                  <div key={deal._id} className="bg-ivory/50 rounded-xl p-3 border border-sand/10 flex items-center justify-between gap-3">
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-forest">{deal.title}</span>
                        <span className={`text-[8px] font-bold uppercase tracking-wider px-2 py-0.5 rounded-full border ${
                          deal.status === "Active" ? "text-emerald-600 border-emerald-200 bg-emerald-50" :
                          deal.status === "Scheduled" ? "text-blue-600 border-blue-200 bg-blue-50" :
                          "text-bark/50 border-sand/20 bg-sand/10"
                        }`}>
                          {deal.status}
                        </span>
                      </div>
                      <div className="text-[10px] text-bark/50 mt-0.5 flex gap-3">
                        <span>💰 {deal.discountValue} off</span>
                        {deal.couponCode && <span>🏷️ {deal.couponCode}</span>}
                        <span>⏰ {new Date(deal.startsAt).toLocaleDateString()} — {new Date(deal.endsAt).toLocaleDateString()}</span>
                      </div>
                    </div>
                    <button
                      onClick={() => handleDeleteFlashDeal(deal._id)}
                      className="text-bark/40 hover:text-terracotta p-1.5 rounded-lg hover:bg-terracotta/5 transition-colors cursor-pointer"
                      title="Delete flash deal"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}

      {/* Referral Program Manager (Premium Only) */}
      {!loading && activeTab === "referrals" && !isPremium && renderPremiumLocked()}
      {!loading && activeTab === "referrals" && isPremium && (
        <div className="space-y-6 animate-fade-in">
          {/* Key Metrics Grid */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
                <Users className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Total Invites</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.totalReferrals}</p>
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-amber-500/10 text-amber-600 flex items-center justify-center">
                <Gift className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Signed Up</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.pendingReferrals}</p>
              </div>
            </div>

            <div className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/10 text-emerald-600 flex items-center justify-center">
                <Award className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Converted Friends</p>
                <p className="text-lg font-extrabold text-forest">{referralStats.convertedReferrals}</p>
              </div>
            </div>

            <div className={`bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm flex items-center gap-3 ${referralStats.suspectedAbuseCount > 0 ? "ring-2 ring-red-500/20" : ""}`}>
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center ${referralStats.suspectedAbuseCount > 0 ? "bg-red-500/10 text-red-500" : "bg-bark/15 text-bark"}`}>
                <AlertCircle className="w-5 h-5" />
              </div>
              <div>
                <p className="text-[10px] text-bark/50 uppercase tracking-wider font-bold">Suspicious Flags</p>
                <p className={`text-lg font-extrabold ${referralStats.suspectedAbuseCount > 0 ? "text-red-500" : "text-forest"}`}>{referralStats.suspectedAbuseCount}</p>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
            {/* Left: Settings config form (2 Cols) */}
            <div className="lg:col-span-2 space-y-6">
              <form onSubmit={handleSaveReferralConfig} className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                <div>
                  <h2 className="text-sm font-bold text-forest flex items-center gap-2">
                    <Settings className="w-4 h-4 text-olive" />
                    Referral Configuration
                  </h2>
                  <p className="text-[10px] text-bark/50">Determine how you reward customer referrals and welcome offers.</p>
                </div>

                <div className="space-y-4 pt-2">
                  <div className="flex items-center justify-between bg-ivory/50 p-3 rounded-xl border border-sand/10">
                    <div>
                      <p className="text-xs font-bold text-forest">Enable Program</p>
                      <p className="text-[9px] text-bark/50">Activate customer-to-customer referral triggers.</p>
                    </div>
                    <button
                      type="button"
                      onClick={() => setReferralConfig(prev => ({ ...prev, enabled: !prev.enabled }))}
                      className="cursor-pointer focus:outline-none"
                    >
                      {referralConfig.enabled ? (
                        <ToggleRight className="w-10 h-10 text-forest" />
                      ) : (
                        <ToggleLeft className="w-10 h-10 text-bark/30" />
                      )}
                    </button>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Friend Welcome Reward (Points)</label>
                    <input
                      type="number"
                      value={referralConfig.friendRewardValue}
                      onChange={e => setReferralConfig(prev => ({ ...prev, friendRewardValue: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g. 100"
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Referrer Reward Type</label>
                    <select
                      value={referralConfig.referrerRewardType}
                      onChange={e => setReferralConfig(prev => ({ ...prev, referrerRewardType: e.target.value as any }))}
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
                    >
                      <option value="Points">Loyalty Points</option>
                      <option value="Wallet">Wallet Store Credit</option>
                    </select>
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Referrer Reward Value</label>
                    <input
                      type="number"
                      value={referralConfig.referrerRewardValue}
                      onChange={e => setReferralConfig(prev => ({ ...prev, referrerRewardValue: parseInt(e.target.value) || 0 }))}
                      placeholder="e.g. 100"
                      className="w-full bg-ivory text-xs rounded-lg border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest"
                    />
                  </div>
                </div>

                <button
                  type="submit"
                  disabled={savingReferralConfig}
                  className="w-full bg-forest hover:bg-forest-dark text-cream py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1.5 shadow-sm disabled:opacity-50"
                >
                  {savingReferralConfig ? (
                    <>
                      <Loader2 className="w-3.5 h-3.5 animate-spin" /> Saving...
                    </>
                  ) : "Save Configuration"}
                </button>
              </form>
            </div>

            {/* Right: Audit logs table (3 Cols) */}
            <div className="lg:col-span-3 space-y-6">
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div>
                  <h2 className="text-sm font-bold text-forest">Referral Activity & Fraud Logs</h2>
                  <p className="text-[10px] text-bark/50 font-medium">Verify sign-ups, track order conversions, and release suspicious abuse flags.</p>
                </div>

                <div className="overflow-x-auto border-t border-sand/10 pt-3">
                  <table className="w-full text-[11px] text-left">
                    <thead>
                      <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Date</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Referrer</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Referred Friend</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">IP / Phone</th>
                        <th className="p-2 text-left font-bold uppercase tracking-wider">Status</th>
                        <th className="p-2 text-center font-bold uppercase tracking-wider">Action</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-sand/5">
                      {referralLogs.length === 0 ? (
                        <tr>
                          <td colSpan={6} className="text-center py-8 text-bark/40 font-medium">
                            No referral conversions logged yet.
                          </td>
                        </tr>
                      ) : (
                        referralLogs.map(log => (
                          <tr key={log._id} className="hover:bg-ivory/50 transition-colors">
                            <td className="p-2 text-bark/40 font-mono">
                              {new Date(log.createdAt).toLocaleDateString()}
                            </td>
                            <td className="p-2 font-bold text-forest text-ellipsis overflow-hidden max-w-[120px]" title={log.referrerEmail}>
                              {log.referrerEmail}
                            </td>
                            <td className="p-2 text-bark/70 text-ellipsis overflow-hidden max-w-[120px]" title={log.friendEmail}>
                              {log.friendEmail}
                            </td>
                            <td className="p-2 text-bark/40 font-mono">
                              {log.friendIp} <span className="opacity-40">/</span> {log.friendPhone}
                            </td>
                            <td className="p-2">
                              <span className={`px-2 py-0.5 rounded-[6px] text-[9px] font-extrabold uppercase tracking-wider border ${
                                log.status === "Converted" ? "text-emerald-800 border-emerald-200 bg-emerald-50" :
                                log.status === "SignedUp" ? "text-blue-800 border-blue-200 bg-blue-50" :
                                log.status === "Suspended" ? "text-red-800 border-red-200 bg-red-50" :
                                "text-amber-800 border-amber-200 bg-amber-50"
                              }`}>
                                {log.status}
                              </span>
                            </td>
                            <td className="p-2 text-center">
                              {log.status === "Suspended" && (
                                <button
                                  onClick={() => handleReleaseFraud(log._id)}
                                  className="bg-forest hover:bg-forest-dark text-cream text-[9px] font-bold uppercase px-2 py-1 rounded-md transition-colors cursor-pointer"
                                >
                                  Release Hold
                                </button>
                              )}
                            </td>
                          </tr>
                        ))
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* E-Business Card Manager (Premium Only) */}
      {!loading && activeTab === "eBusinessCard" && !isPremium && renderPremiumLocked()}
      {!loading && activeTab === "eBusinessCard" && isPremium && (
        <div className="space-y-6 animate-fade-in">
          {generatedEbc === null ? (
            /* Edit Mode: Form on the Left, Live Preview on the Right */
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
              {/* Form Configurator (5 Cols) */}
              <div className="lg:col-span-5 space-y-6">
                <form onSubmit={handleGenerateEbc} className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5">
                  <div className="border-b border-sand/10 pb-2 flex items-center justify-between">
                    <h2 className="text-xs font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                      <Contact className="w-4.5 h-4.5 text-olive" /> Card Creator
                    </h2>
                    <span className="text-[10px] font-bold text-olive bg-olive/10 px-2 py-0.5 rounded-full uppercase tracking-wider font-sans">Premium</span>
                  </div>

                  {/* Recipient Phone Number */}
                  <div className="space-y-1.5">
                    <TextField
                      label="Customer Phone Number"
                      type="text"
                      placeholder="e.g. +2348012345678"
                      value={ebcPhone}
                      onChange={(e) => setEbcPhone(e.target.value)}
                      helperText="Specify the customer's phone number to share directly to their WhatsApp."
                    />
                  </div>

                  {/* Discount Type Selection */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Discount Type</label>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setEbcDiscountType("percentage")}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          ebcDiscountType === "percentage"
                            ? "border-forest bg-forest/5 text-forest"
                            : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                        }`}
                      >
                        Percentage (%)
                      </button>
                      <button
                        type="button"
                        onClick={() => setEbcDiscountType("fixed")}
                        className={`px-3 py-2 rounded-xl border text-xs font-bold transition-all cursor-pointer ${
                          ebcDiscountType === "fixed"
                            ? "border-forest bg-forest/5 text-forest"
                            : "border-sand/20 bg-ivory text-bark/50 hover:bg-sand/5"
                        }`}
                      >
                        Fixed Amount ({currencySymbol})
                      </button>
                    </div>
                  </div>

                  {/* Discount Value */}
                  <div className="space-y-1.5">
                    <TextField
                      label={`Discount Value (${ebcDiscountType === "percentage" ? "%" : currencySymbol})`}
                      type="number"
                      placeholder="e.g. 15"
                      value={ebcDiscountVal}
                      onChange={(e) => setEbcDiscountVal(e.target.value)}
                      required
                    />
                  </div>

                  {/* Usage Times */}
                  <div className="space-y-1.5">
                    <TextField
                      label="Number of Usage Times"
                      type="number"
                      placeholder="e.g. 1"
                      value={ebcMaxUsage}
                      onChange={(e) => setEbcMaxUsage(e.target.value)}
                      helperText="How many times the customer can redeem this coupon code."
                      min={1}
                    />
                  </div>

                  {/* Card Style Select */}
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block">Card Premium Theme</label>
                    <div className="grid grid-cols-2 gap-2">
                      {[
                        { id: "gold", name: "Imperial Gold", desc: "Gold gradient theme" },
                        { id: "emerald", name: "Emerald Luxury", desc: "Deep forest theme" },
                        { id: "midnight", name: "Midnight Onyx", desc: "Minimal dark theme" },
                        { id: "rose", name: "Burgundy Velvet", desc: "Vibrant rose theme" }
                      ].map((style) => (
                        <button
                          key={style.id}
                          type="button"
                          onClick={() => setEbcCardStyle(style.id as any)}
                          className={`p-2.5 rounded-xl border text-left transition-all cursor-pointer ${
                            ebcCardStyle === style.id ? "border-forest bg-forest/5" : "border-sand/20 bg-ivory hover:bg-sand/5"
                          }`}
                        >
                          <div className="text-xs font-bold text-forest">{style.name}</div>
                          <div className="text-[9px] text-bark/40 mt-0.5">{style.desc}</div>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Submit Button */}
                  <Button
                    type="submit"
                    disabled={ebcCreating}
                    className="w-full flex items-center justify-center gap-1.5 py-3 text-xs font-bold uppercase tracking-wider bg-forest hover:bg-forest-dark text-cream rounded-xl shadow-md transition-all cursor-pointer disabled:bg-forest/50"
                  >
                    {ebcCreating ? (
                      <>
                        <Loader2 className="w-4 h-4 animate-spin" />
                        <span>Generating Card...</span>
                      </>
                    ) : (
                      <>
                        <Sparkles className="w-4 h-4" />
                        <span>Generate E-Business Card</span>
                      </>
                    )}
                  </Button>
                </form>
              </div>

              {/* Live Interactive Card Preview (7 Cols) */}
              <div className="lg:col-span-7 flex flex-col items-center gap-6 justify-center min-h-[300px]">
                <div className="text-center">
                  <h3 className="text-xs font-bold text-forest uppercase tracking-wider font-serif">Live Mockup Preview</h3>
                  <p className="text-[10px] text-bark/50">This is how your customer's card will look once generated.</p>
                </div>

                {/* The Card Element */}
                {renderCardMockup(
                  businessName,
                  ebcDiscountVal || "0",
                  ebcDiscountType,
                  ebcMaxUsage || "1",
                  "XXXX-XXXX",
                  ebcCardStyle,
                  logoImg,
                  storeUrl,
                  true, // isPreview
                  currencySymbol
                )}
              </div>
            </div>
          ) : (
            /* Success Mode: Render generated card and WhatsApp sharing controls */
            <div className="flex flex-col items-center gap-8 max-w-2xl mx-auto">
              <div className="text-center space-y-2">
                <span className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[10px] font-bold uppercase tracking-wider">
                  🎉 Card Generated Successfully!
                </span>
                <h2 className="font-serif text-2xl font-bold text-forest">Ready to Share on WhatsApp</h2>
                <p className="text-xs text-bark/60">Your e-business card is ready. Share it directly via WhatsApp or copy details below.</p>
              </div>

              {/* The Card Element with real values */}
              {renderCardMockup(
                businessName,
                generatedEbc.discountVal,
                generatedEbc.discountType,
                generatedEbc.maxUsage,
                generatedEbc.code,
                ebcCardStyle,
                logoImg,
                storeUrl,
                false, // isPreview
                currencySymbol
              )}

              {/* Action Buttons */}
              <div className="flex flex-col sm:flex-row gap-3 w-full max-w-md">
                <button
                  onClick={() => {
                    const discountText = generatedEbc.discountType === "percentage" ? `${generatedEbc.discountVal}% OFF` : `${currencySymbol}${generatedEbc.discountVal} OFF`;
                    const whatsappMsg = `Hi! Here is your exclusive e-business card from *${businessName}*! 📇\n\n🎁 *Your Discount:* ${discountText}\n🔑 *Coupon Code:* ${generatedEbc.code}\n👥 *Usage Limit:* Valid for ${generatedEbc.maxUsage} use(s)\n\nScan the QR code on the card or use this link to order:\n🔗 ${storeUrl}?code=${generatedEbc.code}\n\nThank you for choosing us! ✨`;
                    
                    const phoneClean = generatedEbc.phone.replace(/[^0-9+]/g, "");
                    const whatsappUrl = phoneClean 
                      ? `https://api.whatsapp.com/send?phone=${encodeURIComponent(phoneClean)}&text=${encodeURIComponent(whatsappMsg)}` 
                      : `https://api.whatsapp.com/send?text=${encodeURIComponent(whatsappMsg)}`;
                    
                    window.open(whatsappUrl, "_blank");
                  }}
                  className="flex-1 bg-emerald-500 hover:bg-emerald-600 text-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-md cursor-pointer border-none"
                >
                  <Share2 className="w-4 h-4" />
                  <span>Share on WhatsApp</span>
                </button>

                <button
                  onClick={() => {
                    const discountText = generatedEbc.discountType === "percentage" ? `${generatedEbc.discountVal}% OFF` : `${currencySymbol}${generatedEbc.discountVal} OFF`;
                    const copyText = `Here is your exclusive e-business card from ${businessName}! 📇\n\nDiscount: ${discountText}\nCoupon Code: ${generatedEbc.code}\nUsage Limit: Valid for ${generatedEbc.maxUsage} use(s)\n\nStore Link: ${storeUrl}?code=${generatedEbc.code}`;
                    navigator.clipboard.writeText(copyText);
                    triggerToast("WhatsApp share message copied to clipboard!");
                  }}
                  className="flex-1 bg-cream border border-sand/20 text-forest hover:bg-white py-3 rounded-xl text-xs font-bold uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 shadow-sm cursor-pointer"
                >
                  <Copy className="w-4 h-4" />
                  <span>Copy Share Text</span>
                </button>
              </div>

              <button
                onClick={handleResetEbc}
                className="text-xs font-bold text-bark/50 hover:text-forest transition-colors cursor-pointer border-b border-transparent hover:border-forest bg-transparent outline-none"
              >
                ← Create Another E-Business Card
              </button>
            </div>
          )}
        </div>
      )}

      {/* Create Promotion Dialog Modal */}
      <Dialog
        isOpen={isPromoModalOpen}
        onClose={() => setIsPromoModalOpen(false)}
        title="Create Campaign Promotion"
        scrollable
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsPromoModalOpen(false)}>Cancel</Button>
            <Button variant="contained" onClick={handleCreatePromo}>Save Promotion</Button>
          </>
        }
      >
        <div className="space-y-4">
          <div>
            <label className="text-[10px] font-bold text-bark/50 uppercase tracking-wider block mb-1">Discount Class</label>
            <select
              value={promoType}
              onChange={e => setPromoType(e.target.value as any)}
              className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-olive font-bold text-forest cursor-pointer"
            >
              <option value="Coupon Code">Coupon Promo Code (checkout)</option>
              <option value="Automatic Discount">Automatic Cart Rule</option>
              <option value="Free Delivery">Free Delivery Rule</option>
            </select>
          </div>

          {promoType === "Coupon Code" && (
            <TextField
              label="Unique Coupon Code"
              placeholder="e.g. SUMMER25"
              value={promoCode}
              onChange={e => setPromoCode(e.target.value)}
              autoFocus
            />
          )}

          <TextField
            label="Brief Description / Cart Label"
            placeholder="e.g. Get 10% off your spring pasta menu items"
            value={promoDesc}
            onChange={e => setPromoDesc(e.target.value)}
          />

          <div className="grid grid-cols-2 gap-4">
            {promoType !== "Free Delivery" && (
              <TextField
                label="Value (e.g. 10% or ₦5)"
                placeholder="10%"
                value={promoVal}
                onChange={e => setPromoVal(e.target.value)}
              />
            )}
            <TextField
              label="Min Order Spend (₦)"
              type="number"
              placeholder="0.00"
              value={promoMinOrder}
              onChange={e => setPromoMinOrder(e.target.value)}
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <TextField
              label="Start Date"
              type="date"
              value={promoStart}
              onChange={e => setPromoStart(e.target.value)}
            />
            <TextField
              label="End Date"
              type="date"
              value={promoEnd}
              onChange={e => setPromoEnd(e.target.value)}
            />
          </div>

          <TextField
            label="Maximum Usage Limit"
            type="number"
            placeholder="500"
            value={promoMaxUsage}
            onChange={e => setPromoMaxUsage(e.target.value)}
          />
        </div>
      </Dialog>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
