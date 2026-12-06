"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useRef } from "react";
import Link from "next/link";
import {
  ShoppingBag,
  ArrowRight,
  Check,
  Copy,
  CheckCircle,
  CreditCard,
  Package,
  Users,
  BarChart3,
  Globe,
  Monitor,
  MessageCircle,
  Zap,
  TrendingUp,
  Shield,
  DollarSign,
  Star,
  ArrowDown,
  Sparkles,
  HandCoins,
  Store,
  Truck,
  Layers,
  Boxes,
  Tag,
  Megaphone,
} from "lucide-react";

import { Button } from "@/components/ui/Button";
import { TextField } from "@/components/ui/TextField";
import { Select } from "@/components/ui/Select";
import { Snackbar } from "@/components/ui/Snackbar";

const WHATSAPP_NUMBER = "447462778088";
const WHATSAPP_URL = `https://wa.me/${WHATSAPP_NUMBER}`;

const countryOptions = [
  { value: "", label: "Select your country" },
  { value: "United Kingdom", label: "United Kingdom" },
  { value: "Nigeria", label: "Nigeria" },
  { value: "United States", label: "United States" },
  { value: "Canada", label: "Canada" },
  { value: "Ghana", label: "Ghana" },
  { value: "South Africa", label: "South Africa" },
  { value: "Kenya", label: "Kenya" },
  { value: "India", label: "India" },
  { value: "UAE", label: "United Arab Emirates" },
  { value: "Australia", label: "Australia" },
  { value: "Germany", label: "Germany" },
  { value: "France", label: "France" },
  { value: "Ireland", label: "Ireland" },
  { value: "Netherlands", label: "Netherlands" },
  { value: "Other", label: "Other" },
];

const productFeatures = [
  {
    icon: Store,
    title: "No-Code Storefronts",
    desc: "Beautiful, mobile-first storefronts with visual editors, pre-made themes, custom domains, and SSL — no coding needed.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: Boxes,
    title: "Product Catalogs",
    desc: "Manage unlimited products with sizes, colors, materials, custom attributes, and multi-channel inventory sync.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: CreditCard,
    title: "Payments",
    desc: "Integrated payment processing with Stripe, Paystack, and more. Real-time transaction tracking and reconciliation.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: Package,
    title: "Inventory & Stock",
    desc: "Real-time stock tracking, low-stock alerts, supplier management, and automatic inventory sync across channels.",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: Truck,
    title: "Shipping & Fulfillment",
    desc: "Integrated shipping rates, label generation, order tracking, and automated fulfillment workflows.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: Users,
    title: "Customer Database",
    desc: "Customer profiles, purchase history, segmentation, abandoned cart recovery, and lifetime value tracking.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: Megaphone,
    title: "Marketing & Promotions",
    desc: "Discount codes, flash sales, loyalty programs, email campaigns, and automated marketing flows.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: BarChart3,
    title: "Analytics & Reports",
    desc: "Conversion funnels, revenue breakdowns, LTV analysis, customer acquisition costs, and real-time dashboards.",
    color: "bg-warning/10 text-warning",
  },
  {
    icon: Layers,
    title: "Multi-Store Management",
    desc: "Run multiple storefronts from one dashboard. Compare performance, manage staff, and control inventory globally.",
    color: "bg-forest/10 text-forest",
  },
  {
    icon: Tag,
    title: "SEO & Discoverability",
    desc: "Built-in SEO tools, meta tags, sitemaps, and social sharing to help stores rank and get found organically.",
    color: "bg-terracotta/10 text-terracotta",
  },
  {
    icon: Sparkles,
    title: "AI Product Tools",
    desc: "AI-powered product descriptions, image enhancement, pricing suggestions, and smart category recommendations.",
    color: "bg-forest/10 text-forest",
  },
];

const sellingPoints = [
  {
    problem: "Paying for 6+ separate tools (storefront, inventory, shipping, email, analytics, etc.)",
    solution: "One unified platform — 1 login, 1 dashboard, 1 source of truth",
    impact: "Massive cost reduction and zero plugin bloat",
  },
  {
    problem: "Sky-high platform fees on Shopify, WooCommerce, Etsy eating into every sale",
    solution: "Credit-based pricing — only pay for orders you actually process",
    impact: "Keep more of every sale — no percentage-based transaction fees",
  },
  {
    problem: "Stock going out of sync across multiple channels and overselling products",
    solution: "Real-time inventory sync across all storefronts and sales channels",
    impact: "Zero oversells, fewer refunds, and happier customers",
  },
  {
    problem: "70%+ cart abandonment rate with no recovery mechanism in place",
    solution: "Built-in abandoned cart recovery emails and smart checkout optimization",
    impact: "Recover lost sales automatically — even while sleeping",
  },
  {
    problem: "Spending hours on shipping labels, tracking, and fulfillment manually",
    solution: "Automated shipping workflows with integrated label generation and tracking",
    impact: "Cut fulfillment time dramatically — ship orders faster",
  },
  {
    problem: "No real visibility into which products, channels, or campaigns are actually profitable",
    solution: "Real-time analytics with conversion funnels, LTV, CAC, and revenue dashboards",
    impact: "Make decisions based on data — not gut feeling",
  },
];

export default function ApplyPage() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [country, setCountry] = useState("");
  const [loading, setLoading] = useState(false);
  const [submitted, setSubmitted] = useState(false);
  const [workCode, setWorkCode] = useState("");
  const [copied, setCopied] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [isScrolled, setIsScrolled] = useState(false);

  const formRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleScroll = () => setIsScrolled(window.scrollY > 20);
    window.addEventListener("scroll", handleScroll);
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  useEffect(() => {
    const observer = new IntersectionObserver(
      (entries) => {
        entries.forEach((entry) => {
          if (entry.isIntersecting) entry.target.classList.add("visible");
        });
      },
      { threshold: 0.1 }
    );
    const elements = document.querySelectorAll(".fade-up");
    elements.forEach((el) => observer.observe(el));
    return () => elements.forEach((el) => observer.unobserve(el));
  }, []);

  const scrollToForm = () => {
    formRef.current?.scrollIntoView({ behavior: "smooth", block: "center" });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (loading) return;

    if (!fullName || !email || !phone || !country) {
      setToastMsg("Please fill in all fields.");
      setToastOpen(true);
      return;
    }

    setLoading(true);
    try {
      const res = await fetch(apiUrl("/affiliates"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ fullName, email, phone, country }),
      });

      const data = await res.json().catch(() => ({}));
      if (res.ok && data && data.workCode) {
        setWorkCode(data.workCode);
        setSubmitted(true);
      } else {
        const errorMsg = data.message || "Failed to submit application. Please check your connection and try again.";
        setToastMsg(Array.isArray(errorMsg) ? errorMsg.join(", ") : errorMsg);
        setToastOpen(true);
      }
    } catch (err: any) {
      console.error("Database submission error:", err);
      setToastMsg("Could not connect to database server. Please try again or contact WhatsApp support.");
      setToastOpen(true);
    } finally {
      setLoading(false);
    }
  };

  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(workCode);
      setCopied(true);
      setToastMsg("Work code copied to clipboard!");
      setToastOpen(true);
      setTimeout(() => setCopied(false), 3000);
    } catch {
      setToastMsg("Failed to copy. Please select and copy manually.");
      setToastOpen(true);
    }
  };

  return (
    <div className="bg-ivory text-bark font-sans overflow-x-hidden min-h-screen">
      {/* Header */}
      <header
        className={`fixed top-0 left-0 right-0 z-50 h-20 flex items-center justify-between px-6 md:px-12 transition-all duration-300 ${
          isScrolled
            ? "bg-white/95 shadow-md backdrop-blur-md border-b border-sand/30"
            : "bg-white/80 backdrop-blur-sm border-b border-transparent"
        }`}
      >
        <Link href="/" className="flex items-center gap-3 group">
          <div className="w-8 h-8 rounded-lg bg-forest text-white flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <span className="font-serif text-2xl font-semibold text-bark tracking-wide">247Shop</span>
        </Link>

        <div className="flex items-center gap-4">
          <a
            href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I have a question about the 247Shop partner program.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="hidden md:inline-flex items-center gap-2 text-xs font-medium text-text-secondary hover:text-bark transition-colors"
          >
            <MessageCircle className="w-4 h-4" />
            Support
          </a>
          <Link href="/" className="text-bark text-xs uppercase tracking-[.12em] font-medium px-5 py-2.5 rounded-full hover:bg-forest/5 transition-colors">
            Home
          </Link>
          <Button variant="contained" size="sm" onClick={scrollToForm}>
            Apply Now
          </Button>
        </div>
      </header>

      {/* ===================== SECTION 1: Hero ===================== */}
      <section className="relative pt-32 pb-20 md:pt-44 md:pb-28 px-6 md:px-12 min-h-[85vh] flex items-center bg-ivory overflow-hidden">
        <div className="absolute top-0 right-0 -mr-64 -mt-64 w-[600px] h-[600px] rounded-full bg-forest/5 filter blur-3xl" />
        <div className="absolute bottom-0 left-0 -ml-64 -mb-64 w-[600px] h-[600px] rounded-full bg-terracotta/5 filter blur-3xl" />

        <div className="max-w-7xl mx-auto w-full relative z-10">
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-16 items-center">
            <div className="lg:col-span-7 fade-up">
              <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.25em] font-bold bg-forest/10 text-forest px-3.5 py-2 rounded-full mb-6">
                <span className="w-2 h-2 rounded-full bg-forest animate-ping" />
                Partner Program
              </span>

              <h1 className="font-serif text-4xl md:text-5xl lg:text-6xl font-medium text-bark leading-[1.1] tracking-tight mb-6">
                Become a 247Shop
                <br />
                <span className="text-forest">Sales Partner.</span>
              </h1>

              <p className="text-xl font-medium text-forest mb-4">
                Help brands sell smarter online. Earn 20% on every deal you close.
              </p>

              <p className="text-base text-text-secondary leading-relaxed mb-8 max-w-xl">
                247Shop is a complete E-commerce Operating System that replaces 6+ tools online stores currently pay for. We need passionate sales partners across the globe to help us reach brands that need this.
              </p>

              <div className="flex flex-wrap items-center gap-4 mb-8">
                <button
                  onClick={scrollToForm}
                  className="bg-forest text-white text-sm uppercase tracking-[.12em] font-medium px-8 py-4 rounded-full hover:bg-forest-dark hover:shadow-xl hover:-translate-y-0.5 transition-all shadow-lg active:scale-[.97] flex items-center gap-2 cursor-pointer"
                >
                  Apply Now <ArrowRight className="w-4 h-4" />
                </button>
                <a href="#product" className="text-bark text-sm uppercase tracking-[.12em] font-medium px-6 py-4 rounded-full border border-sand hover:bg-forest/5 transition-all flex items-center gap-2 cursor-pointer">
                  Learn the Product <ArrowDown className="w-4 h-4" />
                </a>
              </div>
            </div>

            {/* Commission card */}
            <div className="lg:col-span-5 fade-up">
              <div className="bg-white border border-sand rounded-3xl p-8 shadow-2xl relative overflow-hidden">
                <div className="absolute top-0 right-0 w-32 h-32 bg-forest/5 rounded-full filter blur-xl" />
                <div className="absolute bottom-0 left-0 w-24 h-24 bg-terracotta/5 rounded-full filter blur-xl" />

                <div className="relative z-10 text-center">
                  <div className="w-20 h-20 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-6">
                    <HandCoins className="w-10 h-10 text-forest" />
                  </div>
                  <span className="text-[10px] uppercase tracking-[.25em] text-text-secondary font-bold block mb-2">Your Commission</span>
                  <p className="text-7xl md:text-8xl font-serif font-bold text-forest mb-2">20%</p>
                  <p className="text-sm text-text-secondary mb-6">of every deal you close</p>

                  <div className="h-px bg-sand mb-6" />

                  <div className="space-y-3 text-left">
                    {[
                      "No upfront cost to join",
                      "Work from anywhere in the world",
                      "Your unique work code tracks every referral",
                      "Support from the 247Shop team via WhatsApp",
                    ].map((item) => (
                      <div key={item} className="flex items-start gap-2.5">
                        <Check className="w-4 h-4 text-forest shrink-0 mt-0.5" />
                        <span className="text-sm text-text-secondary">{item}</span>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 2: What is 247Shop? ===================== */}
      <section id="product" className="py-24 bg-forest text-white relative overflow-hidden">
        <div className="absolute top-0 right-0 -mr-32 -mt-32 w-96 h-96 bg-blue-active rounded-full mix-blend-multiply filter blur-3xl opacity-15" />
        <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-96 h-96 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-15" />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-forest-light font-bold mb-4 block">What You&apos;re Selling</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">
              What Is 247Shop?
            </h2>
            <p className="text-white/80 text-lg leading-relaxed">
              247Shop is an <strong className="text-forest-light">E-commerce Operating System</strong> — a single platform that replaces 6+ separate tools online stores currently pay for. One login. One dashboard. One source of truth.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 mb-16 fade-up">
            {[
              {
                stat: "10%",
                label: "Average profit margin",
                desc: "E-commerce stores operate on thin margins",
              },
              {
                stat: "~70%",
                label: "Cart abandonment rate",
                desc: "Most visitors leave without completing purchase",
              },
              {
                stat: "6+",
                label: "Tools replaced by 247Shop",
                desc: "Storefront, inventory, shipping, email, analytics & more",
              },
            ].map((item) => (
              <div key={item.label} className="bg-white/5 border border-white/10 rounded-3xl p-8 text-center backdrop-blur-sm hover:bg-white/[0.08] hover:border-white/25 hover:-translate-y-1 transition-all duration-500">
                <p className="text-5xl md:text-6xl font-serif font-light tracking-tight mb-3 text-forest-light">
                  {item.stat}
                </p>
                <h4 className="text-xs uppercase tracking-[.15em] text-white font-bold mb-2">{item.label}</h4>
                <p className="text-[11px] text-white/55">{item.desc}</p>
              </div>
            ))}
          </div>

          <div className="text-center fade-up">
            <p className="text-lg md:text-xl text-forest-light font-medium leading-relaxed italic max-w-3xl mx-auto">
              &quot;Online stores don&apos;t fail because they lack products. They fail because they lose control of their operations and margins. 247Shop gives them that control.&quot;
            </p>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 3: Product Features ===================== */}
      <section className="py-24 bg-white border-t border-sand">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-text-muted font-semibold mb-4 block">Product Features</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-bark mb-6">Everything You&apos;ll Be Selling.</h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Learn these features so you can confidently explain how 247Shop solves real e-commerce problems.
            </p>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5 fade-up">
            {productFeatures.map((feature) => {
              const Icon = feature.icon;
              return (
                <div
                  key={feature.title}
                  className="bg-ivory border border-sand rounded-2xl p-6 hover:shadow-lg transition-all hover:-translate-y-1 group"
                >
                  <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-medium text-bark text-base mb-2">{feature.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{feature.desc}</p>
                </div>
              );
            })}
          </div>

          <div className="mt-10 flex items-center justify-center gap-4 fade-up">
            <div className="h-px bg-sand w-12" />
            <p className="font-serif text-xl italic text-forest">All in one platform. One subscription.</p>
            <div className="h-px bg-sand w-12" />
          </div>
        </div>
      </section>

      {/* ===================== SECTION 4: Selling Points ===================== */}
      <section className="py-24 bg-ivory border-t border-sand">
        <div className="max-w-7xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-text-muted font-semibold mb-4 block">Your Sales Playbook</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-bark mb-6">Key Talking Points.</h2>
            <p className="text-lg text-text-secondary max-w-2xl mx-auto">
              Use these problem → solution → impact angles when talking to online store owners and brand founders.
            </p>
          </div>

          <div className="space-y-4 fade-up">
            {sellingPoints.map((point, idx) => (
              <div key={idx} className="bg-white border border-sand rounded-2xl overflow-hidden">
                <div className="grid grid-cols-1 md:grid-cols-3">
                  <div className="p-6 border-b md:border-b-0 md:border-r border-sand">
                    <span className="text-[10px] uppercase tracking-widest text-terracotta font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-terracotta/30" />
                      The Problem
                    </span>
                    <p className="text-sm text-text-secondary leading-relaxed">{point.problem}</p>
                  </div>
                  <div className="p-6 border-b md:border-b-0 md:border-r border-sand">
                    <span className="text-[10px] uppercase tracking-widest text-forest font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-forest/30" />
                      247Shop Solution
                    </span>
                    <p className="text-sm text-text-secondary leading-relaxed">{point.solution}</p>
                  </div>
                  <div className="p-6 bg-forest/3">
                    <span className="text-[10px] uppercase tracking-widest text-bark font-bold block mb-3 flex items-center gap-1.5">
                      <span className="w-2 h-2 rounded-full bg-bark/30" />
                      The Impact
                    </span>
                    <p className="text-sm text-bark font-medium leading-relaxed">{point.impact}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 5: Pricing Model ===================== */}
      <section className="py-24 bg-forest text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-5" style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg width=\'60\' height=\'60\' viewBox=\'0 0 60 60\' xmlns=\'http://www.w3.org/2000/svg\'%3E%3Cg fill=\'none\' fill-rule=\'evenodd\'%3E%3Cg fill=\'%23ffffff\' fill-opacity=\'1\'%3E%3Cpath d=\'M36 34v-4h-2v4h-4v2h4v4h2v-4h4v-2h-4zm0-30V0h-2v4h-4v2h4v4h2V6h4V4h-4zM6 34v-4H4v4H0v2h4v4h2v-4h4v-2H6zM6 4V0H4v4H0v2h4v4h2V6h4V4H6z\'/%3E%3C/g%3E%3C/g%3E%3C/svg%3E")' }} />

        <div className="max-w-7xl mx-auto px-6 md:px-12 relative z-10">
          <div className="text-center max-w-3xl mx-auto mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-forest-light font-bold mb-4 block">Pricing Knowledge</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium mb-6">How To Talk About Pricing.</h2>
            <p className="text-white/70 text-sm max-w-xl mx-auto">
              247Shop uses a simple, transparent credit-based pricing model. Here&apos;s what you need to know.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 fade-up">
            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-forest-light/20 flex items-center justify-center mb-6">
                <Zap className="w-7 h-7 text-forest-light" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">Credit-Based Model</h4>
              <p className="text-sm text-white/70 leading-relaxed mb-6">
                Each order processed = 1 credit. Stores only pay for what they actually sell. No contracts, no lock-ins, no fixed subscriptions.
              </p>
              <div className="bg-blue-active/30 p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-forest-light font-bold uppercase tracking-wider mb-2">Key Points:</p>
                <ul className="space-y-1.5 text-xs text-white/90">
                  <li>• 1 Order = 1 Credit</li>
                  <li>• Small base fee + per-credit price</li>
                  <li>• Cancel anytime — no contracts</li>
                  <li>• Scale up or down freely</li>
                </ul>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-terracotta/20 flex items-center justify-center mb-6">
                <TrendingUp className="w-7 h-7 text-terracotta" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">vs. Shopify / BigCommerce</h4>
              <p className="text-sm text-white/70 leading-relaxed mb-6">
                Traditional platforms charge $29-299/mo base + 2-3% transaction fees + app subscriptions for every feature. It adds up fast.
              </p>
              <div className="bg-blue-active/30 p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-forest-light font-bold uppercase tracking-wider mb-2">Savings Example:</p>
                <p className="text-xs text-white/90">1,000 orders/month at $50 AOV:</p>
                <p className="text-xs text-white/90 mt-1">Shopify + Apps: <span className="text-terracotta font-bold">$800+/mo</span></p>
                <p className="text-xs text-white/90">247Shop: <span className="text-forest-light font-bold">~$200/mo</span> total</p>
              </div>
            </div>

            <div className="bg-white/5 border border-white/10 rounded-3xl p-8 backdrop-blur-sm hover:bg-white/[0.08] transition-all duration-300">
              <div className="w-14 h-14 rounded-2xl bg-forest-light/20 flex items-center justify-center mb-6">
                <Shield className="w-7 h-7 text-forest-light" />
              </div>
              <h4 className="font-serif text-2xl font-medium mb-4">vs. Marketplace Fees</h4>
              <p className="text-sm text-white/70 leading-relaxed mb-6">
                Selling on Etsy, Amazon, or eBay means 10-15% commission + listing fees. With 247Shop, brands own their storefront and keep 100% of their margins.
              </p>
              <div className="bg-blue-active/30 p-4 rounded-2xl border border-white/5">
                <p className="text-xs text-forest-light font-bold uppercase tracking-wider mb-2">247Shop Advantage:</p>
                <ul className="space-y-1.5 text-xs text-white/90">
                  <li>• All-in-one — replaces platform + 5 other tools</li>
                  <li>• Usage-based — pay for orders, not features</li>
                  <li>• Own your brand and customer data</li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 6: Commission & Earnings ===================== */}
      <section className="py-24 bg-white relative">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="bg-forest rounded-3xl p-10 md:p-16 text-center relative overflow-hidden shadow-2xl fade-up">
            <div className="absolute top-0 left-0 w-full h-full overflow-hidden opacity-20 mix-blend-overlay">
              <div className="absolute inset-0 bg-gradient-to-br from-blue-active/30 to-transparent" />
            </div>

            <div className="relative z-10">
              <span className="text-[10px] uppercase tracking-[.3em] text-white/60 font-bold mb-6 block">Your Earnings</span>
              <h2 className="font-serif text-4xl md:text-5xl font-medium text-white mb-4">
                Earn <span className="text-forest-light">20%</span> Of Every Deal.
              </h2>
              <p className="text-lg text-white/85 max-w-2xl mx-auto mb-10">
                When a brand you refer signs up and starts using 247Shop, you earn 20% of the deal value. Your unique work code tracks every referral and conversion.
              </p>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 mb-10 max-w-3xl mx-auto">
                {[
                  { label: "Boutique Store", deal: "$500/yr", earning: "$100" },
                  { label: "Growing Brand", deal: "$1,500/yr", earning: "$300" },
                  { label: "Multi-Store Chain", deal: "$5,000/yr", earning: "$1,000" },
                ].map((example) => (
                  <div key={example.label} className="bg-white/10 border border-white/10 rounded-2xl p-6 backdrop-blur-sm">
                    <p className="text-[10px] uppercase tracking-wider text-white/50 font-bold mb-2">{example.label}</p>
                    <p className="text-xs text-white/70 mb-1">Deal value: {example.deal}</p>
                    <p className="text-2xl font-serif font-bold text-forest-light">{example.earning}</p>
                    <p className="text-[10px] text-white/50 uppercase tracking-wider mt-1">Your earnings</p>
                  </div>
                ))}
              </div>

              <div className="flex flex-wrap justify-center gap-3">
                {["No cap on earnings", "Track every referral", "Paid on conversion", "Global reach"].map((tag) => (
                  <span key={tag} className="inline-flex items-center gap-1.5 bg-white/10 border border-white/10 text-white text-xs uppercase tracking-wider font-semibold px-4 py-2 rounded-full">
                    <Check className="w-3.5 h-3.5 text-forest-light" /> {tag}
                  </span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ===================== SECTION 7: How It Works ===================== */}
      <section className="py-24 bg-ivory border-t border-sand">
        <div className="max-w-5xl mx-auto px-6 md:px-12">
          <div className="text-center mb-16 fade-up">
            <span className="text-[10px] uppercase tracking-[.3em] text-text-muted font-semibold mb-4 block">Getting Started</span>
            <h2 className="font-serif text-4xl md:text-5xl font-medium text-bark mb-6">How It Works.</h2>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8 fade-up">
            {[
              {
                step: "01",
                title: "Apply",
                desc: "Fill out the form below and receive your unique work code instantly. It takes 30 seconds.",
                icon: Star,
                color: "bg-forest/10 text-forest",
              },
              {
                step: "02",
                title: "Pitch",
                desc: "Use the product knowledge on this page to talk to online store owners and brand founders. Show them how 247Shop solves their problems.",
                icon: MessageCircle,
                color: "bg-terracotta/10 text-terracotta",
              },
              {
                step: "03",
                title: "Earn",
                desc: "When they sign up using your work code, you earn 20% commission on the deal. No cap on earnings.",
                icon: DollarSign,
                color: "bg-forest/10 text-forest",
              },
            ].map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.step} className="bg-white border border-sand rounded-3xl p-8 text-center hover:shadow-lg transition-all hover:-translate-y-1 group relative">
                  <span className="absolute top-6 right-6 text-7xl font-serif font-bold text-sand/40 leading-none select-none">{item.step}</span>
                  <div className={`w-16 h-16 rounded-2xl ${item.color} flex items-center justify-center mx-auto mb-6 group-hover:scale-110 transition-transform`}>
                    <Icon className="w-7 h-7" />
                  </div>
                  <h3 className="font-serif text-2xl font-medium text-bark mb-3">{item.title}</h3>
                  <p className="text-sm text-text-secondary leading-relaxed">{item.desc}</p>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ===================== SECTION 8 & 9: Form / Success ===================== */}
      <section className="py-24 bg-white border-t border-sand relative overflow-hidden" ref={formRef}>
        <div className="absolute top-0 left-0 -ml-24 -mt-24 w-80 h-80 bg-forest rounded-full mix-blend-multiply filter blur-3xl opacity-5" />
        <div className="absolute bottom-0 right-0 -mr-24 -mb-24 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-5" />

        <div className="max-w-2xl mx-auto px-6 md:px-12 relative z-10">
          {!submitted ? (
            <div className="fade-up">
              <div className="text-center mb-10">
                <span className="text-[10px] uppercase tracking-[.3em] text-text-muted font-semibold mb-4 block">Apply Now</span>
                <h2 className="font-serif text-4xl md:text-5xl font-medium text-bark mb-4">Join the Partner Program.</h2>
                <p className="text-text-secondary">Fill in your details and get your unique work code instantly.</p>
              </div>

              <div className="bg-ivory border border-sand rounded-3xl p-8 md:p-10 shadow-lg">
                <form id="apply-form" onSubmit={handleSubmit} className="space-y-5">
                  <TextField
                    label="Full Name"
                    placeholder="John Doe"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <TextField
                    label="Email Address"
                    type="email"
                    placeholder="john@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <TextField
                    label="Phone Number"
                    type="tel"
                    placeholder="+44 7xxx xxx xxx"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    required
                    disabled={loading}
                  />
                  <Select
                    label="Country"
                    options={countryOptions}
                    value={country}
                    onChange={(e) => setCountry(e.target.value)}
                    required
                    disabled={loading}
                  />

                  <div className="pt-2">
                    <Button type="submit" variant="contained" className="w-full" size="md" loading={loading}>
                      Submit Application
                    </Button>
                  </div>
                </form>

                <div className="mt-8 pt-6 border-t border-sand text-center">
                  <p className="text-xs text-text-muted mb-3">Have questions before applying?</p>
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I'm interested in becoming a 247Shop sales partner. Can you tell me more?")}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 text-sm font-medium text-forest hover:text-forest-dark transition-colors"
                  >
                    <svg className="w-5 h-5" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Chat with us on WhatsApp
                  </a>
                  <p className="text-[11px] text-text-muted mt-2">+44 7462 778088</p>
                </div>
              </div>
            </div>
          ) : (
            <div className="fade-up">
              <div className="bg-ivory border border-sand rounded-3xl p-8 md:p-12 shadow-lg text-center">
                <div className="w-20 h-20 rounded-full bg-forest/10 flex items-center justify-center mx-auto mb-6 animate-[bounceIn_0.5s_ease-out]">
                  <CheckCircle className="w-10 h-10 text-forest" />
                </div>

                <h2 className="font-serif text-3xl md:text-4xl font-medium text-bark mb-3">
                  Welcome Aboard! 🎉
                </h2>
                <p className="text-text-secondary mb-8 max-w-md mx-auto">
                  Your application has been submitted successfully. Here&apos;s your unique work code.
                </p>

                <div className="bg-white border-2 border-dashed border-forest/20 rounded-2xl p-6 md:p-8 mb-6">
                  <span className="text-[10px] uppercase tracking-[.25em] text-text-muted font-bold block mb-3">Your Work Code</span>
                  <p className="text-4xl md:text-5xl font-mono font-bold text-forest tracking-[.15em] select-all">
                    {workCode}
                  </p>
                  <button
                    onClick={copyCode}
                    className="mt-4 inline-flex items-center gap-2 bg-forest text-white text-xs uppercase tracking-wider font-semibold px-5 py-2.5 rounded-full hover:bg-forest-dark transition-all active:scale-95 cursor-pointer"
                  >
                    {copied ? (
                      <><CheckCircle className="w-3.5 h-3.5" /> Copied!</>
                    ) : (
                      <><Copy className="w-3.5 h-3.5" /> Copy Code</>
                    )}
                  </button>
                </div>

                <div className="space-y-4 text-left bg-white border border-sand rounded-2xl p-6 mb-8">
                  {[
                    { num: "1", color: "bg-forest/10 text-forest", text: "Use this code when requesting demos", sub: "Share your work code with brands so their demo requests are tracked to you." },
                    { num: "2", color: "bg-terracotta/10 text-terracotta", text: "Earn 20% on every closed deal", sub: "For every store that signs up through your referral, you earn 20% of the deal value." },
                    { num: "3", color: "bg-forest/10 text-forest", text: "Scroll up to learn the product", sub: "Review the features, pricing, and selling points above so you can pitch confidently." },
                  ].map((item) => (
                    <div key={item.num} className="flex items-start gap-3">
                      <div className={`w-8 h-8 rounded-full ${item.color} flex items-center justify-center shrink-0 mt-0.5`}>
                        <span className="text-xs font-bold">{item.num}</span>
                      </div>
                      <div>
                        <p className="text-sm font-medium text-bark">{item.text}</p>
                        <p className="text-xs text-text-secondary mt-0.5">{item.sub}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
                  <a
                    href={`${WHATSAPP_URL}?text=${encodeURIComponent(`Hi! I just joined the 247Shop partner program. My work code is ${workCode}. I'd like to get started!`)}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-2 bg-forest text-white text-xs uppercase tracking-wider font-semibold px-6 py-3 rounded-full hover:bg-forest-dark transition-all active:scale-95 cursor-pointer"
                  >
                    <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
                      <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
                    </svg>
                    Chat on WhatsApp
                  </a>
                  <Link href="/" className="text-bark text-xs uppercase tracking-[.12em] font-medium px-6 py-3 rounded-full border border-sand hover:bg-forest/5 transition-all">
                    Back to Home
                  </Link>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ===================== SECTION 10: Footer ===================== */}
      <footer className="bg-forest text-white py-12 border-t border-white/10">
        <div className="max-w-7xl mx-auto px-6 md:px-12 flex flex-col md:flex-row items-center justify-between gap-6">
          <div className="flex items-center gap-3">
            <div className="w-8 h-8 rounded-lg bg-white/10 flex items-center justify-center">
              <ShoppingBag className="w-4 h-4" />
            </div>
            <span className="font-serif text-xl font-semibold tracking-wide">247Shop</span>
          </div>

          <a
            href={`${WHATSAPP_URL}?text=${encodeURIComponent("Hi! I have a question about the 247Shop partner program.")}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex items-center gap-2 text-xs text-white/60 hover:text-white transition-colors"
          >
            <svg className="w-4 h-4" viewBox="0 0 24 24" fill="currentColor">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            +44 7462 778088
          </a>

          <div className="text-sm text-white/40">
            &copy; 2026 247Shop. All rights reserved.
          </div>
        </div>
      </footer>

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />

      <style>{`
        @keyframes bounceIn {
          0% { transform: scale(0.3); opacity: 0; }
          50% { transform: scale(1.1); }
          70% { transform: scale(0.9); }
          100% { transform: scale(1); opacity: 1; }
        }
      `}</style>
    </div>
  );
}
