"use client";

import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  XCircle,
  CheckCircle,
  Receipt,
  CreditCard,
  Package,
  Users,
  BarChart3,
  Smile,
  ShieldCheck,
  TrendingDown,
  Zap,
  Rocket,
  Monitor,
  Boxes,
  PieChart,
  LayoutDashboard,
  Check,
  AlertTriangle,
  Menu,
  X,
  Globe,
  Truck,
  Store,
  Layers,
  Sparkles,
  Smartphone,
  ChevronDown
} from "lucide-react";

import { Dialog } from "@/components/ui/Dialog";
import { Snackbar } from "@/components/ui/Snackbar";
import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";

const countries = [
  { code: "global", label: "Global", flagType: "icon" },
  { code: "uk", label: "UK", flagType: "flag", flagCode: "gb" },
  { code: "nigeria", label: "Nigeria", flagType: "flag", flagCode: "ng" },
] as const;

const countryData = {
  global: {
    regionName: "Global",
    currency: "$",
    profitMargin: "10%",
    cogsCost: "45%",
    marketingCost: "25%",
    abandonmentRate: "70%",
    cogsSubhead: "45% of total revenue",
    marketingSubhead: "25% of turnover",
    transactionFee: "2% + $0.30",
    orderIncrease: "$3.50",
    compoundText: "thousands of dollars",
    competitorCount: "2,500,000+",
    regionScope: "world",
    mobileShare: "73%",
    protectText: "Protect Every Dollar",
    protectTitle: "The E-commerce Operating System That Protects Every Dollar.",
    heroSubtitle: "E-commerce stores operate on an average net profit margin of just 10%.",
    totalSpentText: "nearly 70% of every $1 earned",
    primeCost: "70%",
    impactNumber: "+$24,500",
  },
  nigeria: {
    regionName: "Nigeria",
    currency: "₦",
    profitMargin: "15%",
    cogsCost: "50%",
    marketingCost: "20%",
    abandonmentRate: "78%",
    cogsSubhead: "50% of total revenue",
    marketingSubhead: "20% of turnover",
    transactionFee: "1.5% + ₦100",
    orderIncrease: "₦3,000",
    compoundText: "millions of Naira",
    competitorCount: "150,000+",
    regionScope: "Nigeria",
    mobileShare: "85%",
    protectText: "Protect Every Naira",
    protectTitle: "The E-commerce Operating System That Protects Every Naira.",
    heroSubtitle: "Nigerian e-commerce stores operate on an average net profit margin of just 15%.",
    totalSpentText: "nearly 70% of every ₦1 earned",
    primeCost: "70%",
    impactNumber: "+₦6,200,000",
  },
  uk: {
    regionName: "UK",
    currency: "£",
    profitMargin: "8.5%",
    cogsCost: "42%",
    marketingCost: "28%",
    abandonmentRate: "71.5%",
    cogsSubhead: "42% of total revenue",
    marketingSubhead: "28% of turnover",
    transactionFee: "2% + £0.20",
    orderIncrease: "£3",
    compoundText: "thousands of pounds",
    competitorCount: "115,000+",
    regionScope: "UK",
    mobileShare: "71%",
    protectText: "Protect Every Pound",
    protectTitle: "The E-commerce Operating System That Protects Every Pound.",
    heroSubtitle: "UK e-commerce stores operate on an average net profit margin of just 8.5%.",
    totalSpentText: "nearly 70% of every £1 earned",
    primeCost: "70%",
    impactNumber: "+£21,000",
  },
} as const;

const calculatorConfig = {
  global: {
    currency: "$",
    aovMin: 10,
    aovMax: 200,
    aovStep: 1,
    creditPrice: 0.20,
    baseFee: 50,
    shopifyBase: 150,
    shopifyRate: 0.029,
    shopifyFixed: 0.30,
    customBase: 500,
    customRate: 0.015,
  },
  uk: {
    currency: "£",
    aovMin: 10,
    aovMax: 200,
    aovStep: 1,
    creditPrice: 0.20,
    baseFee: 50,
    shopifyBase: 150,
    shopifyRate: 0.029,
    shopifyFixed: 0.20,
    customBase: 500,
    customRate: 0.015,
  },
  nigeria: {
    currency: "₦",
    aovMin: 5000,
    aovMax: 100000,
    aovStep: 1000,
    creditPrice: 150,
    baseFee: 30000,
    shopifyBase: 100000,
    shopifyRate: 0.015,
    shopifyFixed: 100,
    customBase: 300000,
    customRate: 0.01,
  }
} as const;

function AnimatedNumber({ value }: { value: string | number }) {
  const [displayValue, setDisplayValue] = useState("");

  useEffect(() => {
    const valueStr = String(value);
    const match = valueStr.match(/^([^\d\.]*)([\d\.,]+)([^\d\.]*)$/);
    if (!match) {
      setDisplayValue(valueStr);
      return;
    }

    const prefix = match[1];
    const rawNumberStr = match[2];
    const suffix = match[3];

    const hasCommas = rawNumberStr.includes(",");
    const decimalPlaces = (rawNumberStr.split(".")[1] || "").length;
    const endValue = parseFloat(rawNumberStr.replace(/,/g, ""));

    if (isNaN(endValue)) {
      setDisplayValue(valueStr);
      return;
    }

    const duration = 1000;
    const startTime = performance.now();
    let animationFrameId: number;

    const updateNumber = (now: number) => {
      const elapsed = now - startTime;
      const progress = Math.min(elapsed / duration, 1);
      const easeProgress = 1 - Math.pow(1 - progress, 4);
      const currentValue = easeProgress * endValue;
      
      let formattedNum = currentValue.toFixed(decimalPlaces);
      if (hasCommas) {
        const parts = formattedNum.split(".");
        parts[0] = parts[0].replace(/\B(?=(\d{3})+(?!\d))/g, ",");
        formattedNum = parts.join(".");
      }

      setDisplayValue(`${prefix}${formattedNum}${suffix}`);

      if (progress < 1) {
        animationFrameId = requestAnimationFrame(updateNumber);
      } else {
        setDisplayValue(valueStr);
      }
    };

    animationFrameId = requestAnimationFrame(updateNumber);

    return () => {
      cancelAnimationFrame(animationFrameId);
    };
  }, [value]);

  return <span>{displayValue}</span>;
}

export default function LandingPage() {
  const [selectedCountry, setSelectedCountry] = useState<"global" | "uk" | "nigeria">("global");
  const [countryDropdownOpen, setCountryDropdownOpen] = useState(false);
  const [isScrolled, setIsScrolled] = useState(false);

  // ROI Calculator state
  const [monthlyOrders, setMonthlyOrders] = useState(1000);
  const [aov, setAov] = useState(50);
  const [compareOption, setCompareOption] = useState<"shopify" | "custom">("shopify");

  // Adjust default AOV on country switch
  useEffect(() => {
    if (selectedCountry === "nigeria") {
      setAov(25000);
    } else {
      setAov(50);
    }
  }, [selectedCountry]);
  const [demoOpen, setDemoOpen] = useState(false);
  const [successToast, setSuccessToast] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  // Form Fields
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [businessName, setBusinessName] = useState("");

  // Handle header blur/shadow on scroll
  useEffect(() => {
    const handleScroll = () => {
      if (window.scrollY > 20) {
        setIsScrolled(true);
      } else {
        setIsScrolled(false);
      }
    };
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Intersection Observer for fade-up animations
  useEffect(() => {
    const observerOptions = {
      root: null,
      rootMargin: "0px",
      threshold: 0.1,
    };

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          entry.target.classList.add("visible");
        }
      });
    }, observerOptions);

    const elements = document.querySelectorAll(".fade-up");
    elements.forEach((el) => observer.observe(el));

    return () => {
      elements.forEach((el) => observer.unobserve(el));
    };
  }, []);

  function renderFlag(c: typeof countries[number]) {
    if (c.flagType === "icon") {
      return <Globe className="w-4 h-4 text-forest/70" />;
    }
    return (
      <img
        src={`https://flagcdn.com/w20/${c.flagCode}.png`}
        srcSet={`https://flagcdn.com/w40/${c.flagCode}.png 2x`}
        width="20"
        height="14"
        alt={c.label}
        className="object-contain"
      />
    );
  }

  const handleDemoSubmit = (e: React.FormEvent) => {
    e.preventDefault();

    const whatsappMessage = `Hi! I would like to request a demo for my247shop.\n\nName: ${fullName}\nEmail: ${email}\nStore Name: ${businessName}`;
    const whatsappUrl = `https://api.whatsapp.com/send?phone=447462778088&text=${encodeURIComponent(whatsappMessage)}`;

    setDemoOpen(false);
    setFullName("");
    setEmail("");
    setBusinessName("");

    window.open(whatsappUrl, "_blank");
  };

  return (
    <div className="bg-ivory text-forest font-sans overflow-x-hidden min-h-screen">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-6 md:px-12 transition-all duration-300 ${isScrolled
          ? "bg-cream/95 shadow-md backdrop-blur-md border-b border-sand/10"
          : "bg-cream/80 backdrop-blur-sm border-b border-transparent"
          }`}
      >
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <span className="font-serif text-2xl font-semibold text-forest tracking-wide">247Shop</span>
        </div>

        {/* Desktop Nav */}
        <nav className="hidden md:flex items-center gap-8">
          <Link href="/features" className="text-sm font-medium text-forest hover:text-forest-dark transition-colors font-semibold flex items-center gap-1">
            Features & Benefits ⚡
          </Link>
          <a href="#use-cases" className="text-sm font-medium text-bark/70 hover:text-forest transition-colors">
            Use Cases
          </a>
          <Link href="/design-system" className="text-sm font-medium text-olive hover:text-forest transition-colors bg-olive/5 px-3 py-1 rounded-md">
            Design Catalog 🧪
          </Link>

          {/* Region Dropdown */}
          <div className="relative">
            <button
              onClick={() => setCountryDropdownOpen(!countryDropdownOpen)}
              className="flex items-center gap-2 bg-cream/40 border border-sand/20 hover:border-olive/30 px-3.5 py-2 rounded-xl text-xs font-semibold uppercase tracking-[.05em] transition-all duration-200 active:scale-95 cursor-pointer text-forest"
            >
              <span className="flex items-center justify-center shrink-0 w-5 h-4">
                {renderFlag(countries.find((c) => c.code === selectedCountry) || countries[0])}
              </span>
              <span className="uppercase">{selectedCountry}</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-300 ${countryDropdownOpen ? "rotate-180" : ""}`} />
            </button>

            {countryDropdownOpen && (
              <div className="absolute right-0 mt-2 w-48 bg-white border border-sand/15 rounded-2xl shadow-xl py-2 z-50 animate-fade-in">
                {countries.map((c) => (
                  <button
                    key={c.code}
                    onClick={() => {
                      setSelectedCountry(c.code);
                      setCountryDropdownOpen(false);
                      triggerToast(`Switched region to ${c.label}`);
                    }}
                    className={`w-full flex items-center gap-3 px-4 py-3 text-left text-xs font-semibold uppercase tracking-[.05em] hover:bg-cream/40 transition-colors cursor-pointer ${
                      selectedCountry === c.code ? "text-olive bg-olive/5" : "text-forest"
                    }`}
                  >
                    <span className="flex items-center justify-center shrink-0 w-5 h-4">{renderFlag(c)}</span>
                    <span>{c.label}</span>
                  </button>
                ))}
              </div>
            )}
          </div>

          <div className="flex items-center gap-3">
            <Link href="/login" className="text-forest text-xs uppercase tracking-[.12em] font-medium px-5 py-2.5 rounded-full hover:bg-forest/5 transition-colors">
              Log In
            </Link>
            <Button variant="contained" size="sm" onClick={() => setDemoOpen(true)}>
              Book a Demo
            </Button>
          </div>
        </nav>

        {/* Mobile Menu Icon */}
        <div className="md:hidden flex items-center gap-3">
          <Link href="/design-system" className="text-xs font-medium text-olive bg-olive/5 px-2.5 py-1 rounded-md">
            Catalog
          </Link>
          <button
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
            className="w-9 h-9 rounded-lg flex items-center justify-center hover:bg-forest/5 transition-colors"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </header>

      {/* Mobile Drawer Navigation */}
      {mobileMenuOpen && (
        <div className="fixed inset-0 top-20 z-40 bg-cream/95 flex flex-col p-6 space-y-4 border-t border-sand/10 animate-fade-in md:hidden overflow-y-auto">
          {/* Mobile Region Selector */}
          <div className="flex flex-col gap-1 px-2 mb-6">
            <span className="text-[10px] uppercase tracking-[.15em] font-bold text-olive/80 mb-2 px-1">Select Region</span>
            <div className="grid grid-cols-3 gap-2">
              {countries.map((c) => (
                <button
                  key={c.code}
                  onClick={() => {
                    setSelectedCountry(c.code);
                    triggerToast(`Switched region to ${c.label}`);
                  }}
                  className={`flex items-center justify-center gap-2 py-2.5 px-2 rounded-xl border text-xs font-semibold uppercase tracking-[.05em] transition-all duration-200 active:scale-95 cursor-pointer ${
                    selectedCountry === c.code
                      ? "bg-olive text-cream border-olive shadow-sm"
                      : "bg-cream/40 text-forest border-sand/25 hover:border-olive/30"
                  }`}
                >
                  <span className="flex items-center justify-center shrink-0 w-5 h-4">{renderFlag(c)}</span>
                  <span>{c.label}</span>
                </button>
              ))}
            </div>
          </div>

          <Link
            href="/features"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-forest py-2 border-b border-sand/5 flex items-center justify-between"
          >
            <span>Features & Benefits Flashcards</span>
            <span className="text-xs bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Interactive</span>
          </Link>
          <a
            href="#use-cases"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-forest py-2 border-b border-sand/5"
          >
            Use Cases
          </a>
          <Link
            href="/design-system"
            onClick={() => setMobileMenuOpen(false)}
            className="text-lg font-medium text-olive py-2 border-b border-sand/5"
          >
            Design System Catalog 🧪
          </Link>
          <div className="pt-4 flex flex-col gap-3">
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="w-full text-center text-forest text-xs uppercase tracking-[.12em] font-medium py-3 rounded-xl border border-sand/15"
            >
              Log In
            </Link>
            <Button variant="contained" className="w-full" size="sm" onClick={() => { setMobileMenuOpen(false); setDemoOpen(true); }}>
              Book a Demo
            </Button>
          </div>
        </div>
      )}

      {/* Hero Section */}
      <section className="relative pt-32 pb-20 md:pt-40 md:pb-32 px-6 md:px-12 min-h-[90vh] flex items-center">
        {/* Background image overlay */}
        <div className="absolute inset-0 z-0 overflow-hidden">
          <div className="absolute top-0 right-0 w-full md:w-2/3 h-full">
            <img
              src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2070"
              className="w-full h-full object-cover object-center opacity-20 md:opacity-40 animate-fade-in"
              alt="Boutique Shop"
            />
            <div className="absolute inset-0 bg-gradient-to-r from-ivory via-ivory/95 md:via-ivory/90 to-transparent" />
          </div>
        </div>

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-12 lg:gap-16 items-center">
            {/* Left Column: Headline and actions */}
            <div className="lg:col-span-7 fade-up">
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.2em] font-medium bg-olive/10 text-olive px-3 py-1.5 rounded-full mb-6">
                <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                E-commerce Store Operating System
              </span>

              <h1 className="font-serif text-5xl md:text-[4.5rem] lg:text-[5.5rem] font-medium text-forest leading-[1.05] tracking-tight mb-6">
                {countryData[selectedCountry].protectTitle}
              </h1>

              <p className="text-lg md:text-xl text-bark/70 leading-relaxed mb-10 max-w-xl">
                {countryData[selectedCountry].heroSubtitle} my247.shop gives you complete operational control to increase conversion, reduce fees, and protect your profit.
              </p>

              <div className="flex flex-wrap items-center gap-4">
                <button
                  onClick={() => setDemoOpen(true)}
                  className="bg-forest text-cream text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark transition-all shadow-lg hover:shadow-xl active:scale-[.97] flex items-center gap-2 cursor-pointer"
                >
                  Book a Demo <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            </div>

            {/* Right Column: Premium margin spotlight panel */}
            <div className="lg:col-span-5 fade-up delay-200">
              <div className="bg-white/90 border border-sand/20 rounded-3xl p-6 md:p-8 shadow-xl relative overflow-hidden backdrop-blur-md">
                <div className="absolute top-0 right-0 -mr-16 -mt-16 w-36 h-36 bg-olive rounded-full mix-blend-multiply filter blur-2xl opacity-10" />
                <div className="absolute bottom-0 left-0 -ml-16 -mb-16 w-36 h-36 bg-terracotta rounded-full mix-blend-multiply filter blur-2xl opacity-10" />

                <span className="text-[10px] uppercase tracking-wider text-bark/60 font-bold block mb-1">
                  Average Net Profit Margin
                </span>
                <div className="text-6xl font-serif text-terracotta font-bold tracking-tight mb-4 flex items-baseline">
                  <AnimatedNumber value={countryData[selectedCountry].profitMargin} />
                  <span className="text-xs text-bark/50 font-sans tracking-normal font-normal ml-2">({countryData[selectedCountry].regionName})</span>
                </div>

                <div className="space-y-4 my-6">
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-sm font-medium text-forest">Cost of Goods Sold (COGS)</span>
                    <span className="text-sm font-semibold text-bark"><AnimatedNumber value={countryData[selectedCountry].cogsCost} /></span>
                  </div>
                  <div className="flex items-center justify-between border-b border-sand/10 pb-3">
                    <span className="text-sm font-medium text-forest">Customer Acquisition Cost (CAC)</span>
                    <span className="text-sm font-semibold text-bark"><AnimatedNumber value={countryData[selectedCountry].marketingCost} /></span>
                  </div>
                  <div className="flex items-center justify-between pb-1">
                    <span className="text-sm font-medium text-forest">Standard Platform Fees</span>
                    <span className="text-sm font-semibold text-terracotta">{countryData[selectedCountry].transactionFee}</span>
                  </div>
                </div>

                <div className="mt-6 pt-6 border-t border-sand/15 bg-cream/30 -mx-6 -mb-6 p-6 rounded-b-3xl">
                  <p className="text-[10px] text-bark/60 font-semibold uppercase tracking-wider mb-2">The Reality</p>
                  <p className="text-xs text-forest/90 leading-relaxed">
                    That's <strong className="text-forest font-bold">{countryData[selectedCountry].totalSpentText}</strong> spent on product sourcing, acquisition fees, and platform commissions before shipping, storage, staff, packaging, or taxes.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Problem Section */}
      <section className="py-24 bg-forest text-cream relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-20" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-20" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-16 items-center">
            <div className="fade-up">
              <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6 leading-tight">
                Building an online store <br /><em className="text-terracotta italic">shouldn’t feel this hard.</em>
              </h2>
              <p className="text-cream/70 text-lg mb-8">Every day, e-commerce brand owners are juggling:</p>

              <ul className="space-y-4 mb-10">
                <li className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/90 text-lg">Setting up a storefront that actually converts</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/90 text-lg">Syncing stock levels across multiple sales channels</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/90 text-lg">Sky-high platform fees eating into profit margins</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/90 text-lg">Disconnected tools for email, shipping, and SEO</span>
                </li>
                <li className="flex items-start gap-3">
                  <XCircle className="w-6 h-6 text-terracotta shrink-0 mt-0.5" />
                  <span className="text-cream/90 text-lg">Piecing together reports that don't tell the real story</span>
                </li>
              </ul>

              <div className="bg-forest-dark p-6 rounded-2xl border border-white/5">
                <p className="text-cream text-lg font-medium">And everything is disconnected.</p>
                <p className="text-cream/60 mt-2">
                  Different plugins. Different subscriptions. No single place to see what’s really happening.
                </p>
              </div>
            </div>

            <div className="relative fade-up delay-200">
              <div className="aspect-[4/5] rounded-3xl overflow-hidden shadow-2xl relative">
                <img
                  src="https://images.unsplash.com/photo-1586528116311-ad8dd3c8310d?auto=format&fit=crop&q=80&w=2070"
                  className="w-full h-full object-cover grayscale"
                  alt="Cluttered Logistics & Inventory"
                />
                <div className="absolute inset-0 bg-forest/40 mix-blend-multiply" />
              </div>

              {/* Floating abstract UI elements */}
              <div className="absolute top-10 -left-5 md:-left-10 bg-white text-forest p-4 rounded-xl shadow-xl transform -rotate-6 animate-pulse">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-terracotta" />
                  <span className="text-xs font-bold">New Store Order</span>
                </div>
                <p className="text-sm font-medium">Cart value $189.50 • Paid</p>
              </div>

              <div className="absolute bottom-20 -right-5 md:-right-10 bg-white text-forest p-4 rounded-xl shadow-xl transform rotate-3">
                <div className="flex items-center gap-2 mb-2">
                  <div className="w-2 h-2 rounded-full bg-terracotta" />
                  <span className="text-xs font-bold">Inventory Alert</span>
                </div>
                <p className="text-sm font-medium">Organic Cotton Tee running low</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Every 1% Matters Section */}
      <section className="py-24 bg-ivory border-t border-sand/15 relative overflow-hidden">
        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16">
            <span className="text-[10px] uppercase tracking-[.3em] text-olive font-bold mb-4 block animate-pulse">
              The Power of Small Improvements
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">
              Every 1% Boosts Your Bottom Line.
            </h2>
            <p className="text-lg text-bark/70 leading-relaxed">
              When margins are tight, minor optimizations compound. See what a 1% shift does for your store.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
            {/* Levers List */}
            <div className="lg:col-span-7 space-y-4 flex flex-col justify-center">
              <div className="bg-white border border-sand/12 p-6 rounded-2xl flex items-start gap-4 hover:border-olive/30 hover:shadow-md transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-olive/10 flex items-center justify-center shrink-0 text-olive">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-medium text-forest">Reducing Cart Abandonment by just 1%</h4>
                  <p className="text-sm text-bark/60 mt-1">Recover lost buyers automatically with multi-stage abandon checkouts.</p>
                </div>
              </div>

              <div className="bg-white border border-sand/12 p-6 rounded-2xl flex items-start gap-4 hover:border-olive/30 hover:shadow-md transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-olive/10 flex items-center justify-center shrink-0 text-olive">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-medium text-forest">Reducing COGS / Sourcing Cost by just 1%</h4>
                  <p className="text-sm text-bark/60 mt-1">Unlock supply chain efficiency and track bulk supplier variances.</p>
                </div>
              </div>

              <div className="bg-white border border-sand/12 p-6 rounded-2xl flex items-start gap-4 hover:border-olive/30 hover:shadow-md transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-olive/10 flex items-center justify-center shrink-0 text-olive">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-medium text-forest">Increasing average order value by just <AnimatedNumber value={countryData[selectedCountry].orderIncrease} /></h4>
                  <p className="text-sm text-bark/60 mt-1">Use native cross-sells, product bundles, and smart checkout prompts.</p>
                </div>
              </div>

              <div className="bg-white border border-sand/12 p-6 rounded-2xl flex items-start gap-4 hover:border-olive/30 hover:shadow-md transition-all duration-300">
                <div className="w-10 h-10 rounded-full bg-olive/10 flex items-center justify-center shrink-0 text-olive">
                  <Check className="w-5 h-5" />
                </div>
                <div>
                  <h4 className="font-serif text-lg font-medium text-forest">Eliminating 3rd-party plugin subscription bloat</h4>
                  <p className="text-sm text-bark/60 mt-1">Consolidate email marketing, loyalty programs, and shipping tools.</p>
                </div>
              </div>
            </div>

            {/* Compound Card */}
            <div className="lg:col-span-5 bg-forest text-cream rounded-3xl p-8 md:p-10 flex flex-col justify-between border border-white/5 relative overflow-hidden shadow-xl">
              <div className="absolute top-0 right-0 w-64 h-64 bg-olive rounded-full mix-blend-screen filter blur-3xl opacity-10 -mr-20 -mt-20" />
              
              <div className="relative z-10">
                <span className="text-[10px] uppercase tracking-widest text-sand font-bold block mb-6">Compounded Annual Boost</span>
                <p className="text-sm text-cream/70 leading-relaxed mb-6">
                  Making these marginal 1% changes across your storefront operations yields a significant increase in net profits:
                </p>
                <div className="text-6xl md:text-7xl font-serif font-bold text-sand tracking-tight mb-2">
                  <AnimatedNumber value={countryData[selectedCountry].impactNumber} />
                </div>
                <p className="text-xs text-cream/60 uppercase tracking-widest font-semibold">
                  Estimated annual profit recovery
                </p>
              </div>

              <div className="mt-12 pt-6 border-t border-white/10 relative z-10">
                <p className="text-sm italic text-sand/95">
                  "Small shifts in e-commerce metrics add up to {countryData[selectedCountry].compoundText} in recovered profit margin."
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Solution Section */}
      <section className="py-24 bg-cream relative">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center fade-up">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">The Solution</span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">One dashboard. Total control.</h2>
          <p className="text-lg text-bark/70 max-w-2xl mx-auto mb-16">
            We bring everything together so you can run your online business with absolute clarity.
          </p>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-4">
            <button
              onClick={() => triggerToast("Exploring Custom Storefronts")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-olive transition-colors">
                <Store className="w-5 h-5 text-olive group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Storefronts</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Global Payments")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-terracotta/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-terracotta transition-colors">
                <CreditCard className="w-5 h-5 text-terracotta group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Payments</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Inventory Systems")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-forest transition-colors">
                <Package className="w-5 h-5 text-forest group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Inventory</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Shipping integrations")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-sand/20 flex items-center justify-center mx-auto mb-4 group-hover:bg-sand transition-colors">
                <Truck className="w-5 h-5 text-bark group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Shipping</p>
            </button>
            <button
              onClick={() => triggerToast("Exploring Growth & Marketing Analytics")}
              className="bg-white border border-sand/15 rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group col-span-2 md:col-span-1 text-center cursor-pointer"
            >
              <div className="w-12 h-12 rounded-full bg-olive/10 flex items-center justify-center mx-auto mb-4 group-hover:bg-olive transition-colors">
                <BarChart3 className="w-5 h-5 text-olive group-hover:text-white transition-colors" />
              </div>
              <p className="font-medium text-forest">Analytics</p>
            </button>
          </div>

          <div className="mt-8 flex items-center justify-center gap-4">
            <div className="h-px bg-sand/30 w-12" />
            <p className="font-serif text-xl italic text-olive">All in one place.</p>
            <div className="h-px bg-sand/30 w-12" />
          </div>
        </div>
      </section>

      {/* Value Proposition */}
      <section className="py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="bg-forest rounded-3xl p-10 md:p-16 relative overflow-hidden text-center fade-up">
            <div
              className="absolute inset-0 opacity-10"
              style={{
                backgroundImage:
                  'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")',
              }}
            />

            <h2 className="relative z-10 font-serif text-3xl md:text-5xl font-medium text-cream mb-12">
              See everything. Control everything. Scale everything.
            </h2>

            <div className="relative z-10 grid grid-cols-1 md:grid-cols-4 gap-8">
              <div>
                <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-cream font-serif text-xl">01</span>
                </div>
                <p className="text-cream/80 font-medium text-sm">Know exactly how your storefronts are converting</p>
              </div>
              <div>
                <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-cream font-serif text-xl">02</span>
                </div>
                <p className="text-cream/80 font-medium text-sm">Eliminate plugin bloat and transaction fees</p>
              </div>
              <div>
                <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-cream font-serif text-xl">03</span>
                </div>
                <p className="text-cream/80 font-medium text-sm">Automate order fulfillment and shipping</p>
              </div>
              <div>
                <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                  <span className="text-cream font-serif text-xl">04</span>
                </div>
                <p className="text-cream/80 font-medium text-sm">Build lifetime loyalty with integrated marketing</p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features */}
      <section id="features" className="py-24 bg-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="mb-16 md:text-center fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block">Features</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">Everything you need.</h2>
          </div>

          <div className="space-y-24">
            {/* Feature 1 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center fade-up">
              <div className="order-2 md:order-1 relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1507238691740-187a5b1d37b8?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover"
                    alt="Web design workspace"
                  />
                </div>
                {/* UI Overlay */}
                <div className="absolute bottom-8 right-8 bg-white p-5 rounded-2xl shadow-2xl flex items-center gap-4 border border-sand/10 hover:scale-105 transition-transform duration-300">
                  <div className="text-3xl md:text-4xl font-serif font-bold text-olive">
                    <AnimatedNumber value={countryData[selectedCountry].mobileShare} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest">Mobile Traffic</p>
                    <p className="text-[10px] text-bark/50 uppercase tracking-wider font-semibold">Active mobile storefronts</p>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2 md:pl-10">
                <div className="w-12 h-12 rounded-xl bg-olive/10 flex items-center justify-center mb-6">
                  <Monitor className="w-6 h-6 text-olive" />
                </div>
                <h3 className="font-serif text-3xl font-medium text-forest mb-4">No-Code Storefronts</h3>
                <p className="text-lg text-bark/70 mb-6 italic">Custom designs that load instantly.</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-olive" /> Visual style editor & pre-made themes
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-olive" /> High-speed checkouts optimized for mobile
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-olive" /> Free custom domains & SSL certificates
                  </li>
                </ul>
              </div>
            </div>

            {/* Feature 2 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center fade-up">
              <div className="md:pr-10">
                <div className="w-12 h-12 rounded-xl bg-terracotta/10 flex items-center justify-center mb-6">
                  <Boxes className="w-6 h-6 text-terracotta" />
                </div>
                <h3 className="font-serif text-3xl font-medium text-forest mb-4">Variants & Product Catalogs</h3>
                <p className="text-lg text-bark/70 mb-6 italic">Manage infinite products with ease.</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-terracotta" /> Sizes, colors, materials & custom attributes
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-terracotta" /> Multi-channel inventory synchronization
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-terracotta" /> Smart alerts when stock runs low
                  </li>
                </ul>
              </div>
              <div className="relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover"
                    alt="Curated garments on rack"
                  />
                </div>
                <div className="absolute top-8 left-8 bg-white p-4 rounded-xl shadow-xl border border-sand/10 w-48">
                  <div className="flex justify-between mb-2">
                    <span className="text-xs text-bark/60">Organic Tee</span>
                    <span className="text-xs font-medium text-terracotta">12%</span>
                  </div>
                  <div className="w-full bg-sand/10 rounded-full h-2 mb-2">
                    <div className="bg-terracotta rounded-full h-2" style={{ width: "12%" }} />
                  </div>
                  <p className="text-[10px] text-terracotta flex items-center gap-1">
                    <AlertTriangle className="w-3 h-3" /> Low Stock
                  </p>
                </div>
              </div>
            </div>

            {/* Feature 3 */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-center fade-up">
              <div className="order-2 md:order-1 relative">
                <div className="aspect-square md:aspect-[4/3] rounded-3xl overflow-hidden shadow-xl border border-sand/10">
                  <img
                    src="https://images.unsplash.com/photo-1513151233558-d860c5398176?auto=format&fit=crop&q=80&w=2070"
                    className="w-full h-full object-cover"
                    alt="Creative workspace"
                  />
                </div>
                {/* UI Overlay */}
                <div className="absolute bottom-8 right-8 bg-white p-5 rounded-2xl shadow-2xl flex items-center gap-4 border border-sand/10 hover:scale-105 transition-transform duration-300">
                  <div className="text-3xl md:text-4xl font-serif font-bold text-terracotta">
                    <AnimatedNumber value={countryData[selectedCountry].abandonmentRate} />
                  </div>
                  <div>
                    <p className="text-sm font-semibold text-forest">Abandoned Carts</p>
                    <p className="text-[10px] text-bark/50 uppercase tracking-wider font-semibold">Average industry baseline</p>
                  </div>
                </div>
              </div>
              <div className="order-1 md:order-2 md:pl-10">
                <div className="w-12 h-12 rounded-xl bg-sand/20 flex items-center justify-center mb-6">
                  <Users className="w-6 h-6 text-bark" />
                </div>
                <h3 className="font-serif text-3xl font-medium text-forest mb-4">Marketing & Customers</h3>
                <p className="text-lg text-bark/70 mb-6 italic">Grow your customer lifetime value.</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-sand" /> Built-in abandoned cart recovery emails
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-sand" /> Powerful discount codes & promotion rules
                  </li>
                  <li className="flex items-center gap-3 text-bark/80">
                    <Check className="w-4 h-4 text-sand" /> Deep buyer histories and segmentations
                  </li>
                </ul>
              </div>
            </div>

            {/* Feature 4 & 5 Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8 fade-up">
              <div className="bg-white border border-sand/12 rounded-3xl p-10 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-forest/10 flex items-center justify-center mb-6">
                  <PieChart className="w-6 h-6 text-forest" />
                </div>
                <h3 className="font-serif text-2xl font-medium text-forest mb-3">Analytics & Insights</h3>
                <p className="text-bark/60 italic mb-6">Know what’s working — and what’s not.</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-forest" /> Conversion funnel analysis
                  </li>
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-forest" /> LTV and customer acquisition costs
                  </li>
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-forest" /> Clear revenue and payout breakdowns
                  </li>
                </ul>
              </div>

              <div className="bg-white border border-sand/12 rounded-3xl p-10 hover:shadow-lg transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-olive/10 flex items-center justify-center mb-6">
                  <LayoutDashboard className="w-6 h-6 text-olive" />
                </div>
                <h3 className="font-serif text-2xl font-medium text-forest mb-3">All-in-One Admin Panel</h3>
                <p className="text-bark/60 italic mb-6">Everything you need, in one place.</p>
                <ul className="space-y-3">
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-olive" /> No switching between dozens of apps
                  </li>
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-olive" /> Zero complex coding required
                  </li>
                  <li className="flex items-center gap-3 text-bark/80 text-sm">
                    <Check className="w-4 h-4 text-olive" /> Clean and fast interface
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Benefits Section */}
      <section className="py-24 bg-forest text-cream">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-semibold mb-4 block opacity-80">
            Benefits
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-16">
            What this means for your brand
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-y-12 gap-x-6">
            <div className="fade-up">
              <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                <Smile className="w-5 h-5 text-sand" />
              </div>
              <p className="text-sm font-medium">Less stress running daily order logistics</p>
            </div>
            <div className="fade-up delay-100">
              <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                <ShieldCheck className="w-5 h-5 text-olive" />
              </div>
              <p className="text-sm font-medium">Fewer mistakes and oversells</p>
            </div>
            <div className="fade-up delay-200">
              <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                <TrendingDown className="w-5 h-5 text-terracotta" />
              </div>
              <p className="text-sm font-medium">No expensive app subscriptions</p>
            </div>
            <div className="fade-up delay-300">
              <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                <Zap className="w-5 h-5 text-sand" />
              </div>
              <p className="text-sm font-medium">Lightning-fast store loading speed</p>
            </div>
            <div className="fade-up delay-400 col-span-2 md:col-span-1">
              <div className="w-12 h-12 rounded-full border border-cream/20 flex items-center justify-center mx-auto mb-4">
                <Rocket className="w-5 h-5 text-olive" />
              </div>
              <p className="text-sm font-medium">More time to focus on marketing</p>
            </div>
          </div>
        </div>
      </section>

      {/* Benchmarking Section */}
      <section className="py-24 bg-forest text-cream border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 text-center">
          <span className="text-[10px] uppercase tracking-[.3em] text-sand font-bold mb-4 block opacity-80">
            Industry Benchmarks
          </span>
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-16">
            The Numbers Speak For Themselves.
          </h2>

          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 mb-16">
            <div className="fade-up bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry].abandonmentRate} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Average Cart Abandonment</p>
            </div>
            <div className="fade-up delay-100 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry].mobileShare} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">E-commerce Mobile Traffic</p>
            </div>
            <div className="fade-up delay-200 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-terracotta font-medium mb-3">
                {countryData[selectedCountry].transactionFee}
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Standard Payment Fees</p>
            </div>
            <div className="fade-up delay-300 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry].profitMargin} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Average Net Profit Margin</p>
            </div>
            <div className="fade-up delay-400 col-span-2 md:col-span-1 bg-white/5 border border-white/5 rounded-2xl p-6 backdrop-blur-sm hover:bg-white/[0.08] hover:-translate-y-1.5 hover:border-white/20 hover:shadow-lg transition-all duration-300">
              <p className="text-4xl md:text-5xl font-serif text-sand font-medium mb-3">
                <AnimatedNumber value={countryData[selectedCountry].competitorCount} />
              </p>
              <p className="text-xs text-cream/70 leading-relaxed">Active Brands In {countryData[selectedCountry].regionScope}</p>
            </div>
          </div>

          <p className="font-serif text-xl italic text-sand max-w-2xl mx-auto">
            "Brands that win are the ones that control their checkout and margins."
          </p>
        </div>
      </section>

      {/* Use Cases Section */}
      <section id="use-cases" className="py-24 bg-ivory">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-16 text-center">
            Built for every scale
          </h2>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {/* Single Location */}
            <div className="bg-white border border-sand/15 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 fade-up">
              <div className="h-48 overflow-hidden bg-sand/5">
                <img
                  src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=1974"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  alt="Aesthetic boutique shop"
                />
              </div>
              <div className="p-8">
                <span className="text-[10px] uppercase tracking-[.2em] font-medium bg-olive/10 text-olive px-3 py-1 rounded-full mb-4 inline-block">
                  Boutiques
                </span>
                <h3 className="font-serif text-2xl font-medium text-forest mb-3">For boutique brands</h3>
                <p className="text-bark/70 text-sm">
                  Get up and running in minutes. Beautifully showcase your products and accept payments out of the box.
                </p>
              </div>
            </div>

            {/* Growing Businesses */}
            <div className="bg-white border border-sand/15 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 fade-up delay-100">
              <div className="h-48 overflow-hidden bg-sand/5">
                <img
                  src="https://images.unsplash.com/photo-1556742044-3c52d6e88c62?auto=format&fit=crop&q=80&w=2070"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  alt="Modern online store"
                />
              </div>
              <div className="p-8">
                <span className="text-[10px] uppercase tracking-[.2em] font-medium bg-terracotta/10 text-terracotta px-3 py-1 rounded-full mb-4 inline-block">
                  Multi-Channel
                </span>
                <h3 className="font-serif text-2xl font-medium text-forest mb-3">For growing brands</h3>
                <p className="text-bark/70 text-sm">
                  Manage multiple storefronts or regional settings without losing visibility. Scale operations seamlessly.
                </p>
              </div>
            </div>

            {/* Delivery Focused */}
            <div className="bg-white border border-sand/15 rounded-3xl overflow-hidden hover:shadow-xl transition-all duration-300 fade-up delay-200">
              <div className="h-48 overflow-hidden bg-sand/5">
                <img
                  src="https://images.unsplash.com/photo-1484807352052-23338990c6c6?auto=format&fit=crop&q=80&w=2071"
                  className="w-full h-full object-cover hover:scale-105 transition-transform duration-700"
                  alt="Web design and digital planning"
                />
              </div>
              <div className="p-8">
                <span className="text-[10px] uppercase tracking-[.2em] font-medium bg-forest/10 text-forest px-3 py-1 rounded-full mb-4 inline-block">
                  Creators
                </span>
                <h3 className="font-serif text-2xl font-medium text-forest mb-3">For digital & creators</h3>
                <p className="text-bark/70 text-sm">
                  Sell ebooks, courses, downloads, or member subscriptions. Deliver digital assets automatically.
                </p>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ROI Calculator Section */}
      <section className="py-24 bg-cream border-t border-sand/15 relative overflow-hidden">
        {/* Background blobs */}
        <div className="absolute top-0 left-0 -ml-24 -mt-24 w-80 h-80 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-5" />
        <div className="absolute bottom-0 right-0 -mr-24 -mb-24 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-5" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-olive font-bold mb-4 block">
              ROI Calculator
            </span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-forest mb-6">
              Calculate Your Real Savings.
            </h2>
            <p className="text-lg text-bark/70 leading-relaxed">
              Compare your current e-commerce platform fees against our transparent, usage-based credit model. Pay only when you sell.
            </p>
          </div>

          {/* Interactive Calculator Box */}
          {(() => {
            const cfg = calculatorConfig[selectedCountry] || calculatorConfig.global;
            
            // Calculations
            const currentCost = compareOption === "shopify"
              ? cfg.shopifyBase + (monthlyOrders * aov * cfg.shopifyRate) + (monthlyOrders * cfg.shopifyFixed)
              : cfg.customBase + (monthlyOrders * aov * cfg.customRate);

            const my247Cost = cfg.baseFee + (monthlyOrders * cfg.creditPrice);
            const savings = Math.max(0, currentCost - my247Cost);
            const roi = my247Cost > 0 ? (savings / my247Cost) * 100 : 0;

            return (
              <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch fade-up">
                {/* Inputs Panel */}
                <div className="lg:col-span-7 bg-white/80 border border-sand/15 rounded-3xl p-8 md:p-10 shadow-lg backdrop-blur-sm flex flex-col justify-between">
                  <div>
                    <h3 className="font-serif text-2xl font-medium text-forest mb-6">Configure Your Volume</h3>
                    
                    {/* Compare option toggle selector */}
                    <div className="mb-8">
                      <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold block mb-3">
                        Compare Against
                      </label>
                      <div className="bg-cream p-1.5 rounded-xl border border-sand/15 grid grid-cols-2 gap-1.5">
                        <button
                          type="button"
                          onClick={() => setCompareOption("shopify")}
                          className={`py-3 rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                            compareOption === "shopify"
                              ? "bg-forest text-cream shadow-md"
                              : "text-forest/70 hover:text-forest"
                          }`}
                        >
                          Shopify + Apps ({cfg.currency}{cfg.shopifyBase}/mo + {Math.round(cfg.shopifyRate * 1000) / 10}%)
                        </button>
                        <button
                          type="button"
                          onClick={() => setCompareOption("custom")}
                          className={`py-3 rounded-lg text-xs uppercase tracking-wider font-semibold transition-all cursor-pointer ${
                            compareOption === "custom"
                              ? "bg-forest text-cream shadow-md"
                              : "text-forest/70 hover:text-forest"
                          }`}
                        >
                          Custom Solution
                        </button>
                      </div>
                    </div>

                    {/* Monthly Orders Slider */}
                    <div className="mb-8">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold">
                          Monthly Store Orders
                        </label>
                        <span className="text-sm font-semibold text-forest font-mono bg-cream px-3 py-1 rounded-md border border-sand/10">
                          {monthlyOrders.toLocaleString()} orders
                        </span>
                      </div>
                      <input
                        type="range"
                        min="50"
                        max="5000"
                        step="50"
                        value={monthlyOrders}
                        onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                        className="w-full h-1.5 bg-sand/20 rounded-lg appearance-none cursor-pointer accent-forest focus:outline-none"
                      />
                      <div className="flex justify-between text-[10px] text-bark/40 font-semibold mt-2">
                        <span>50</span>
                        <span>2,500</span>
                        <span>5,000</span>
                      </div>
                    </div>

                    {/* AOV Slider */}
                    <div className="mb-6">
                      <div className="flex items-center justify-between mb-3">
                        <label className="text-[10px] uppercase tracking-wider text-bark/60 font-bold">
                          Average Order Value (AOV)
                        </label>
                        <span className="text-sm font-semibold text-forest font-mono bg-cream px-3 py-1 rounded-md border border-sand/10">
                          {cfg.currency}{aov.toLocaleString()}
                        </span>
                      </div>
                      <input
                        type="range"
                        min={cfg.aovMin}
                        max={cfg.aovMax}
                        step={cfg.aovStep}
                        value={aov}
                        onChange={(e) => setAov(Number(e.target.value))}
                        className="w-full h-1.5 bg-sand/20 rounded-lg appearance-none cursor-pointer accent-forest focus:outline-none"
                      />
                      <div className="flex justify-between text-[10px] text-bark/40 font-semibold mt-2">
                        <span>{cfg.currency}{cfg.aovMin.toLocaleString()}</span>
                        <span>{cfg.currency}{Math.round((cfg.aovMin + cfg.aovMax) / 2).toLocaleString()}</span>
                        <span>{cfg.currency}{cfg.aovMax.toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-8 pt-6 border-t border-sand/15 flex items-center justify-between text-xs text-bark/50">
                    <div className="flex items-center gap-1.5">
                      <div className="w-1.5 h-1.5 rounded-full bg-forest animate-pulse" />
                      <span>Credit pricing: 1 Order = 1 Credit ({cfg.currency}{cfg.creditPrice} / credit)</span>
                    </div>
                    <span>No subscriptions. Zero contract lock-ins.</span>
                  </div>
                </div>

                {/* Savings Panel */}
                <div className="lg:col-span-5 bg-forest text-cream rounded-3xl p-8 md:p-10 flex flex-col justify-between border border-white/5 relative overflow-hidden shadow-2xl">
                  <div className="absolute top-0 right-0 w-72 h-72 bg-olive rounded-full mix-blend-screen filter blur-3xl opacity-10 -mr-24 -mt-24" />
                  <div className="absolute bottom-0 left-0 w-72 h-72 bg-terracotta rounded-full mix-blend-screen filter blur-3xl opacity-10 -ml-24 -mb-24" />

                  <div className="relative z-10">
                    <span className="text-[10px] uppercase tracking-widest text-sand font-bold block mb-8">
                      Estimated ROI & Savings
                    </span>
                    
                    <p className="text-xs text-cream/60 uppercase tracking-wider font-semibold mb-2">Monthly Savings</p>
                    <div className="text-5xl md:text-6xl font-serif font-bold text-sand tracking-tight mb-2">
                      <AnimatedNumber value={`${cfg.currency}${Math.round(savings).toLocaleString()}`} />
                    </div>
                    <p className="text-xs text-cream/50 mb-8">
                      Equivalent to <strong className="text-cream font-semibold font-mono">{cfg.currency}{Math.round(savings * 12).toLocaleString()}</strong> saved annually
                    </p>

                    <div className="space-y-4 pt-6 border-t border-white/10">
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-cream/70">Current Platform Cost:</span>
                        <span className="font-semibold text-cream/90">{cfg.currency}{Math.round(currentCost).toLocaleString()}</span>
                      </div>
                      <div className="flex justify-between items-center text-sm">
                        <span className="text-cream/70">my247.shop Cost ({monthlyOrders.toLocaleString()} Credits):</span>
                        <span className="font-semibold text-sand">{cfg.currency}{Math.round(my247Cost).toLocaleString()}</span>
                      </div>
                    </div>
                  </div>

                  <div className="mt-12 pt-6 border-t border-white/10 relative z-10 flex items-center justify-between">
                    <div>
                      <p className="text-[10px] text-cream/40 uppercase tracking-widest font-semibold mb-1">Calculated ROI</p>
                      <p className="text-3xl font-serif font-bold text-sand">
                        <AnimatedNumber value={`${Math.round(roi)}%`} />
                      </p>
                    </div>
                    <button
                      onClick={() => setDemoOpen(true)}
                      className="bg-sand text-forest text-xs uppercase tracking-wider font-bold px-6 py-3.5 rounded-full hover:bg-white hover:scale-105 active:scale-95 transition-all shadow-md cursor-pointer"
                    >
                      Lock in savings
                    </button>
                  </div>
                </div>
              </div>
            );
          })()}
        </div>
      </section>

      {/* Differentiation */}
      <section className="py-24 bg-cream border-t border-sand/15">
        <div className="max-w-4xl mx-auto px-6 md:px-12 text-center fade-up">
          <h2 className="font-serif text-4xl font-medium text-forest mb-4">Built for real commerce operations</h2>
          <p className="text-xl text-bark/60 italic mb-12">
            Most tools give you features. <span className="text-forest font-semibold not-italic">We give you control.</span>
          </p>

          <div className="flex flex-wrap justify-center gap-4">
            <span className="inline-flex items-center gap-2 bg-white border border-sand/20 text-forest px-5 py-3 rounded-full shadow-sm text-sm">
              <Check className="w-4 h-4 text-olive" /> Everything integrated
            </span>
            <span className="inline-flex items-center gap-2 bg-white border border-sand/20 text-forest px-5 py-3 rounded-full shadow-sm text-sm">
              <Check className="w-4 h-4 text-olive" /> Simple to use
            </span>
            <span className="inline-flex items-center gap-2 bg-white border border-sand/20 text-forest px-5 py-3 rounded-full shadow-sm text-sm">
              <Check className="w-4 h-4 text-olive" /> Built for speed
            </span>
            <span className="inline-flex items-center gap-2 bg-white border border-sand/20 text-forest px-5 py-3 rounded-full shadow-sm text-sm">
              <Check className="w-4 h-4 text-olive" /> Designed for daily use
            </span>
          </div>
        </div>
      </section>

      {/* Final CTA */}
      <section className="py-24 bg-ivory">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="bg-olive rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl fade-up">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 mix-blend-overlay">
              <img
                src="https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=2070"
                className="w-full h-full object-cover blur-sm"
                alt=""
              />
            </div>

            <div className="relative z-10">
              <h2 className="font-serif text-4xl md:text-5xl font-medium text-cream mb-6">
                Stop piecing together disconnected e-commerce tools
              </h2>
              <p className="text-xl text-cream/80 mb-10 max-w-2xl mx-auto">
                Get the clarity and control you need to run your online business better.
              </p>

              <div className="flex flex-wrap items-center justify-center gap-4">
                <button
                  onClick={() => setDemoOpen(true)}
                  className="bg-forest text-cream text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark transition-all shadow-lg hover:shadow-xl active:scale-[.97] cursor-pointer"
                >
                  Book a Demo
                </button>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-forest text-cream py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-cream/10 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-wide">247Shop</span>
          </div>

          <p className="text-xs text-cream/60 tracking-wider uppercase font-medium">
            Simple tools. Better decisions. Stronger business.
          </p>

          <div className="text-sm text-cream/40">
            &copy; 2026 247Shop. All rights reserved.
          </div>
        </div>
      </footer>

      {/* Book a Demo Dialog */}
      <Dialog
        isOpen={demoOpen}
        onClose={() => setDemoOpen(false)}
        title="Book a Demo"
        footer={
          <Button
            type="submit"
            form="demo-form"
            variant="contained"
            className="w-full"
            size="sm"
          >
            Request Demo
          </Button>
        }
      >
        <div className="space-y-4">
          <p className="text-bark/70 text-xs leading-relaxed">
            See how 247Shop can bring clarity and control to your e-commerce operations. Fill out the form and our team will be in touch.
          </p>
          <form id="demo-form" onSubmit={handleDemoSubmit} className="space-y-3">
            <TextField
              label="Full Name"
              placeholder="Jane Doe"
              value={fullName}
              onChange={(e) => setFullName(e.target.value)}
              required
            />
            <TextField
              label="Work Email"
              type="email"
              placeholder="jane@mybrand.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
            />
            <TextField
              label="Store Name"
              placeholder="The Custom Boutique"
              value={businessName}
              onChange={(e) => setBusinessName(e.target.value)}
              required
            />
          </form>
        </div>
      </Dialog>

      {/* Toast Notification */}
      <Snackbar
        isOpen={successToast}
        message={toastMsg}
        onClose={() => setSuccessToast(false)}
      />
    </div>
  );

  function triggerToast(msg: string) {
    setToastMsg(msg);
    setSuccessToast(true);
  }
}
