"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getCurrencySymbol } from "@/lib/currencies";
import {
  Search, Bell, Plus, ChevronDown, Calendar, ArrowUpRight, Check,
  TrendingUp, ShoppingBag, Clock, CheckCircle2, XCircle, Users,
  Package, ArrowRight, Tag, QrCode, UserPlus, AlertCircle,
  Flame, Star, Loader2, RefreshCw, Edit2, Mic, Send, ThumbsUp, ThumbsDown, Copy, ClipboardList
} from "lucide-react";

interface OrderItem {
  name: string;
  qty: number;
  price: number;
}

interface Order {
  _id: string;
  orderNumber: number;
  customerName?: string;
  customerPhone?: string;
  customerEmail?: string;
  items: OrderItem[];
  subtotal: number;
  total: number;
  paymentMethod?: string;
  deliveryAddress?: string;
  status: "Held" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled";
  createdAt: string;
  fulfillmentType?: string;
  customerNote?: string;
}

interface Product {
  _id: string;
  name: string;
  price: number;
  featured?: boolean;
  img?: string;
  available?: boolean;
}

export default function DashboardHome() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [currencyCode, setCurrencyCode] = useState("USD");

  // Dropdown States
  const [showDateDropdown, setShowDateDropdown] = useState(false);
  const [showIntervalDropdown, setShowIntervalDropdown] = useState(false);
  const [showProductDropdown, setShowProductDropdown] = useState(false);
  const [showMetricDropdown, setShowMetricDropdown] = useState(false);

  // Filter Selection States
  const [selectedInterval, setSelectedInterval] = useState("Daily");
  const [selectedProductFilter, setSelectedProductFilter] = useState("All Products");
  const [selectedMetric, setSelectedMetric] = useState("All revenue");
  const [selectedDateRange, setSelectedDateRange] = useState("5 May, 2026 — 4 Jun, 2026");

  // Chat States
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);
  const [chatMessages, setChatMessages] = useState<Array<{ role: "user" | "ai", content: React.ReactNode | ((code: string) => React.ReactNode) }>>([
    {
      role: "user",
      content: "What's my average transaction value this month compared to last month, and is it moving in the right direction?"
    },
    {
      role: "ai",
      content: (code: string) => (
        <>
          <p>
            Your average transaction value was <strong>{code} 0.00 this month</strong> versus <strong>{code} 2,250.00 last month</strong>.
          </p>
          <p>
            <strong>Direction:</strong> it&apos;s <strong>down</strong>, not up.
          </p>
          <p>
            <strong>What I observed:</strong> there were <strong>no successful {code} transactions in May</strong>, while <strong>April had 2 successful transactions</strong> averaging <strong>{code} 2,250.00</strong> each. That suggests the drop is driven by transaction activity falling to zero this month, not just smaller ticket sizes.
          </p>
        </>
      )
    }
  ]);

  const handleSendMessage = (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!chatInput.trim()) return;

    const newMessages: Array<{ role: "user" | "ai", content: React.ReactNode }> = [
      ...chatMessages,
      { role: "user", content: chatInput }
    ];
    setChatMessages(newMessages);
    setChatInput("");
    setIsTyping(true);

    setTimeout(() => {
      setChatMessages([
        ...newMessages,
        {
          role: "ai",
          content: <p>Based on the current dashboard data, your store is showing consistent activity. If you need a more detailed breakdown of these metrics, just let me know!</p>
        }
      ]);
      setIsTyping(false);
    }, 1500);
  };

  const loadData = async () => {
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));
    setCurrencyCode(curr);

    try {
      const token = localStorage.getItem("jwt_token");
      const [ordersRes, productsRes] = await Promise.all([
        fetch(apiUrl("/orders"), { headers: { Authorization: `Bearer ${token}` } }),
        fetch(apiUrl("/products/products"), { headers: { Authorization: `Bearer ${token}` } }),
      ]);

      if (ordersRes.ok) {
        const ords = await ordersRes.json();
        setOrders(ords);
      }
      if (productsRes.ok) {
        const prods = await productsRes.json();
        setProducts(prods);
      }
    } catch (_) {
    } finally {
      setLoading(false);
      setRefreshing(false);
    }
  };

  useEffect(() => {
    loadData();

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency") || "NGN";
      setCurrencySymbol(getCurrencySymbol(curr));
      setCurrencyCode(curr);
      loadData();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  const handleRefresh = () => {
    setRefreshing(true);
    loadData();
  };

  // Extract start/end dates for chart labels
  const getChartLabels = () => {
    try {
      const parts = selectedDateRange.split(" — ");
      if (parts.length === 2) {
        const start = parts[0].split(",")[0];
        const end = parts[1].split(",")[0];
        return { start, end };
      }
    } catch (_) { }
    return { start: "5 May", end: "4 Jun" };
  };
  const { start: chartStart, end: chartEnd } = getChartLabels();

  // Calculations for dynamic stats
  const totalRevenue = orders
    .filter(o => o.status !== "Cancelled")
    .reduce((sum, o) => sum + o.total, 0);

  const avgOrderValue = orders.filter(o => o.status !== "Cancelled").length > 0
    ? totalRevenue / orders.filter(o => o.status !== "Cancelled").length
    : 0;

  // Dynamic currency code from state

  // Check if we actually have data
  const hasData = totalRevenue > 0;

  // Format values
  const displayRevenue = hasData
    ? `${currencyCode} ${totalRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `${currencyCode} 0.00`;

  const displayOrders = orders.length > 0 ? String(orders.length) : "0";

  const displayAvgOrder = hasData
    ? `${currencyCode} ${avgOrderValue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`
    : `${currencyCode} 0.00`;

  // Helper to determine if date is in current month
  const isCurrentMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      return date.getMonth() === now.getMonth() && date.getFullYear() === now.getFullYear();
    } catch (_) {
      return false;
    }
  };

  // Helper to determine if date is in last month
  const isLastMonth = (dateStr: string) => {
    try {
      const date = new Date(dateStr);
      const now = new Date();
      let lm = now.getMonth() - 1;
      let ly = now.getFullYear();
      if (lm < 0) {
        lm = 11;
        ly -= 1;
      }
      return date.getMonth() === lm && date.getFullYear() === ly;
    } catch (_) {
      return false;
    }
  };

  const salesThisMonth = orders
    .filter(o => o.status !== "Cancelled" && isCurrentMonth(o.createdAt))
    .reduce((sum, o) => sum + o.total, 0);

  const ordersThisMonth = orders
    .filter(o => o.status !== "Cancelled" && isCurrentMonth(o.createdAt))
    .length;

  const salesLastMonth = orders
    .filter(o => o.status !== "Cancelled" && isLastMonth(o.createdAt))
    .reduce((sum, o) => sum + o.total, 0);

  // Top selling products aggregation
  const productSales: Record<string, { name: string, qty: number, revenue: number, img?: string }> = {};
  orders.filter(o => o.status !== "Cancelled").forEach(o => {
    o.items.forEach(item => {
      if (!productSales[item.name]) {
        const prodMatch = products.find(p => p.name === item.name);
        productSales[item.name] = { 
          name: item.name, 
          qty: 0, 
          revenue: 0,
          img: prodMatch?.img 
        };
      }
      productSales[item.name].qty += item.qty;
      productSales[item.name].revenue += item.qty * item.price;
    });
  });

  const topSelling = Object.values(productSales)
    .sort((a, b) => b.qty - a.qty)
    .slice(0, 5);

  // Recent orders list
  const recentOrders = [...orders]
    .sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime())
    .slice(0, 5);

  const getStatusColor = (status: string) => {
    switch (status) {
      case "Completed":
        return "bg-emerald-500/10 text-emerald-700 border border-emerald-500/25";
      case "Cancelled":
        return "bg-rose-500/10 text-rose-700 border border-rose-500/25";
      case "Out For Delivery":
      case "Ready":
        return "bg-indigo-500/10 text-indigo-700 border border-indigo-500/25";
      default:
        return "bg-amber-500/10 text-amber-700 border border-amber-500/25";
    }
  };

  const uniqueCustomerIdentifiers = new Set(
    orders.map(o => o.customerEmail || o.customerPhone || o.customerName || o._id).filter(Boolean)
  );
  const totalCustomers = uniqueCustomerIdentifiers.size;
  const activeProductsCount = products.length;

  const activeOrders = orders.filter(o => ["Held", "Preparing", "Ready", "Out For Delivery"].includes(o.status));
  const pendingRevenue = activeOrders.reduce((sum, o) => sum + o.total, 0);

  // Helper for rendering SVG sparkline paths based on values array
  const getSparklinePath = (values: number[], width = 300, height = 45) => {
    if (values.length < 2) return `M 0 ${height} L ${width} ${height}`;
    const max = Math.max(...values, 1);
    const min = Math.min(...values, 0);
    const range = max - min;
    
    return values.map((val, index) => {
      const x = (index / (values.length - 1)) * width;
      const y = height - ((val - min) / range) * (height - 10) - 5;
      return `${index === 0 ? 'M' : 'L'} ${x.toFixed(1)} ${y.toFixed(1)}`;
    }).join(" ");
  };

  const getSalesTrend = () => {
    const dailyMap: Record<string, number> = {};
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dailyMap[d.toDateString()] = 0;
    }
    orders.filter(o => o.status !== "Cancelled").forEach(o => {
      const dateStr = new Date(o.createdAt).toDateString();
      if (dailyMap[dateStr] !== undefined) {
        dailyMap[dateStr] += o.total;
      }
    });
    return Object.values(dailyMap);
  };
  const salesTrend = getSalesTrend();
  const salesSparkline = getSparklinePath(salesTrend);

  const getCustomerTrend = () => {
    const dailyMap: Record<string, number> = {};
    for (let i = 9; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      dailyMap[d.toDateString()] = 0;
    }
    const customersSeen = new Set<string>();
    orders.filter(o => o.status !== "Cancelled").forEach(o => {
      const dateStr = new Date(o.createdAt).toDateString();
      const identifier = o.customerEmail || o.customerPhone || o.customerName || o._id;
      if (identifier) {
        customersSeen.add(identifier);
      }
      if (dailyMap[dateStr] !== undefined) {
        dailyMap[dateStr] = customersSeen.size;
      }
    });
    const trend: number[] = [];
    let cumulative = 0;
    Object.keys(dailyMap).forEach(key => {
      if (dailyMap[key] > 0) {
        cumulative = dailyMap[key];
      }
      trend.push(cumulative);
    });
    return trend;
  };
  const customerTrend = getCustomerTrend();
  const customerSparkline = getSparklinePath(customerTrend);

  // Chart Paths
  const chosenPeriodPath = hasData
    ? "M 0 175 L 50 175 L 100 110 L 150 175 L 300 175 L 350 130 L 380 175 L 410 70 L 450 175 L 480 120 L 520 120 L 550 175 L 620 175 L 650 120 L 685 175 L 720 140 L 755 175 L 820 175 L 850 110 L 900 175 L 1000 175"
    : "M 0 175 L 1000 175";

  const lastPeriodPath = hasData
    ? "M 0 175 C 100 173, 200 174, 300 172 C 400 170, 500 172, 600 170 C 700 174, 800 170, 900 172 C 950 174, 1000 175"
    : "M 0 175 L 1000 175";

  const sparklinePathChosen = hasData
    ? "M 0 45 L 20 45 L 30 35 L 45 45 L 90 45 L 105 40 L 120 45 L 135 20 L 140 40 L 145 30 L 150 45 L 160 45 L 195 45 L 210 35 L 220 45 L 230 40 L 240 45 L 260 45 L 270 30 L 285 45 L 300 45"
    : "M 0 45 L 300 45";

  const sparklinePathLast = hasData
    ? "M 0 45 C 50 43, 100 44, 150 42 C 200 40, 250 44, 300 45"
    : "M 0 45 L 300 45";

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[70vh] text-bark/70">
        <Loader2 className="w-10 h-10 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading live sales and orders statistics...</p>
      </div>
    );
  }

  return (
    <div className="w-full p-4 sm:p-6 space-y-4 sm:space-y-6 text-bark font-sans select-none">



        {/* ── Main Chart Card ────────────────────── */}
        <div className="bg-white border border-sand/10 rounded-2xl p-6 shadow-xs space-y-6">

          {/* Metric Picker Header */}
          <div className="flex justify-between items-start">
            <div className="space-y-1.5">
              <div className="relative">
                <button
                  onClick={() => setShowMetricDropdown(!showMetricDropdown)}
                  className="flex items-center gap-1 text-sm font-bold text-bark hover:text-forest transition-colors cursor-pointer"
                >
                  <span>{selectedMetric}</span>
                  <ChevronDown className="w-4 h-4 opacity-60" />
                </button>
                {showMetricDropdown && (
                  <div className="absolute top-full left-0 mt-1 w-40 bg-white border border-sand/15 rounded-xl shadow-xl p-1.5 z-40">
                    {["All revenue", "Orders", "Conversion Rate"].map((metric) => (
                      <button
                        key={metric}
                        onClick={() => {
                          setSelectedMetric(metric);
                          setShowMetricDropdown(false);
                        }}
                        className="w-full text-left px-3 py-2 text-xs text-bark/85 hover:bg-sand/5 rounded-lg flex items-center justify-between cursor-pointer"
                      >
                        <span>{metric}</span>
                        {selectedMetric === metric && <Check className="w-3.5 h-3.5 text-forest" />}
                      </button>
                    ))}
                  </div>
                )}
              </div>

              <div className="flex items-center gap-2">
                <span className="text-3xl font-extrabold text-bark leading-none">
                  {selectedMetric === "All revenue" ? displayRevenue : selectedMetric === "Orders" ? displayOrders : "2.4%"}
                </span>
                {hasData && (
                  <span className="bg-[#22c55e]/10 text-[#16a34a] text-[10px] font-bold px-2 py-0.5 rounded-full flex items-center gap-0.5">
                    <ArrowUpRight className="w-3.5 h-3.5" />
                    {selectedMetric === "All revenue" ? "1880%" : selectedMetric === "Orders" ? "1000%" : "12%"}
                  </span>
                )}
              </div>

              <p className="text-xs text-bark/70">
                vs. {selectedMetric === "All revenue" ? `${currencyCode} 0.00` : selectedMetric === "Orders" ? "0" : "0.0%"} last period
              </p>
            </div>

            <button
              onClick={handleRefresh}
              disabled={refreshing}
              className="flex items-center gap-1 bg-sand/5 hover:bg-sand/10 border border-sand/10 px-3 py-1.5 rounded-lg text-xs font-semibold text-bark/80 transition-all cursor-pointer"
            >
              <RefreshCw className={`w-3.5 h-3.5 ${refreshing ? "animate-spin" : ""}`} />
              <span>Refresh</span>
            </button>
          </div>

          {/* Large SVG Chart */}
          <div className="w-full h-52 relative">
            <svg className="w-full h-full overflow-visible" viewBox="0 0 1000 200" preserveAspectRatio="none">
              {/* Grid Lines */}
              {Array.from({ length: 24 }, (_, i) => {
                const x = 40 + (i * 40);
                return (
                  <line
                    key={i}
                    x1={x}
                    y1={0}
                    x2={x}
                    y2={175}
                    stroke="#f1f5f9"
                    strokeWidth="1"
                    strokeDasharray="4 4"
                  />
                );
              })}

              {/* Baseline */}
              <line x1="0" y1="175" x2="1000" y2="175" stroke="#4f46e5" strokeWidth="1.5" />

              {/* Last Period Path (Pink) */}
              <path
                d={lastPeriodPath}
                fill="none"
                stroke="#ec4899"
                strokeWidth="1.5"
                strokeOpacity="0.4"
              />

              {/* Chosen Period Area Fill & Path (Purple) */}
              <path
                d={chosenPeriodPath}
                fill="none"
                stroke="#4f46e5"
                strokeWidth="2.5"
                strokeLinecap="round"
                strokeLinejoin="round"
              />
            </svg>

            {/* X Axis Labels */}
            <div className="absolute bottom-0 left-0 right-0 flex justify-between px-1 text-[10px] text-bark/70 font-semibold mt-1">
              <span>{chartStart}</span>
              <span>{chartEnd}</span>
            </div>
          </div>
        </div>

        {/* ── Sub-metrics Grid (Unified Table Format) ───────────────────── */}
        <div className="border border-sand/10 rounded-2xl bg-white overflow-hidden divide-y divide-sand/10 shadow-xs">

          {/* Row 1 */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-sand/10">

            {/* Card 1: Sales This Month */}
            <div className="p-6 space-y-4 flex flex-col justify-between min-h-[170px]">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Sales This Month</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">
                  {currencySymbol}{salesThisMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
                <p className="text-[10px] text-bark/70">
                  {ordersThisMonth} order{ordersThisMonth !== 1 ? 's' : ''} · vs. {currencySymbol}{salesLastMonth.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })} last month
                </p>
              </div>

              <div className="w-full h-10 mt-auto">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 45" preserveAspectRatio="none">
                  <path d={salesSparkline} fill="none" stroke="#4f46e5" strokeWidth="1.5" />
                </svg>
                <div className="flex justify-between text-[8px] text-bark/80 font-semibold px-0.5 mt-0.5">
                  <span>10 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            {/* Card 2: Net Revenue */}
            <div className="p-6 space-y-4 flex flex-col justify-between min-h-[170px]">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Net Revenue (All Time)</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">{displayRevenue}</p>
                <p className="text-[10px] text-bark/70">
                  Total valid sales generated
                </p>
              </div>

              <div className="w-full h-10 mt-auto">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 45" preserveAspectRatio="none">
                  <path d={salesSparkline} fill="none" stroke="#db2777" strokeWidth="1.5" />
                </svg>
                <div className="flex justify-between text-[8px] text-bark/80 font-semibold px-0.5 mt-0.5">
                  <span>10 days ago</span>
                  <span>Today</span>
                </div>
              </div>
            </div>

            {/* Card 3: Avg. Order Value */}
            <div className="p-6 space-y-4 flex flex-col justify-between min-h-[170px]">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Avg. Order Value</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">{displayAvgOrder}</p>
                <p className="text-[10px] text-bark/70">
                  Average amount spent per order
                </p>
              </div>

              <div className="w-full h-10 mt-auto">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 45" preserveAspectRatio="none">
                  <line x1="0" y1="22" x2="300" y2="22" stroke="#4f46e5" strokeWidth="1" strokeDasharray="4 4" />
                </svg>
                <div className="flex justify-between text-[8px] text-bark/80 font-semibold px-0.5 mt-0.5">
                  <span>Stable</span>
                  <span>Target: {currencySymbol}5,000</span>
                </div>
              </div>
            </div>

          </div>

          {/* Row 2 */}
          <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-sand/10">

            {/* Card 4: Number of Customers */}
            <div className="p-6 space-y-1.5 min-h-[110px] flex flex-col justify-between">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Number of Customers</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">{totalCustomers}</p>
                <p className="text-[10px] text-bark/70">Unique customer profiles</p>
              </div>
              <div className="w-full h-8 mt-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 35" preserveAspectRatio="none">
                  <path d={customerSparkline} fill="none" stroke="#059669" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            {/* Card 5: Active Catalog */}
            <div className="p-6 space-y-1.5 min-h-[110px] flex flex-col justify-between">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Active Catalog Products</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">{activeProductsCount}</p>
                <p className="text-[10px] text-bark/70">Items available on storefront</p>
              </div>
              <div className="w-full h-8 mt-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 35" preserveAspectRatio="none">
                  <line x1="0" y1="20" x2="300" y2="20" stroke="#059669" strokeWidth="1.5" />
                </svg>
              </div>
            </div>

            {/* Card 6: Pending Orders Pipeline */}
            <div className="p-6 space-y-1.5 min-h-[110px] flex flex-col justify-between">
              <div className="space-y-1">
                <button className="flex items-center gap-0.5 text-xs font-bold text-bark/70 hover:text-forest transition-colors cursor-pointer">
                  <span>Pending Orders Pipeline</span>
                  <ChevronDown className="w-3.5 h-3.5 opacity-60" />
                </button>
                <p className="text-2xl font-extrabold text-bark">{activeOrders.length}</p>
                <p className="text-[10px] text-bark/70">
                  Value: {currencySymbol}{pendingRevenue.toLocaleString(undefined, { minimumFractionDigits: 2, maximumFractionDigits: 2 })}
                </p>
              </div>
              <div className="w-full h-8 mt-2">
                <svg className="w-full h-full overflow-visible" viewBox="0 0 300 35" preserveAspectRatio="none">
                  <line x1="0" y1="25" x2="300" y2="25" stroke="#ea580c" strokeWidth="1.5" strokeDasharray="2 2" />
                </svg>
              </div>
            </div>

          </div>

        </div>

        {/* ── Bottom Grid: Top Selling & Recent Orders ───────────────────── */}
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">

          {/* Top Selling Products */}
          <div className="bg-white border border-sand/10 rounded-2xl p-6 shadow-xs flex flex-col space-y-4">
            <div className="flex justify-between items-center border-b border-sand/10 pb-3">
              <h3 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                <Tag className="w-4 h-4 text-olive" />
                Top Selling Products
              </h3>
              <span className="text-[10px] bg-olive/10 text-olive px-2.5 py-0.5 rounded-full font-bold">
                By Quantity
              </span>
            </div>

            {topSelling.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-8 text-bark/50 text-xs font-medium">
                <ShoppingBag className="w-8 h-8 text-sand/30 mb-2" />
                No sales recorded yet.
              </div>
            ) : (
              <div className="space-y-3">
                {topSelling.map((item, idx) => (
                  <div key={item.name} className="flex items-center justify-between p-3 bg-ivory rounded-xl border border-sand/5 hover:border-olive/20 transition-all">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-forest/5 text-forest flex items-center justify-center font-bold text-xs shrink-0 shadow-inner">
                        {item.img ? (
                          <img src={item.img} alt={item.name} className="w-full h-full object-cover rounded-lg" />
                        ) : (
                          <span>#{idx + 1}</span>
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-xs font-bold text-forest truncate">{item.name}</p>
                        <p className="text-[10px] text-bark/60">{item.qty} units sold</p>
                      </div>
                    </div>
                    <div className="text-right">
                      <p className="text-xs font-bold text-forest">
                        {currencySymbol}{item.revenue.toLocaleString(undefined, { minimumFractionDigits: 2 })}
                      </p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Recent Orders */}
          <div className="bg-white border border-sand/10 rounded-2xl p-6 shadow-xs flex flex-col space-y-4">
            <div className="flex justify-between items-center border-b border-sand/10 pb-3">
              <h3 className="text-sm font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                <ClipboardList className="w-4 h-4 text-olive" />
                Recent Orders
              </h3>
              <Link href="/dashboard/orders" className="text-[10px] text-olive hover:text-forest font-bold flex items-center gap-0.5 transition-colors">
                View All <ArrowRight className="w-3 h-3" />
              </Link>
            </div>

            {recentOrders.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center py-8 text-bark/50 text-xs font-medium">
                <ClipboardList className="w-8 h-8 text-sand/30 mb-2" />
                No orders placed yet.
              </div>
            ) : (
              <div className="space-y-3">
                {recentOrders.map((o) => (
                  <div key={o._id} className="flex items-center justify-between p-3 bg-ivory rounded-xl border border-sand/5 hover:border-olive/20 transition-all">
                    <div className="min-w-0">
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-bold text-forest">#{o.orderNumber}</span>
                        <span className={`text-[8px] font-extrabold px-2 py-0.5 rounded-full ${getStatusColor(o.status)}`}>
                          {o.status}
                        </span>
                      </div>
                      <p className="text-[10px] text-bark/60 truncate mt-0.5">
                        {o.customerName || "Walk-in Customer"} · {new Date(o.createdAt).toLocaleDateString("en-NG", { day: "numeric", month: "short" })}
                      </p>
                    </div>
                    <div className="text-right shrink-0">
                      <p className="text-xs font-bold text-forest">
                        {currencySymbol}{o.total.toFixed(2)}
                      </p>
                      <p className="text-[8px] text-bark/50 mt-0.5">{o.paymentMethod || "Cash/Card"}</p>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
    </div>
  );
}
