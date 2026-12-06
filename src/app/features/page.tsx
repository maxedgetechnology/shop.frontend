"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useMemo, useRef } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  ArrowLeft,
  RotateCw,
  Sparkles,
  DollarSign,
  TrendingUp,
  Clock,
  ShieldCheck,
  CheckCircle,
  Package,
  Users,
  Search,
  SlidersHorizontal,
  ChevronDown,
  ChevronRight,
  Volume2,
  VolumeX,
  CreditCard,
  QrCode,
  LayoutGrid,
  CalendarCheck,
  Megaphone,
  Truck,
  Globe,
  Award,
  Zap,
  HelpCircle,
  Layers,
  ChefHat,
  Smartphone,
  Gift,
  RefreshCw,
  AlertTriangle,
  Star,
  MapPin,
  Heart,
  Compass,
  Check,
  UserCheck,
  Coffee,
  Ticket,
  Store,
  Boxes,
  Barcode,
  ShoppingBasket
} from "lucide-react";

import { Dialog } from "@/components/ui/Dialog";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Snackbar } from "@/components/ui/Snackbar";

// Currency configs for customer rewards & savings
type CurrencyCode = "USD" | "GBP" | "NGN";

interface CurrencyConfig {
  code: CurrencyCode;
  symbol: string;
  name: string;
  multiplier: number;
  flag: string;
}

const CURRENCIES: Record<CurrencyCode, CurrencyConfig> = {
  USD: { code: "USD", symbol: "$", name: "US Dollar ($)", multiplier: 1, flag: "🇺🇸" },
  GBP: { code: "GBP", symbol: "£", name: "British Pound (£)", multiplier: 0.8, flag: "🇬🇧" },
  NGN: { code: "NGN", symbol: "₦", name: "Nigerian Naira (₦)", multiplier: 1400, flag: "🇳🇬" },
};

// Audience Mode: Shoppers/Customers vs Retail Shop Owners
type AudienceMode = "customers" | "merchants";

// Category definitions
type CategoryId =
  | "all"
  | "groceries"
  | "delivery"
  | "pickup"
  | "pricing"
  | "rewards"
  | "freshness"
  // Merchant categories
  | "merchant_orders"
  | "merchant_pos"
  | "merchant_ai"
  | "merchant_stock";

interface CategoryMeta {
  id: CategoryId;
  name: string;
  shortName: string;
  icon: any;
  audience: "customers" | "merchants" | "both";
}

const CUSTOMER_CATEGORIES: CategoryMeta[] = [
  { id: "all", name: "All Features & Benefits", shortName: "All Benefits", icon: Sparkles, audience: "customers" },
  { id: "groceries", name: "Specialty & Pantry Groceries", shortName: "Find Groceries", icon: ShoppingBasket, audience: "customers" },
  { id: "delivery", name: "Express 1-Hour & Same-Day Delivery", shortName: "Fast Delivery", icon: Truck, audience: "customers" },
  { id: "pickup", name: "Click & Collect (Skip the Queue)", shortName: "Click & Collect", icon: Store, audience: "customers" },
  { id: "pricing", name: "Direct Shelf Pricing (No Markups)", shortName: "Fair Pricing", icon: DollarSign, audience: "customers" },
  { id: "rewards", name: "Pantry Rewards & Bulk Savings", shortName: "Rewards & Points", icon: Gift, audience: "customers" },
  { id: "freshness", name: "Cold-Chain & Freshness Guarantee", shortName: "Quality & Freshness", icon: ShieldCheck, audience: "customers" },
];

const MERCHANT_CATEGORIES: CategoryMeta[] = [
  { id: "all", name: "All Retail Tools", shortName: "All Tools", icon: Sparkles, audience: "merchants" },
  { id: "merchant_orders", name: "0% Commission Direct Online Store", shortName: "0% Commission", icon: DollarSign, audience: "merchants" },
  { id: "merchant_pos", name: "Fast Barcode Scanner POS", shortName: "Barcode POS", icon: Barcode, audience: "merchants" },
  { id: "merchant_ai", name: "AI Demand & Restock Predictor", shortName: "AI Forecasting", icon: TrendingUp, audience: "merchants" },
  { id: "merchant_stock", name: "Real-Time Stock & Expiry Control", shortName: "Inventory & Expiry", icon: Boxes, audience: "merchants" },
];

interface FlashcardData {
  id: string;
  audience: AudienceMode;
  category: CategoryId;
  tag: string;
  icon: any;
  problem: string;
  featureTitle: string;
  benefitHeadline: string;
  quickPoints: string[];
  howItHelps: string;
  financialImpactRaw: {
    usd: number;
    prefix?: string;
    suffix: string;
    label: string;
  };
  keyBadges: string[];
  proTip: string;
  actionUrl: string;
  actionLabel: string;
}

const ALL_FLASHCARDS: FlashcardData[] = [
  // ── CUSTOMER / SHOPPER FLASHCARDS ────────────────────────────
  {
    id: "cust-specialty-groceries",
    audience: "customers",
    category: "groceries",
    tag: "Hard-to-Find Foods",
    icon: ShoppingBasket,
    problem: "Driving 45 minutes to 3 different specialty stores only to find authentic spices, snails, or yam flour out of stock.",
    featureTitle: "Verified Local & Cultural Grocery Catalog",
    benefitHeadline: "Shop authentic Afro-Caribbean and specialty ingredients from local stores in one unified cart.",
    quickPoints: [
      "Find genuine ingredients: Golden Sella Rice, Fresh Snails, Smoked Catfish, Ogbono, Chin-Chin, and Pounded Yam",
      "Real-time store shelf availability: Never drive to a shop to find empty shelves again",
      "One single checkout combining fresh produce, butchery, and dry pantry essentials"
    ],
    howItHelps:
      "my247shop connects you directly with neighborhood food stores, cultural grocers, and supermarkets. Browse authentic ingredients, see live stock levels, and place your order from your sofa.",
    financialImpactRaw: {
      usd: 120,
      suffix: " in travel saved",
      label: "Saved in avoided gas, parking, and weekend market transit per month"
    },
    keyBadges: ["Authentic Specialty Foods", "Real-Time Stock Check", "Zero Fruitless Trips"],
    proTip: "Use the search bar to find exact regional brand favorites like Tilda, Jolly Boy, or Spicity Seasoning!",
    actionUrl: "/site",
    actionLabel: "Shop Local Groceries"
  },
  {
    id: "cust-direct-pricing",
    audience: "customers",
    category: "pricing",
    tag: "Zero App Markups",
    icon: DollarSign,
    problem: "Third-party grocery delivery apps inflate shelf prices by 15% to 25% on top of high service charges.",
    featureTitle: "Direct-From-Store Shelf Pricing Guarantee",
    benefitHeadline: "Pay the exact in-store shelf price with zero hidden grocery markups.",
    quickPoints: [
      "Prices online match the exact physical shelf sticker in the aisle",
      "No inflated fees per item—what the store charges is what you pay",
      "Complete transparency on delivery rates with zero surprise checkout surcharges"
    ],
    howItHelps:
      "Aggregator delivery platforms mark up grocery prices to squeeze extra profit. On my247shop, you buy directly from the store. You pay honest shelf prices and save significant money on every haul.",
    financialImpactRaw: {
      usd: 85,
      suffix: "/mo",
      label: "Average grocery bill savings compared to third-party delivery apps"
    },
    keyBadges: ["Direct Shelf Prices", "No Inflated Items", "Transparent Receipts"],
    proTip: "Compare your weekly receipt with third-party delivery apps to see how much you save on pantry staples!",
    actionUrl: "/site",
    actionLabel: "Browse Transparent Pricing"
  },
  {
    id: "cust-click-collect",
    audience: "customers",
    category: "pickup",
    tag: "Skip the Lines",
    icon: Store,
    problem: "Wandering grocery aisles for 40 minutes after work and standing in a 20-person checkout queue.",
    featureTitle: "1-Tap Click & Collect (Ready in 30 Mins)",
    benefitHeadline: "Order during your commute, walk into the store, grab your bag, and leave.",
    quickPoints: [
      "Store associates handpick and carefully pack your fresh goods before you arrive",
      "Designated pickup counter: Walk in, show your pickup QR code, and walk out",
      "100% free with zero packaging or convenience charges"
    ],
    howItHelps:
      "Skip the crowded aisles and noisy registers. Place your grocery order while on the bus or at your desk. Your bags are sealed and waiting the moment you pull up to the store.",
    financialImpactRaw: {
      usd: 35,
      suffix: " mins saved",
      label: "Average time saved per grocery shopping trip"
    },
    keyBadges: ["Ready in 30 Mins", "Zero Queueing", "100% Free Pickup"],
    proTip: "Choose Click & Collect on your drive home to save on delivery fees while skipping checkout lines!",
    actionUrl: "/site",
    actionLabel: "Try Click & Collect"
  },
  {
    id: "cust-fast-delivery",
    audience: "customers",
    category: "delivery",
    tag: "Same-Day Delivery",
    icon: Truck,
    problem: "Supermarket delivery slots require booking 4 days in advance, leaving you with an empty fridge tonight.",
    featureTitle: "Express Same-Day Grocery & Pantry Delivery",
    benefitHeadline: "Freshly packed groceries delivered to your door in as fast as 1 hour.",
    quickPoints: [
      "Direct dispatch from your nearest local grocery store or mart",
      "Live GPS tracking lets you watch your courier from store counter to your front door",
      "Delivered with insulated cold packaging for fresh meats, seafood, and produce"
    ],
    howItHelps:
      "Need cooking oil, plantains, or fresh garlic for tonight's dinner? Order on my247shop and a local courier brings it directly to your kitchen counter before you even start the stove.",
    financialImpactRaw: {
      usd: 4,
      suffix: " days saved",
      label: "Compared to booking traditional big-chain supermarket delivery windows"
    },
    keyBadges: ["As Fast as 1 Hour", "Live GPS Courier", "Fresh to Doorstep"],
    proTip: "Check your neighborhood store's daily delivery cutoff times for guaranteed dinner-hour arrivals!",
    actionUrl: "/site",
    actionLabel: "Order Same-Day Groceries"
  },
  {
    id: "cust-quality-freshness",
    audience: "customers",
    category: "freshness",
    tag: "Freshness Guaranteed",
    icon: ShieldCheck,
    problem: "Receiving defrosted seafood, bruised tomatoes, or green plantains when you asked for ripe ones.",
    featureTitle: "Trained Store Packers & Freshness Guarantee",
    benefitHeadline: "Picked with care by knowledgeable store staff, or get an instant 1-tap refund.",
    quickPoints: [
      "Store specialists inspect every item for quality, weight, and expiry dates",
      "Cold-chain packaging preserves chilled meats, poultry, and frozen seafood",
      "If anything doesn't meet your standard, snap a quick photo for an instant store credit"
    ],
    howItHelps:
      "We don't use rushed gig couriers who toss bruised fruit into plastic bags. Trained store team members select your groceries with the same care they would choose for their own family.",
    financialImpactRaw: {
      usd: 100,
      suffix: "% guaranteed",
      label: "Full replacement or instant credit if any produce is not fresh"
    },
    keyBadges: ["Hand-Selected Quality", "Cold-Chain Preserved", "Instant 1-Tap Refund"],
    proTip: "Add custom picker notes like 'Please pick ripe yellow plantains for frying tonight'!",
    actionUrl: "/site",
    actionLabel: "Shop Fresh Produce"
  },
  {
    id: "cust-pantry-rewards",
    audience: "customers",
    category: "rewards",
    tag: "Pantry Cash-Back",
    icon: Gift,
    problem: "Spending hundreds on family groceries every month with zero reward points or meaningful savings.",
    featureTitle: "my247shop Shopper Rewards & Cash Points",
    benefitHeadline: "Earn loyalty points on every grocery haul and redeem them for instant discounts.",
    quickPoints: [
      "Earn points on every rice bag, cooking sauce, snack, and beverage you buy",
      "Redeem points directly at checkout to slash your total grocery bill",
      "Unlock exclusive member discounts on bulk wholesale cartons and seasonal essentials"
    ],
    howItHelps:
      "Groceries are an essential weekly expense. my247shop makes sure every dollar or naira you spend works for you by returning reward credits that take real money off future grocery bills.",
    financialImpactRaw: {
      usd: 150,
      suffix: "/yr",
      label: "Average grocery cash savings earned by loyal households"
    },
    keyBadges: ["Instant Checkout Discounts", "Bulk Member Savings", "Pantry Cash-Back"],
    proTip: "Bulk items like 10kg rice bags and carton seasonings earn double loyalty reward points!",
    actionUrl: "/login",
    actionLabel: "Start Earning Shopper Points"
  },
  {
    id: "cust-repeat-restock",
    audience: "customers",
    category: "groceries",
    tag: "1-Tap Reorder",
    icon: RefreshCw,
    problem: "Realizing you've run out of cooking oil, salt, or baby essentials late at night.",
    featureTitle: "1-Tap Quick Pantry Restock List",
    benefitHeadline: "Save your everyday essentials and reorder your weekly staples in 10 seconds.",
    quickPoints: [
      "Your favorite recurring items are saved automatically into your quick restock pantry",
      "One click to add milk, rice, garlic, bread, and water into your basket",
      "Set friendly restock reminders so your kitchen pantry never runs dry"
    ],
    howItHelps:
      "Building a 30-item grocery cart from scratch every week takes 20 minutes. With 1-Tap Restock, your frequent staples are ready to re-order the moment you open the app.",
    financialImpactRaw: {
      usd: 15,
      suffix: " mins saved",
      label: "Saved per grocery ordering session with saved pantry lists"
    },
    keyBadges: ["10-Second Checkout", "Saved Household List", "Never Run Dry"],
    proTip: "Star your top 5 daily staples in your profile so they always appear at the very top of your screen!",
    actionUrl: "/site",
    actionLabel: "Build Your Pantry List"
  },
  {
    id: "cust-shopper-chat",
    audience: "customers",
    category: "freshness",
    tag: "No Bad Substitutions",
    icon: Smartphone,
    problem: "Supermarket apps silently substituting beef for pork or green bananas for ripe ones without asking.",
    featureTitle: "Live Packer WhatsApp Chat & Replacement Approval",
    benefitHeadline: "If an item is low, your store associate chats with you to pick the exact alternative.",
    quickPoints: [
      "Store packer sends a quick photo of available alternatives before packing",
      "Approve or decline substitutions with a single tap on your phone",
      "Zero surprise unwanted items in your grocery bags upon arrival"
    ],
    howItHelps:
      "No more opening your grocery bag to find a completely wrong brand or unusable replacement. You stay in full control with quick, photo-verified chat approval.",
    financialImpactRaw: {
      usd: 0,
      suffix: " unwanted items",
      label: "100% control over product substitutions before checkout"
    },
    keyBadges: ["Photo Verification", "1-Tap Approval", "Zero Bad Substitutes"],
    proTip: "Leave your preferred phone number on checkout so the store associate can send quick photo options!",
    actionUrl: "/site",
    actionLabel: "Shop With Confidence"
  },

  // ── RETAIL SHOP & SUPERMARKET OWNER / MERCHANT FLASHCARDS ──
  {
    id: "merch-direct-shop",
    audience: "merchants",
    category: "merchant_orders",
    tag: "0% Commission Store",
    icon: Store,
    problem: "Aggregator delivery apps take 15% to 30% of your retail margin on every grocery basket sold.",
    featureTitle: "Zero-Commission White-Label Online Storefront",
    benefitHeadline: "Sell groceries online directly to customers and keep 100% of your retail markup.",
    quickPoints: [
      "Beautiful web store with search, categories, and direct customer checkout",
      "Zero middleman cut on your products—every penny stays in your business",
      "Own your customer phone numbers and emails for repeat automated marketing"
    ],
    howItHelps:
      "Why surrender 20% of your thin retail grocery margin to apps? Launch your own branded store in minutes. Customers buy directly from you, and profits stay in your bank account.",
    financialImpactRaw: {
      usd: 24500,
      suffix: "/yr",
      label: "Average commission fees saved by independent supermarkets on my247shop"
    },
    keyBadges: ["0% Middleman Cut", "Direct Bank Payouts", "Own Your Customers"],
    proTip: "Print store pickup bags featuring your direct website URL to migrate walk-in customers online!",
    actionUrl: "/page",
    actionLabel: "Calculate Retail Savings"
  },
  {
    id: "merch-barcode-pos",
    audience: "merchants",
    category: "merchant_pos",
    tag: "Line-Busting POS",
    icon: Barcode,
    problem: "Slow cashier registers cause Saturday afternoon lines that wrap around the grocery aisles.",
    featureTitle: "High-Speed Barcode POS & Cash Register",
    benefitHeadline: "Scan barcodes in milliseconds, calculate weighted produce, and bust checkout lines.",
    quickPoints: [
      "Works seamlessly with USB and Bluetooth barcode scanners and scales",
      "Instant order holding: Park an indecisive shopper's cart and ring up the next customer",
      "Accepts contactless cards, Apple Pay, cash, and digital mobile receipts"
    ],
    howItHelps:
      "Keep counter queues moving at lightning speed. Scan items in a fraction of a second, apply discounts automatically, and process group payments without register lag.",
    financialImpactRaw: {
      usd: 8500,
      suffix: "/yr",
      label: "Value of faster counter throughput and eliminated queue walkouts"
    },
    keyBadges: ["Barcode Scanning", "Order Hold/Recall", "Touchscreen Register"],
    proTip: "Use the Quick Add feature to sell unbarcoded seasonal produce like yams and loose vegetables in 1 tap!",
    actionUrl: "/pos",
    actionLabel: "Test Retail POS"
  },
  {
    id: "merch-inventory-expiry",
    audience: "merchants",
    category: "merchant_stock",
    tag: "Zero Stockouts",
    icon: Boxes,
    problem: "Perishable goods expire unnoticed on back shelves while bestsellers unexpectedly run out of stock.",
    featureTitle: "Real-Time Inventory & Expiry Date Alert System",
    benefitHeadline: "Track stock across physical shelves and online storefronts with low-stock warnings.",
    quickPoints: [
      "Inventory updates in real-time as items are scanned at POS or bought online",
      "Proactive warnings before high-velocity pantry goods run completely out",
      "Expiry alerts prompt timely markdowns to eliminate costly inventory spoilage"
    ],
    howItHelps:
      "Never disappoint a shopper with out-of-stock items or throw expired stock in the trash. The system tracks shelf velocity and alerts managers to reorder well before supplies run out.",
    financialImpactRaw: {
      usd: 11200,
      suffix: "/yr",
      label: "Saved in avoided perishable stock spoilage and forgotten inventory"
    },
    keyBadges: ["Synced Online & In-Store", "Low-Stock Alerts", "Expiry Tracking"],
    proTip: "Set low-stock thresholds to 3 days of average sales volume so suppliers have time to deliver!",
    actionUrl: "/dashboard",
    actionLabel: "Inspect Stock Dashboard"
  },
  {
    id: "merch-ai-forecasting",
    audience: "merchants",
    category: "merchant_ai",
    tag: "AI Demand Coach",
    icon: TrendingUp,
    problem: "Over-ordering perishable dairy and meats ties up thousands in cash that spoils before selling.",
    featureTitle: "AI Restock & Sales Demand Predictor",
    benefitHeadline: "Know exactly how many cases of each product to order based on predictive AI.",
    quickPoints: [
      "Forecasts weekend vs. weekday sales surges across dairy, meats, and dry goods",
      "Identifies slow-moving products taking up valuable shelf space",
      "Recommends automated bundle discounts to clear slow inventory profitably"
    ],
    howItHelps:
      "Eliminate expensive retail guessing games. Our retail machine learning engine analyzes your past sales history to recommend optimal reorder quantities, keeping working capital liquid.",
    financialImpactRaw: {
      usd: 14800,
      suffix: "/yr",
      label: "Retained by optimizing purchasing cycles and reducing dead stock"
    },
    keyBadges: ["7-Day Demand Predictor", "Slow-Item Detector", "Smart Purchasing"],
    proTip: "Review the AI Restock report before meeting with food and beverage distributors each week!",
    actionUrl: "/dashboard",
    actionLabel: "Explore AI Demand Suite"
  }
];

export default function ShopFeaturesFlashcardsPage() {
  // Main Audience Toggle: Shoppers (default) vs Merchants
  const [audience, setAudience] = useState<AudienceMode>("customers");

  // Category & Search State
  const [activeCategory, setActiveCategory] = useState<CategoryId>("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Mode state: Deck vs Grid
  const [viewMode, setViewMode] = useState<"deck" | "grid">("deck");

  // Deck State
  const [currentIndex, setCurrentIndex] = useState(0);
  const [isFlipped, setIsFlipped] = useState(false);

  // Sound effects toggle
  const [soundEnabled, setSoundEnabled] = useState(false);

  // Currency toggle state
  const [currency, setCurrency] = useState<CurrencyCode>("USD");
  const [currencyDropdown, setCurrencyDropdown] = useState(false);

  // Explored cards tracker
  const [exploredIds, setExploredIds] = useState<Set<string>>(new Set(["cust-specialty-groceries"]));

  // Demo / Contact dialog state
  const [demoOpen, setDemoOpen] = useState(false);
  const [demoFullName, setDemoFullName] = useState("");
  const [demoEmail, setDemoEmail] = useState("");
  const [demoPhone, setDemoPhone] = useState("");
  const [demoNotes, setDemoNotes] = useState("");
  const [demoLoading, setDemoLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Sound synthesizer using Web Audio API
  const audioCtxRef = useRef<AudioContext | null>(null);

  const playSound = (type: "flip" | "nav" | "complete") => {
    if (!soundEnabled || typeof window === "undefined") return;
    try {
      const AudioCtx = window.AudioContext || (window as any).webkitAudioContext;
      if (!audioCtxRef.current) {
        audioCtxRef.current = new AudioCtx();
      }
      const ctx = audioCtxRef.current;
      if (ctx.state === "suspended") {
        ctx.resume();
      }

      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.connect(gain);
      gain.connect(ctx.destination);

      const now = ctx.currentTime;

      if (type === "flip") {
        osc.type = "sine";
        osc.frequency.setValueAtTime(340, now);
        osc.frequency.exponentialRampToValueAtTime(560, now + 0.12);
        gain.gain.setValueAtTime(0.12, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.12);
        osc.start(now);
        osc.stop(now + 0.12);
      } else if (type === "nav") {
        osc.type = "triangle";
        osc.frequency.setValueAtTime(460, now);
        osc.frequency.exponentialRampToValueAtTime(380, now + 0.08);
        gain.gain.setValueAtTime(0.08, now);
        gain.gain.exponentialRampToValueAtTime(0.001, now + 0.08);
        osc.start(now);
        osc.stop(now + 0.08);
      }
    } catch (_) {
      // Audio fallback silent
    }
  };

  // Get categories list for current audience
  const categoriesList = audience === "customers" ? CUSTOMER_CATEGORIES : MERCHANT_CATEGORIES;

  // Filter cards by audience, category, and search query
  const filteredCards = useMemo(() => {
    return ALL_FLASHCARDS.filter((card) => {
      const matchesAudience = card.audience === audience;
      const matchesCategory =
        activeCategory === "all" || card.category === activeCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchesSearch =
        !q ||
        card.featureTitle.toLowerCase().includes(q) ||
        card.problem.toLowerCase().includes(q) ||
        card.benefitHeadline.toLowerCase().includes(q) ||
        card.tag.toLowerCase().includes(q) ||
        card.quickPoints.some((p) => p.toLowerCase().includes(q));

      return matchesAudience && matchesCategory && matchesSearch;
    });
  }, [audience, activeCategory, searchQuery]);

  // Keep currentIndex bounded
  useEffect(() => {
    if (currentIndex >= filteredCards.length) {
      setCurrentIndex(0);
    }
    setIsFlipped(false);
  }, [filteredCards.length, audience]);

  // Mark current card as explored
  useEffect(() => {
    if (filteredCards[currentIndex]) {
      setExploredIds((prev) => new Set([...prev, filteredCards[currentIndex].id]));
    }
  }, [currentIndex, filteredCards]);

  // Deck Navigation Handlers
  const handleNext = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    playSound("nav");
    setCurrentIndex((prev) => (prev + 1) % filteredCards.length);
  };

  const handlePrev = () => {
    if (filteredCards.length === 0) return;
    setIsFlipped(false);
    playSound("nav");
    setCurrentIndex((prev) => (prev - 1 + filteredCards.length) % filteredCards.length);
  };

  const handleFlip = () => {
    playSound("flip");
    setIsFlipped(!isFlipped);
  };

  const handleShuffle = () => {
    if (filteredCards.length <= 1) return;
    playSound("nav");
    setIsFlipped(false);
    let randomIndex = Math.floor(Math.random() * filteredCards.length);
    if (randomIndex === currentIndex) {
      randomIndex = (currentIndex + 1) % filteredCards.length;
    }
    setCurrentIndex(randomIndex);
  };

  // Keyboard navigation
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (demoOpen) return;
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) {
        return;
      }

      if (e.key === "ArrowRight" || e.key === "l" || e.key === "L") {
        e.preventDefault();
        handleNext();
      } else if (e.key === "ArrowLeft" || e.key === "h" || e.key === "H") {
        e.preventDefault();
        handlePrev();
      } else if (e.key === " " || e.key === "Enter" || e.key === "ArrowUp" || e.key === "ArrowDown") {
        e.preventDefault();
        handleFlip();
      }
    };

    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  });

  // Currency Formatter Helper
  const formatImpact = (rawAmountUsd: number, suffix: string, prefix = "+") => {
    if (rawAmountUsd === 0) {
      return `Zero${suffix}`;
    }
    const curr = CURRENCIES[currency];
    const converted = Math.round(rawAmountUsd * curr.multiplier);

    let formattedStr = converted.toLocaleString();
    if (currency === "NGN") {
      if (converted >= 1000000) {
        formattedStr = `${(converted / 1000000).toFixed(1)}M`;
      } else if (converted >= 1000) {
        formattedStr = `${(converted / 1000).toFixed(0)}k`;
      }
    }

    return `${prefix}${curr.symbol}${formattedStr}${suffix}`;
  };

  // Demo Submission
  const handleDemoSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (demoLoading) return;
    setDemoLoading(true);

    const whatsappMessage = `Hi! I have a question about my247shop features.\n\nName: ${demoFullName}\nEmail: ${demoEmail}\nPhone: ${demoPhone}\nNotes: ${demoNotes}`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=447462778088&text=${encodeURIComponent(whatsappMessage)}`;

    try {
      await fetch(apiUrl("/demo-requests"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          fullName: demoFullName,
          email: demoEmail,
          phone: demoPhone,
          restaurantName: demoNotes,
        }),
      });
    } catch (_) {
      // Proceed gracefully
    } finally {
      setDemoLoading(false);
      setDemoOpen(false);
      setToastMsg("Connecting you with our grocery & retail specialist on WhatsApp...");
      setToastOpen(true);
      window.open(whatsappUrl, "_blank");
    }
  };

  const currentCard = filteredCards[currentIndex];
  const totalAudienceCards = ALL_FLASHCARDS.filter((c) => c.audience === audience).length;
  const exploredCount = Array.from(exploredIds).filter((id) =>
    ALL_FLASHCARDS.some((c) => c.id === id && c.audience === audience)
  ).length;

  const progressPercent = Math.min(
    100,
    Math.round((exploredCount / Math.max(1, totalAudienceCards)) * 100)
  );

  return (
    <div className="min-h-screen bg-ivory text-bark font-sans selection:bg-forest selection:text-cream flex flex-col">
      
      {/* ── Top Header ─────────────────────────────────────── */}
      <header className="sticky top-0 z-40 bg-cream/95 backdrop-blur-md border-b border-sand/30 px-4 sm:px-8 py-3.5 shadow-xs">
        <div className="max-w-7xl mx-auto flex items-center justify-between gap-4">
          
          {/* Logo & Brand */}
          <div className="flex items-center gap-3">
            <Link href="/" className="flex items-center gap-2.5 group">
              <div className="w-9 h-9 rounded-xl bg-forest text-cream flex items-center justify-center shadow-xs group-hover:scale-105 transition-transform">
                <ShoppingBag className="w-5 h-5 text-white" />
              </div>
              <div>
                <span className="font-serif text-2xl font-bold tracking-tight text-forest block leading-none">
                  my247shop
                </span>
                <span className="text-[10px] uppercase font-bold tracking-widest text-[#6E6E6E] block mt-0.5">
                  Retail & Shopper Superpowers
                </span>
              </div>
            </Link>
          </div>

          {/* Primary Audience Switcher (Shoppers vs Shop Owners) */}
          <div className="flex items-center bg-[#F2F4F7] p-1 rounded-full border border-sand/40 shadow-xs">
            <button
              onClick={() => {
                setAudience("customers");
                setActiveCategory("all");
                setCurrentIndex(0);
                playSound("nav");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                audience === "customers"
                  ? "bg-forest text-white shadow-xs"
                  : "text-bark/70 hover:text-forest"
              }`}
            >
              <ShoppingBasket className="w-3.5 h-3.5" /> For Shoppers & Families
            </button>

            <button
              onClick={() => {
                setAudience("merchants");
                setActiveCategory("all");
                setCurrentIndex(0);
                playSound("nav");
              }}
              className={`px-4 py-1.5 rounded-full text-xs font-bold flex items-center gap-1.5 transition-all cursor-pointer ${
                audience === "merchants"
                  ? "bg-forest text-white shadow-xs"
                  : "text-bark/70 hover:text-forest"
              }`}
            >
              <Store className="w-3.5 h-3.5" /> For Supermarkets & Retailers
            </button>
          </div>

          {/* Right Controls: View Switcher, Sound, Currency */}
          <div className="flex items-center gap-2.5">
            {/* View Mode Toggle (Desktop) */}
            <div className="hidden lg:flex items-center bg-[#F2F4F7] rounded-xl border border-sand/40 p-0.5">
              <button
                onClick={() => setViewMode("deck")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  viewMode === "deck" ? "bg-forest text-white" : "text-bark/60 hover:text-forest"
                }`}
                title="Single Card Deck View"
              >
                <Layers className="w-3.5 h-3.5" /> Deck
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold flex items-center gap-1 transition-all cursor-pointer ${
                  viewMode === "grid" ? "bg-forest text-white" : "text-bark/60 hover:text-forest"
                }`}
                title="Browse All Cards"
              >
                <LayoutGrid className="w-3.5 h-3.5" /> Grid
              </button>
            </div>

            {/* Audio Toggle */}
            <button
              onClick={() => {
                const next = !soundEnabled;
                setSoundEnabled(next);
                if (next) playSound("flip");
              }}
              title={soundEnabled ? "Mute audio" : "Turn on card flip sound"}
              className={`p-2 rounded-xl border transition-all cursor-pointer ${
                soundEnabled
                  ? "bg-forest/15 text-forest border-forest/30 shadow-xs"
                  : "bg-cream text-bark/40 border-sand/40 hover:text-bark"
              }`}
            >
              {soundEnabled ? <Volume2 className="w-4 h-4" /> : <VolumeX className="w-4 h-4" />}
            </button>

            {/* Currency Switcher */}
            <div className="relative">
              <button
                onClick={() => setCurrencyDropdown(!currencyDropdown)}
                className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-sand/40 bg-white text-xs font-bold text-forest shadow-xs hover:border-forest/40 transition-colors cursor-pointer"
              >
                <span>{CURRENCIES[currency].flag}</span>
                <span>{CURRENCIES[currency].code}</span>
                <ChevronDown className="w-3 h-3 text-sand" />
              </button>

              {currencyDropdown && (
                <>
                  <div className="fixed inset-0 z-40" onClick={() => setCurrencyDropdown(false)} />
                  <div className="absolute right-0 mt-2 w-44 bg-white border border-sand/30 rounded-2xl shadow-xl py-1 z-50 animate-fade-in">
                    {(Object.keys(CURRENCIES) as CurrencyCode[]).map((code) => (
                      <button
                        key={code}
                        onClick={() => {
                          setCurrency(code);
                          setCurrencyDropdown(false);
                          playSound("nav");
                        }}
                        className={`w-full flex items-center justify-between px-3.5 py-2 text-xs font-semibold text-left transition-colors cursor-pointer ${
                          currency === code
                            ? "bg-forest/10 text-forest font-bold"
                            : "text-bark/80 hover:bg-sand/20"
                        }`}
                      >
                        <span className="flex items-center gap-2">
                          <span>{CURRENCIES[code].flag}</span>
                          <span>{CURRENCIES[code].name}</span>
                        </span>
                        {currency === code && <CheckCircle className="w-3.5 h-3.5 text-forest" />}
                      </button>
                    ))}
                  </div>
                </>
              )}
            </div>

            <Link href="/" className="hidden sm:inline-flex">
              <Button variant="contained" size="sm">
                {audience === "customers" ? "Start Shopping" : "For Retailers"}
              </Button>
            </Link>
          </div>
        </div>
      </header>

      {/* ── Main Hero & Intro Section ────────────────────── */}
      <section className="bg-gradient-to-b from-white via-white/80 to-ivory border-b border-sand/20 py-10 px-4 sm:px-6">
        <div className="max-w-4xl mx-auto text-center space-y-4">
          <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-forest/10 border border-forest/20 text-xs font-bold text-forest uppercase tracking-widest animate-fade-in">
            <Sparkles className="w-3.5 h-3.5 text-forest" />
            <span>{audience === "customers" ? "The Everyday Shopper's Guide" : "The Retail & Supermarket OS"}</span>
          </div>

          <h1 className="font-serif text-3xl sm:text-5xl font-bold text-[#111111] leading-tight tracking-tight">
            {audience === "customers"
              ? "Everything You Need for Your Kitchen. Zero Queueing."
              : "Protect Retail Margins. Sell Groceries Online Without 25% App Fees."}
          </h1>

          <p className="text-sm sm:text-base text-[#6E6E6E] max-w-2xl mx-auto leading-relaxed">
            {audience === "customers"
              ? "Shop authentic cultural groceries, everyday pantry staples, and fresh household essentials at direct in-store prices with express delivery or fast pickup."
              : "Discover how my247shop gives supermarkets, grocery stores, and specialty retailers high-speed barcode POS, real-time inventory sync, and direct online storefronts."}
          </p>

          {/* Gamified Exploration Progress Bar */}
          <div className="max-w-md mx-auto pt-2 space-y-1.5">
            <div className="flex items-center justify-between text-xs font-bold text-bark/70">
              <span className="flex items-center gap-1.5">
                <Award className="w-4 h-4 text-forest" />
                <span>Explored: {exploredCount} of {totalAudienceCards} Flashcards</span>
              </span>
              <span className="text-forest font-mono">{progressPercent}%</span>
            </div>
            <div className="h-2 w-full bg-sand/40 rounded-full overflow-hidden">
              <div
                className="h-full bg-gradient-to-r from-forest to-blue-600 transition-all duration-500 rounded-full"
                style={{ width: `${progressPercent}%` }}
              />
            </div>
          </div>
        </div>
      </section>

      {/* ── Category Filters & Search ────────────────────── */}
      <section className="sticky top-[69px] z-30 bg-ivory/95 backdrop-blur-md border-b border-sand/20 py-3 px-4 sm:px-8">
        <div className="max-w-7xl mx-auto flex flex-col md:flex-row items-stretch md:items-center justify-between gap-3">
          
          {/* Categories Pill Scroller */}
          <div className="flex items-center gap-2 overflow-x-auto pb-1 md:pb-0 scrollbar-none no-scrollbar">
            {categoriesList.map((cat) => {
              const Icon = cat.icon;
              const isActive = activeCategory === cat.id;
              const count =
                cat.id === "all"
                  ? ALL_FLASHCARDS.filter((c) => c.audience === audience).length
                  : ALL_FLASHCARDS.filter((c) => c.audience === audience && c.category === cat.id).length;

              return (
                <button
                  key={cat.id}
                  onClick={() => {
                    setActiveCategory(cat.id);
                    setCurrentIndex(0);
                    playSound("nav");
                  }}
                  className={`flex items-center gap-2 px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all shrink-0 cursor-pointer ${
                    isActive
                      ? "bg-forest text-white shadow-sm scale-102"
                      : "bg-white text-bark/70 hover:bg-white hover:text-forest border border-sand/40"
                  }`}
                >
                  <Icon className="w-3.5 h-3.5" />
                  <span>{cat.shortName}</span>
                  <span
                    className={`text-[10px] px-1.5 py-0.2 rounded-full font-mono ${
                      isActive ? "bg-white/25 text-white" : "bg-sand/30 text-bark/60"
                    }`}
                  >
                    {count}
                  </span>
                </button>
              );
            })}
          </div>

          {/* Search Bar & Mobile View Switcher */}
          <div className="flex items-center gap-2 shrink-0">
            <div className="relative flex-1 md:w-60">
              <Search className="w-3.5 h-3.5 text-sand absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => {
                  setSearchQuery(e.target.value);
                  setCurrentIndex(0);
                }}
                placeholder={audience === "customers" ? "Search: e.g. rice, delivery, points..." : "Search: e.g. barcode, POS, stock..."}
                className="w-full bg-white border border-sand/40 rounded-xl pl-8 pr-3 py-1.5 text-xs text-bark placeholder:text-[#9B9B9B] focus:outline-none focus:border-forest"
              />
              {searchQuery && (
                <button
                  onClick={() => setSearchQuery("")}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 text-xs text-bark/40 hover:text-bark cursor-pointer"
                >
                  ✕
                </button>
              )}
            </div>

            {/* Mobile View Toggle */}
            <div className="lg:hidden flex items-center bg-white rounded-xl border border-sand/40 p-0.5">
              <button
                onClick={() => setViewMode("deck")}
                className={`p-1.5 rounded-lg ${viewMode === "deck" ? "bg-forest text-white" : "text-bark/50"}`}
                title="Deck View"
              >
                <Layers className="w-4 h-4" />
              </button>
              <button
                onClick={() => setViewMode("grid")}
                className={`p-1.5 rounded-lg ${viewMode === "grid" ? "bg-forest text-white" : "text-bark/50"}`}
                title="Grid View"
              >
                <LayoutGrid className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* ── Main Content Area ────────────────────────────── */}
      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 py-8">
        
        {/* Zero Results State */}
        {filteredCards.length === 0 ? (
          <div className="text-center py-20 bg-white border border-sand/30 rounded-3xl max-w-xl mx-auto space-y-4">
            <HelpCircle className="w-12 h-12 text-sand mx-auto" />
            <h3 className="font-serif text-2xl font-bold text-[#111111]">No matching flashcards found</h3>
            <p className="text-xs text-[#6E6E6E] max-w-sm mx-auto">
              Try searching for a different keyword or reset your category filter.
            </p>
            <Button
              variant="outline"
              size="sm"
              onClick={() => {
                setActiveCategory("all");
                setSearchQuery("");
              }}
            >
              Reset Filters
            </Button>
          </div>
        ) : viewMode === "deck" ? (
          /* ── DECK MODE (Interactive Single Flashcard) ─── */
          <div className="max-w-3xl mx-auto space-y-6">
            
            {/* Top Deck Stats & Keyboard Hints */}
            <div className="flex items-center justify-between text-xs font-semibold text-bark/60 px-2">
              <div className="flex items-center gap-2">
                <span className="font-mono text-forest font-bold bg-forest/10 px-2.5 py-1 rounded-lg">
                  Card {currentIndex + 1} of {filteredCards.length}
                </span>
                <span className="text-bark/40 hidden sm:inline">•</span>
                <span className="text-bark/70 hidden sm:inline">
                  Category: <strong className="text-bark">{categoriesList.find((c) => c.id === currentCard.category)?.shortName || currentCard.tag}</strong>
                </span>
              </div>

              <div className="flex items-center gap-3">
                <button
                  onClick={handleShuffle}
                  className="hover:text-forest text-bark/60 flex items-center gap-1 transition-colors cursor-pointer"
                  title="Shuffle to a random card"
                >
                  <RefreshCw className="w-3.5 h-3.5" /> Shuffle
                </button>
                <span className="hidden sm:inline text-bark/40">•</span>
                <span className="hidden sm:inline text-[11px] text-bark/50">
                  <kbd className="px-1.5 py-0.5 rounded bg-sand/30 text-bark font-mono text-[10px]">Space</kbd> to flip • <kbd className="px-1.5 py-0.5 rounded bg-sand/30 text-bark font-mono text-[10px]">← / →</kbd> to navigate
                </span>
              </div>
            </div>

            {/* 3D Flashcard Container */}
            <div
              className="perspective-1000 w-full min-h-[460px] sm:min-h-[480px] cursor-pointer group"
              onClick={handleFlip}
            >
              <div
                className={`relative w-full h-full min-h-[460px] sm:min-h-[480px] transition-transform duration-500 transform-style-3d ${
                  isFlipped ? "rotate-y-180" : ""
                }`}
              >
                {/* ── CARD FRONT (Problem & Feature Headline) ── */}
                <div className="absolute inset-0 backface-hidden bg-white border-2 border-sand/40 rounded-3xl p-6 sm:p-10 shadow-xl flex flex-col justify-between hover:border-forest/40 transition-all">
                  
                  {/* Card Header */}
                  <div>
                    <div className="flex items-start justify-between gap-4 mb-4">
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider bg-forest/10 text-forest border border-forest/20">
                        {currentCard.tag}
                      </span>
                      <div className="w-12 h-12 rounded-2xl bg-forest/10 text-forest flex items-center justify-center shrink-0">
                        <currentCard.icon className="w-6 h-6 stroke-[1.8]" />
                      </div>
                    </div>

                    {/* The Pain Point (The "Before") */}
                    <div className="bg-[#F2F4F7] border-l-4 border-forest p-3.5 rounded-r-xl mb-5">
                      <span className="text-[10px] uppercase font-bold text-forest tracking-widest block mb-0.5">
                        {audience === "customers" ? "The Everyday Grocery Frustration" : "The Retail Shop Headache"}
                      </span>
                      <p className="text-xs sm:text-sm font-medium text-[#111111] italic">
                        "{currentCard.problem}"
                      </p>
                    </div>

                    {/* Feature Title & Headline Win */}
                    <div className="space-y-2">
                      <h2 className="font-serif text-2xl sm:text-3xl font-bold text-[#111111] leading-snug">
                        {currentCard.featureTitle}
                      </h2>
                      <p className="text-base sm:text-lg font-medium text-forest leading-relaxed">
                        {currentCard.benefitHeadline}
                      </p>
                    </div>

                    {/* 3 Quick Bullets */}
                    <div className="space-y-2 pt-4">
                      {currentCard.quickPoints.map((point, idx) => (
                        <div key={idx} className="flex items-start gap-2.5 text-xs sm:text-sm text-[#6E6E6E]">
                          <CheckCircle className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                          <span>{point}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Card Front Footer / Flip Prompt */}
                  <div className="pt-6 border-t border-sand/30 flex items-center justify-between mt-4">
                    <span className="text-[11px] font-bold text-[#9B9B9B] uppercase tracking-wider">
                      Tap card or spacebar to flip
                    </span>
                    <span className="inline-flex items-center gap-1.5 text-xs font-bold text-forest group-hover:translate-x-1 transition-transform">
                      <span>{audience === "customers" ? "See What You Gain" : "See Retail Return"}</span>
                      <RotateCw className="w-3.5 h-3.5" />
                    </span>
                  </div>
                </div>

                {/* ── CARD BACK (Financial Impact, How it works, ROI) ── */}
                <div className="absolute inset-0 backface-hidden rotate-y-180 bg-forest text-white border-2 border-forest-dark rounded-3xl p-6 sm:p-10 shadow-2xl flex flex-col justify-between">
                  
                  <div>
                    {/* Header: Value Spotlight */}
                    <div className="flex items-start justify-between gap-4 mb-3 border-b border-white/15 pb-4">
                      <div>
                        <span className="text-[10px] uppercase font-bold tracking-widest text-white/70 block mb-1">
                          {audience === "customers" ? "Your Real Benefit" : "Retained Retail Margin"}
                        </span>
                        <div className="font-serif text-3xl sm:text-5xl font-bold text-white tracking-tight">
                          {formatImpact(
                            currentCard.financialImpactRaw.usd,
                            currentCard.financialImpactRaw.suffix,
                            currentCard.financialImpactRaw.prefix
                          )}
                        </div>
                        <p className="text-[11px] text-white/80 mt-1">
                          {currentCard.financialImpactRaw.label}
                        </p>
                      </div>
                      <div className="w-12 h-12 rounded-2xl bg-white/15 text-white flex items-center justify-center shrink-0">
                        <Award className="w-6 h-6" />
                      </div>
                    </div>

                    {/* How It Helps */}
                    <div className="space-y-2 mb-4">
                      <span className="text-[10px] uppercase font-bold tracking-wider text-white/70 block">
                        How It Works For You
                      </span>
                      <p className="text-xs sm:text-sm text-white/90 leading-relaxed font-light">
                        {currentCard.howItHelps}
                      </p>
                    </div>

                    {/* Key Badges */}
                    <div className="flex flex-wrap gap-2 mb-4">
                      {currentCard.keyBadges.map((badge, idx) => (
                        <span
                          key={idx}
                          className="px-2.5 py-1 rounded-lg bg-white/15 border border-white/20 text-white text-[11px] font-semibold"
                        >
                          ✓ {badge}
                        </span>
                      ))}
                    </div>

                    {/* Pro Tip */}
                    <div className="bg-white/10 border border-white/20 p-3 rounded-2xl">
                      <p className="text-[11px] text-white/90 leading-relaxed">
                        💡 <strong className="text-white font-semibold">{audience === "customers" ? "Pro Shopper Tip:" : "Pro Retailer Tip:"}</strong> {currentCard.proTip}
                      </p>
                    </div>
                  </div>

                  {/* Card Back Footer */}
                  <div className="pt-4 border-t border-white/15 flex items-center justify-between gap-3 mt-4">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        handleFlip();
                      }}
                      className="text-xs font-semibold text-white/80 hover:text-white flex items-center gap-1 cursor-pointer"
                    >
                      <RotateCw className="w-3.5 h-3.5" /> Flip back to problem
                    </button>

                    <Link
                      href={currentCard.actionUrl}
                      onClick={(e) => e.stopPropagation()}
                      className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white hover:bg-white/90 text-forest font-bold text-xs shadow-md transition-all cursor-pointer"
                    >
                      <span>{currentCard.actionLabel}</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>

              </div>
            </div>

            {/* ── Deck Navigation Controls ───────────────── */}
            <div className="flex items-center justify-between gap-3 pt-2">
              <button
                onClick={handlePrev}
                className="flex-1 py-3 px-4 rounded-2xl bg-white hover:bg-white/80 border border-sand/40 text-[#111111] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                <ArrowLeft className="w-4 h-4 text-forest" /> Previous Card
              </button>

              <button
                onClick={handleFlip}
                className="flex-1 py-3 px-4 rounded-2xl bg-forest hover:bg-forest-dark text-white font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-md transition-all active:scale-98 cursor-pointer"
              >
                <RotateCw className="w-4 h-4 text-white" /> {isFlipped ? "Show Problem" : "Flip for Benefits"}
              </button>

              <button
                onClick={handleNext}
                className="flex-1 py-3 px-4 rounded-2xl bg-white hover:bg-white/80 border border-sand/40 text-[#111111] font-bold text-xs sm:text-sm flex items-center justify-center gap-2 shadow-sm transition-all active:scale-98 cursor-pointer"
              >
                Next Card <ArrowRight className="w-4 h-4 text-forest" />
              </button>
            </div>

            {/* Step Progress Dots */}
            <div className="flex items-center justify-center gap-1.5 pt-2 flex-wrap max-w-md mx-auto">
              {filteredCards.map((card, idx) => (
                <button
                  key={card.id}
                  onClick={() => {
                    setIsFlipped(false);
                    playSound("nav");
                    setCurrentIndex(idx);
                  }}
                  className={`h-2 rounded-full transition-all cursor-pointer ${
                    currentIndex === idx
                      ? "w-8 bg-forest"
                      : exploredIds.has(card.id)
                      ? "w-2 bg-blue-400"
                      : "w-2 bg-sand/50 hover:bg-sand"
                  }`}
                  title={`Go to Card ${idx + 1}: ${card.featureTitle}`}
                />
              ))}
            </div>

          </div>
        ) : (
          /* ── GRID MODE (Browse All Flashcards At Once) ── */
          <div className="space-y-6">
            <div className="flex items-center justify-between text-xs text-[#6E6E6E]">
              <p>
                Showing <strong>{filteredCards.length}</strong> {audience === "customers" ? "shopper superpower" : "retail superpower"} flashcards. Tap any card to flip.
              </p>
              <button
                onClick={() => setViewMode("deck")}
                className="text-forest font-bold hover:underline flex items-center gap-1 cursor-pointer"
              >
                <Layers className="w-3.5 h-3.5" /> Return to Deck View
              </button>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredCards.map((card, idx) => (
                <GridCardItem
                  key={card.id}
                  card={card}
                  index={idx}
                  formatImpact={formatImpact}
                  onExplore={() => setExploredIds((prev) => new Set([...prev, card.id]))}
                />
              ))}
            </div>
          </div>
        )}

        {/* ── Audience-Specific Bottom Call To Action ───────── */}
        <section className="mt-16 bg-white border border-sand/30 rounded-3xl p-8 sm:p-12 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 right-0 -mr-20 -mt-20 w-80 h-80 bg-forest/5 rounded-full filter blur-3xl pointer-events-none" />
          <div className="absolute bottom-0 left-0 -ml-20 -mb-20 w-80 h-80 bg-blue-100 rounded-full filter blur-3xl pointer-events-none" />

          <div className="max-w-4xl mx-auto grid grid-cols-1 lg:grid-cols-12 gap-8 items-center relative z-10">
            <div className="lg:col-span-8 space-y-3">
              <span className="text-[10px] uppercase font-bold tracking-widest text-forest bg-forest/10 px-3 py-1 rounded-full border border-forest/20 inline-block">
                {audience === "customers" ? "Ready for Fresh Groceries?" : "Ready to Keep 100% Retail Margin?"}
              </span>

              <h2 className="font-serif text-2xl sm:text-4xl font-bold text-[#111111] leading-snug">
                {audience === "customers"
                  ? "Stock Your Kitchen With Authentic Ingredients & Pantry Staples"
                  : "Stop Giving 20-30% of Your Grocery Revenue to Delivery Platforms"}
              </h2>

              <p className="text-xs sm:text-sm text-[#6E6E6E] leading-relaxed">
                {audience === "customers"
                  ? "Shop directly from verified local supermarkets, butcheries, and Afro-Caribbean cultural stores with same-day express delivery or convenient 30-minute Click & Collect."
                  : "Join hundreds of grocery marts and supermarkets launching direct online storefronts, barcode POS registers, and real-time inventory management."}
              </p>

              <div className="flex flex-wrap gap-4 pt-2">
                <Link href={audience === "customers" ? "/site" : "/page"}>
                  <Button variant="contained" size="md">
                    {audience === "customers" ? "Start Shopping Groceries" : "Request Retailer Demo"}
                  </Button>
                </Link>

                <Button
                  variant="outline"
                  size="md"
                  onClick={() => {
                    setAudience(audience === "customers" ? "merchants" : "customers");
                    setActiveCategory("all");
                    setCurrentIndex(0);
                  }}
                >
                  {audience === "customers" ? "Switch to Retailer & Supermarket View ➔" : "Switch to Shopper View ➔"}
                </Button>
              </div>
            </div>

            <div className="lg:col-span-4 bg-forest text-white p-6 rounded-2xl shadow-lg text-center space-y-3">
              <p className="text-[10px] uppercase font-bold tracking-widest text-white/80">
                {audience === "customers" ? "Customer Rating" : "Retained Annual Profit"}
              </p>
              <div className="font-serif text-4xl sm:text-5xl font-bold text-white">
                {audience === "customers" ? "4.9 ★" : formatImpact(24500, "")}
              </div>
              <p className="text-xs text-white/80 leading-relaxed font-light">
                {audience === "customers"
                  ? "Thousands of satisfied households stocking fresh pantry staples every week."
                  : "Average margin preserved by supermarkets using direct ordering on my247shop."}
              </p>
              <div className="h-px bg-white/15 my-2" />
              <p className="text-[11px] text-white/90 font-medium">
                {audience === "customers" ? "Freshness guaranteed. Direct shelf prices." : "One platform. Barcode POS. Total control."}
              </p>
            </div>
          </div>
        </section>

      </main>

      {/* ── Book a Demo / Question Modal ──────────────────── */}
      <Dialog
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Connect With Our Retail & Grocery Specialist"
      >
        <form onSubmit={handleDemoSubmit} className="space-y-4 pt-2">
          <p className="text-xs text-[#6E6E6E] leading-relaxed">
            Have a question about shopping or listing your grocery store / supermarket? Fill out your details below and we'll connect on WhatsApp right away.
          </p>

          <TextField
            label="Your Full Name"
            value={demoFullName}
            onChange={(e) => setDemoFullName(e.target.value)}
            required
            placeholder="e.g. Samuel Adeyemi"
          />

          <TextField
            label="Email Address"
            type="email"
            value={demoEmail}
            onChange={(e) => setDemoEmail(e.target.value)}
            required
            placeholder="e.g. samuel@grocerymart.com"
          />

          <TextField
            label="Phone Number (WhatsApp Preferred)"
            value={demoPhone}
            onChange={(e) => setDemoPhone(e.target.value)}
            required
            placeholder="e.g. +44 7462 778088 or +234 803 123 4567"
          />

          <TextField
            label="Store Name or Note"
            value={demoNotes}
            onChange={(e) => setDemoNotes(e.target.value)}
            placeholder="e.g. I run an Afro-Caribbean food mart in Peckham"
          />

          <div className="pt-2 flex justify-end gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setDemoOpen(false)}
            >
              Cancel
            </Button>
            <Button type="submit" variant="contained" size="sm" disabled={demoLoading}>
              {demoLoading ? "Connecting..." : "Connect on WhatsApp"}
            </Button>
          </div>
        </form>
      </Dialog>

      {/* Snackbar */}
      <Snackbar
        isOpen={toastOpen}
        message={toastMsg}
        onClose={() => setToastOpen(false)}
        autoHideDuration={4000}
      />
    </div>
  );
}

// ── Isolated Grid Card Component ──────────────────────────
function GridCardItem({
  card,
  index,
  formatImpact,
  onExplore,
}: {
  card: FlashcardData;
  index: number;
  formatImpact: (amount: number, suffix: string, prefix?: string) => string;
  onExplore: () => void;
}) {
  const [flipped, setFlipped] = useState(false);
  const Icon = card.icon;

  const toggle = () => {
    setFlipped(!flipped);
    onExplore();
  };

  return (
    <div
      onClick={toggle}
      className="perspective-1000 min-h-[380px] cursor-pointer group"
    >
      <div
        className={`relative w-full h-full min-h-[380px] transition-transform duration-500 transform-style-3d ${
          flipped ? "rotate-y-180" : ""
        }`}
      >
        {/* Front of Grid Card */}
        <div className="absolute inset-0 backface-hidden bg-white border border-sand/40 hover:border-forest/40 rounded-3xl p-6 shadow-sm hover:shadow-md transition-all flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <span className="text-[10px] font-bold uppercase tracking-wider text-forest bg-forest/10 px-2.5 py-0.5 rounded-full">
                {card.tag}
              </span>
              <div className="w-9 h-9 rounded-xl bg-forest/10 text-forest flex items-center justify-center">
                <Icon className="w-4.5 h-4.5" />
              </div>
            </div>

            <div className="bg-[#F2F4F7] border-l-2 border-forest p-2.5 rounded-r-lg">
              <span className="text-[9px] uppercase font-bold text-forest block">The Friction</span>
              <p className="text-xs text-[#111111] italic font-medium line-clamp-2">
                "{card.problem}"
              </p>
            </div>

            <h3 className="font-serif text-lg font-bold text-[#111111] leading-snug">
              {card.featureTitle}
            </h3>

            <p className="text-xs text-forest font-semibold leading-relaxed">
              {card.benefitHeadline}
            </p>

            <ul className="space-y-1 pt-1 text-[11px] text-[#6E6E6E]">
              {card.quickPoints.slice(0, 2).map((p, i) => (
                <li key={i} className="flex items-start gap-1.5">
                  <CheckCircle className="w-3.5 h-3.5 text-forest shrink-0 mt-0.5" />
                  <span className="line-clamp-1">{p}</span>
                </li>
              ))}
            </ul>
          </div>

          <div className="pt-3 border-t border-sand/30 flex items-center justify-between text-[11px] font-bold text-forest">
            <span>Card #{index + 1}</span>
            <span className="flex items-center gap-1 group-hover:translate-x-1 transition-transform">
              <span>Flip for benefits</span>
              <RotateCw className="w-3 h-3" />
            </span>
          </div>
        </div>

        {/* Back of Grid Card */}
        <div className="absolute inset-0 backface-hidden rotate-y-180 bg-forest text-white border border-forest-dark rounded-3xl p-6 shadow-xl flex flex-col justify-between">
          <div className="space-y-3">
            <div className="border-b border-white/15 pb-3">
              <span className="text-[9px] uppercase font-bold tracking-widest text-white/70 block">
                {card.audience === "customers" ? "Your Real Benefit" : "Estimated Retail ROI"}
              </span>
              <div className="font-serif text-2xl font-bold text-white">
                {formatImpact(
                  card.financialImpactRaw.usd,
                  card.financialImpactRaw.suffix,
                  card.financialImpactRaw.prefix
                )}
              </div>
              <p className="text-[10px] text-white/80 line-clamp-1">
                {card.financialImpactRaw.label}
              </p>
            </div>

            <div className="space-y-1">
              <span className="text-[9px] uppercase font-bold tracking-wider text-white/70 block">
                How It Works
              </span>
              <p className="text-xs text-white/90 leading-relaxed font-light line-clamp-3">
                {card.howItHelps}
              </p>
            </div>

            <div className="bg-white/10 p-2.5 rounded-xl border border-white/20 text-[10px] text-white/90 leading-relaxed">
              💡 {card.proTip}
            </div>
          </div>

          <div className="pt-3 border-t border-white/15 flex items-center justify-between">
            <button
              onClick={(e) => {
                e.stopPropagation();
                toggle();
              }}
              className="text-[11px] text-white/80 hover:text-white flex items-center gap-1 cursor-pointer"
            >
              <RotateCw className="w-3 h-3" /> Flip back
            </button>

            <Link
              href={card.actionUrl}
              onClick={(e) => e.stopPropagation()}
              className="text-[11px] bg-white text-forest font-bold px-3 py-1.5 rounded-lg hover:bg-white/90 transition-colors"
            >
              Try It →
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}

