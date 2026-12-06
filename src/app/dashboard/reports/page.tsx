"use client";

import React, { useState, useEffect, useCallback } from "react";
import {
  BarChart2, TrendingUp, ShoppingBag, Users, Clock,
  RefreshCw, Download, FileSpreadsheet, ArrowUpRight,
  ArrowDownRight, Package, Truck, CreditCard, CheckCircle2,
  AlertCircle, Loader2, Sparkles, Percent, Award, TrendingDown
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";
import { API_BASE } from "@/lib/api";

type ReportPeriod = "7d" | "30d" | "ytd";

interface TrendPoint { date: string; revenue: number; orders: number; }
interface TopProduct { name: string; qty: number; revenue: number; }
interface Kpis {
  totalRevenue: number; totalOrders: number; aov: number;
  paidOrders: number; heldOrders: number; completionRate: number;
}
interface ReportData {
  period: ReportPeriod;
  since: string;
  kpis: Kpis;
  trend: TrendPoint[];
  topProducts: TopProduct[];
  fulfillment: { delivery: number; pos: number };
}

const API = API_BASE;
const fmtShort = (date: string) => {
  const d = new Date(date);
  return d.toLocaleDateString("en-NG", { day: "2-digit", month: "short" });
};

export default function ReportsPage() {
  const [currency, setCurrency] = useState("NGN");

  useEffect(() => {
    const updateCurrency = () => {
      const curr = localStorage.getItem("my247_currency") || "NGN";
      setCurrency(curr);
    };
    updateCurrency();
    window.addEventListener("storage", updateCurrency);
    window.addEventListener("my247_state_update", updateCurrency);
    return () => {
      window.removeEventListener("storage", updateCurrency);
      window.removeEventListener("my247_state_update", updateCurrency);
    };
  }, []);

  const fmt = (n: number) => {
    try {
      return new Intl.NumberFormat("en-US", { style: "currency", currency }).format(n);
    } catch (_) {
      return `${currency} ${n.toFixed(2)}`;
    }
  };

  const [period, setPeriod] = useState<ReportPeriod>("7d");
  const [data, setData] = useState<ReportData | null>(null);
  const [loading, setLoading] = useState(true);
  const [tab, setTab] = useState<"sales" | "products" | "fulfillment" | "advanced">("sales");
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Advanced Analytics states
  const [advancedData, setAdvancedData] = useState<any>(null);
  const [advancedLoading, setAdvancedLoading] = useState(false);
  const [isPremium, setIsPremium] = useState(false);

  const triggerToast = (msg: string) => { setToastMsg(msg); setToastOpen(true); };

  const fetchReports = useCallback(async (p: ReportPeriod) => {
    setLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`${API}/orders/reports?period=${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load report data");
      const json = await res.json();
      setData(json);
    } catch (e: any) {
      triggerToast(e.message || "Could not load reports");
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchAdvancedReports = useCallback(async (p: ReportPeriod) => {
    setAdvancedLoading(true);
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(`${API}/orders/reports/advanced?period=${p}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) throw new Error("Failed to load advanced reports");
      const json = await res.json();
      if (json.isPremium) {
        setIsPremium(true);
        setAdvancedData(json.advancedData);
      } else {
        setIsPremium(false);
      }
    } catch (e: any) {
      triggerToast(e.message || "Could not load advanced reports");
    } finally {
      setAdvancedLoading(false);
    }
  }, []);

  useEffect(() => {
    if (tab === "advanced") {
      fetchAdvancedReports(period);
    } else {
      fetchReports(period);
    }
  }, [period, tab, fetchReports, fetchAdvancedReports]);

  const handleExport = (format: "csv" | "pdf") =>
    triggerToast(`Exporting ${period} report as ${format.toUpperCase()}…`);

  // Derived chart values
  const maxRevenue = data
    ? Math.max(...data.trend.map(t => t.revenue), 1)
    : 1;

  const completionPct = data?.kpis.completionRate ?? 0;
  const cancellationPct = 100 - completionPct;
  const r = 50;
  const circ = 2 * Math.PI * r;            // ≈ 314
  const completedDash = (completionPct / 100) * circ;
  const cancelledDash = (cancellationPct / 100) * circ;

  const totalFulfillment = (data?.fulfillment.delivery ?? 0) + (data?.fulfillment.pos ?? 0);

  const periodLabel: Record<ReportPeriod, string> = {
    "7d": "Last 7 Days",
    "30d": "Last 30 Days",
    "ytd": "Year to Date",
  };

  return (
    <div className="p-6 space-y-6 w-full font-sans">

      {/* ── Header ── */}
      <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest flex items-center gap-2">
            <BarChart2 className="w-6 h-6 text-olive" />
            Reports &amp; Analytics
          </h1>
          <p className="text-xs text-bark/50 mt-0.5">
            Live metrics from your order database — revenue, products, and delivery performance.
          </p>
        </div>

        <div className="flex gap-2 items-center">
          <button
            onClick={() => fetchReports(period)}
            className="p-2 rounded-xl border border-sand/20 bg-ivory hover:bg-sand/10 text-bark/50 hover:text-forest transition-all cursor-pointer"
            title="Refresh"
          >
            <RefreshCw className={`w-4 h-4 ${loading ? "animate-spin" : ""}`} />
          </button>
          <button
            onClick={() => handleExport("csv")}
            className="flex items-center gap-1.5 bg-ivory border border-sand/20 hover:bg-sand/10 text-forest text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-sm"
          >
            <FileSpreadsheet className="w-4 h-4 text-olive" /> CSV
          </button>
          <button
            onClick={() => handleExport("pdf")}
            className="flex items-center gap-1.5 bg-forest hover:bg-forest/90 text-cream text-xs font-bold uppercase tracking-wider px-4 py-2.5 rounded-xl cursor-pointer transition-all shadow-sm"
          >
            <Download className="w-4 h-4" /> PDF
          </button>
        </div>
      </div>

      {/* ── Filters ── */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3 bg-cream border border-sand/15 rounded-xl p-3 shadow-sm">
        <div className="flex flex-wrap gap-1.5">
          {(["sales", "products", "fulfillment", "advanced"] as const).map(t => (
            <button
              key={t}
              onClick={() => setTab(t)}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-all cursor-pointer ${tab === t ? "bg-forest text-cream shadow-sm" : "text-bark/50 hover:text-forest"
                }`}
            >
              {t === "advanced" ? "✨ Advanced Analytics" : t}
            </button>
          ))}
        </div>

        <div className="flex items-center gap-1.5 bg-ivory rounded-lg p-0.5 border border-sand/10">
          {(["7d", "30d", "ytd"] as const).map(p => (
            <button
              key={p}
              onClick={() => setPeriod(p)}
              className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${period === p ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"
                }`}
            >
              {periodLabel[p]}
            </button>
          ))}
        </div>
      </div>

      {/* ── Loading skeleton ── */}
      {((loading && tab !== "advanced") || (advancedLoading && tab === "advanced")) && (
        <div className="flex items-center justify-center py-24 text-bark/30">
          <Loader2 className="w-8 h-8 animate-spin mr-3" />
          <span className="text-sm font-semibold">Loading {periodLabel[period]} analytics…</span>
        </div>
      )}

      {/* ── Basic Analytics Tabs ── */}
      {!loading && data && tab !== "advanced" && (
        <>
          {/* ── KPI Cards ── */}
          <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
            {[
              {
                label: "Gross Revenue",
                value: fmt(data.kpis.totalRevenue),
                sub: `${data.kpis.totalOrders} orders`,
                icon: <TrendingUp className="w-5 h-5" />,
                accent: "text-forest",
                bg: "bg-forest/5",
              },
              {
                label: "Avg. Order Value",
                value: fmt(data.kpis.aov),
                sub: "per basket",
                icon: <ShoppingBag className="w-5 h-5" />,
                accent: "text-olive",
                bg: "bg-olive/5",
              },
              {
                label: "Completion Rate",
                value: `${data.kpis.completionRate}%`,
                sub: `${data.kpis.paidOrders} paid orders`,
                icon: <CheckCircle2 className="w-5 h-5" />,
                accent: "text-forest",
                bg: "bg-forest/5",
              },
              {
                label: "Held / Pending",
                value: String(data.kpis.heldOrders),
                sub: "awaiting action",
                icon: <AlertCircle className="w-5 h-5" />,
                accent: "text-terracotta",
                bg: "bg-terracotta/5",
              },
            ].map(card => (
              <div key={card.label} className="bg-cream border border-sand/15 rounded-2xl p-4 shadow-sm space-y-2">
                <div className={`w-9 h-9 rounded-xl ${card.bg} ${card.accent} flex items-center justify-center`}>
                  {card.icon}
                </div>
                <div>
                  <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">{card.label}</p>
                  <p className={`font-serif text-2xl font-bold ${card.accent} leading-tight`}>{card.value}</p>
                  <p className="text-[10px] text-bark/40 font-semibold mt-0.5">{card.sub}</p>
                </div>
              </div>
            ))}
          </div>

          {/* ── Tab: Sales ── */}
          {tab === "sales" && (
            <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

              {/* Revenue bar chart */}
              <div className="lg:col-span-2 bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-serif text-lg font-semibold text-forest">Daily Revenue Trend</h3>
                  <span className="text-[10px] uppercase tracking-wider font-bold text-bark/30">{periodLabel[period]}</span>
                </div>

                {data.trend.every(t => t.revenue === 0) ? (
                  <div className="h-48 flex items-center justify-center text-bark/30 text-xs font-semibold">
                    No orders recorded in this period
                  </div>
                ) : (
                  <>
                    <div className="h-48 flex items-end justify-between gap-1 pt-6 border-b border-sand/10 px-2">
                      {data.trend.map((point, i) => {
                        const pct = Math.max((point.revenue / maxRevenue) * 100, point.revenue > 0 ? 3 : 0);
                        return (
                          <div
                            key={i}
                            className="flex-1 flex flex-col items-center group relative"
                            style={{ height: "100%" }}
                          >
                            <div
                              className="w-full bg-forest/20 rounded-t-md transition-all duration-500 hover:bg-forest cursor-pointer relative group-hover:shadow-md"
                              style={{ height: `${pct}%`, minHeight: point.revenue > 0 ? "4px" : "0" }}
                            >
                              {/* Tooltip */}
                              <div className="absolute -top-16 left-1/2 -translate-x-1/2 bg-bark text-cream text-[9px] font-bold px-2 py-1.5 rounded-lg shadow-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-10 pointer-events-none">
                                {fmt(point.revenue)}<br />
                                <span className="font-normal opacity-70">{point.orders} orders</span>
                              </div>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                    <div className="flex justify-between text-[9px] text-bark/30 px-2 font-bold overflow-hidden">
                      {data.trend.map((point, i) => (
                        <span key={i} className="flex-1 text-center truncate">{fmtShort(point.date)}</span>
                      ))}
                    </div>
                  </>
                )}
              </div>

              {/* Order completion donut */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest">Order Status</h3>

                <div className="flex justify-center py-2">
                  <svg className="w-36 h-36 transform -rotate-90" viewBox="0 0 128 128">
                    <circle cx="64" cy="64" r={r} fill="transparent" stroke="#E5E5E5" strokeWidth="14" />
                    {completedDash > 0 && (
                      <circle
                        cx="64" cy="64" r={r}
                        fill="transparent" stroke="#1769FF" strokeWidth="14"
                        strokeDasharray={`${completedDash} ${circ}`}
                        className="transition-all duration-700"
                      />
                    )}
                    {cancelledDash > 0 && (
                      <circle
                        cx="64" cy="64" r={r}
                        fill="transparent" stroke="#FF3B30" strokeWidth="14"
                        strokeDasharray={`${cancelledDash} ${circ}`}
                        strokeDashoffset={-completedDash}
                        className="transition-all duration-700"
                      />
                    )}
                  </svg>
                </div>

                {data.kpis.totalOrders === 0 ? (
                  <p className="text-xs text-bark/30 text-center font-semibold">No orders yet</p>
                ) : (
                  <div className="space-y-2.5 text-xs font-semibold">
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-forest" />
                        Paid / Completed
                      </div>
                      <span className="text-forest font-bold">{data.kpis.completionRate}%</span>
                    </div>
                    <div className="flex justify-between items-center">
                      <div className="flex items-center gap-1.5">
                        <span className="w-3 h-3 rounded-full bg-terracotta" />
                        Held / Pending
                      </div>
                      <span className="text-terracotta font-bold">
                        {data.kpis.totalOrders > 0
                          ? Math.round((data.kpis.heldOrders / data.kpis.totalOrders) * 1000) / 10
                          : 0}%
                      </span>
                    </div>
                    <div className="pt-3 border-t border-sand/10 flex justify-between text-bark/40">
                      <span>Total orders</span>
                      <span className="font-bold text-forest">{data.kpis.totalOrders}</span>
                    </div>
                  </div>
                )}
              </div>
            </div>
          )}

          {/* ── Tab: Products ── */}
          {tab === "products" && (
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                  <Package className="w-5 h-5 text-olive" /> Best-Selling Items
                </h3>
                <span className="text-[10px] uppercase tracking-wider font-bold text-bark/30">{periodLabel[period]}</span>
              </div>

              {data.topProducts.length === 0 ? (
                <p className="text-sm text-bark/30 text-center py-12 font-semibold">
                  No product sales data in this period
                </p>
              ) : (
                <>
                  {/* Column headers */}
                  <div className="grid grid-cols-12 text-[10px] uppercase tracking-wider text-bark/30 font-bold border-b border-sand/10 pb-2">
                    <span className="col-span-1">#</span>
                    <span className="col-span-5">Item</span>
                    <span className="col-span-3 text-right">Qty Sold</span>
                    <span className="col-span-3 text-right">Revenue</span>
                  </div>

                  <div className="divide-y divide-sand/8">
                    {data.topProducts.map((p, i) => {
                      const maxQty = data.topProducts[0].qty;
                      const barPct = Math.round((p.qty / maxQty) * 100);
                      return (
                        <div key={p.name} className="grid grid-cols-12 py-3 items-center text-xs gap-2">
                          <span className="col-span-1 font-mono text-bark/30 font-bold">
                            {String(i + 1).padStart(2, "0")}
                          </span>
                          <div className="col-span-5 space-y-1">
                            <span className="font-bold text-forest">{p.name}</span>
                            <div className="w-full bg-sand/15 h-1 rounded-full overflow-hidden">
                              <div
                                className="bg-olive h-1 rounded-full transition-all duration-500"
                                style={{ width: `${barPct}%` }}
                              />
                            </div>
                          </div>
                          <span className="col-span-3 text-right font-semibold text-bark/60">
                            {p.qty} <span className="text-bark/30">units</span>
                          </span>
                          <span className="col-span-3 text-right font-bold text-olive">
                            {fmt(p.revenue)}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
            </div>
          )}

          {/* ── Tab: Fulfillment ── */}
          {tab === "fulfillment" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Channel split */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                  <Truck className="w-5 h-5 text-olive" /> Fulfillment Channel
                </h3>

                {totalFulfillment === 0 ? (
                  <p className="text-sm text-bark/30 text-center py-10 font-semibold">No data</p>
                ) : (
                  <div className="space-y-4 pt-2">
                    {[
                      {
                        label: "Online Delivery",
                        count: data.fulfillment.delivery,
                        color: "bg-forest",
                        icon: <Truck className="w-4 h-4" />,
                      },
                      {
                        label: "POS / Walk-in",
                        count: data.fulfillment.pos,
                        color: "bg-olive",
                        icon: <CreditCard className="w-4 h-4" />,
                      },
                    ].map(ch => {
                      const pct = totalFulfillment > 0
                        ? Math.round((ch.count / totalFulfillment) * 100)
                        : 0;
                      return (
                        <div key={ch.label} className="space-y-2">
                          <div className="flex items-center justify-between text-xs font-bold">
                            <div className="flex items-center gap-2 text-forest">
                              {ch.icon} {ch.label}
                            </div>
                            <div className="flex items-center gap-2">
                              <span className="text-bark/40">{ch.count} orders</span>
                              <span className="text-forest">{pct}%</span>
                            </div>
                          </div>
                          <div className="w-full bg-sand/15 h-2 rounded-full overflow-hidden">
                            <div
                              className={`${ch.color} h-2 rounded-full transition-all duration-700`}
                              style={{ width: `${pct}%` }}
                            />
                          </div>
                        </div>
                      );
                    })}

                    <div className="pt-3 border-t border-sand/10 flex justify-between text-xs text-bark/40 font-semibold">
                      <span>Total orders analysed</span>
                      <span className="font-bold text-forest">{totalFulfillment}</span>
                    </div>
                  </div>
                )}
              </div>

              {/* Period summary card */}
              <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
                <h3 className="font-serif text-lg font-semibold text-forest">Period Summary</h3>
                <div className="space-y-3 pt-1">
                  {[
                    { label: "Period", value: periodLabel[period] },
                    { label: "From", value: new Date(data.since).toLocaleDateString("en-NG", { day: "2-digit", month: "long", year: "numeric" }) },
                    { label: "Gross Revenue", value: fmt(data.kpis.totalRevenue) },
                    { label: "Total Orders", value: String(data.kpis.totalOrders) },
                    { label: "Avg Order Value", value: fmt(data.kpis.aov) },
                    { label: "Completion Rate", value: `${data.kpis.completionRate}%` },
                  ].map(row => (
                    <div key={row.label} className="flex justify-between text-xs border-b border-sand/8 pb-2 last:border-0">
                      <span className="text-bark/40 font-semibold">{row.label}</span>
                      <span className="text-forest font-bold">{row.value}</span>
                    </div>
                  ))}
                </div>
              </div>

            </div>
          )}
        </>
      )}

      {/* ── Premium Advanced Analytics Tab ── */}
      {!advancedLoading && tab === "advanced" && (
        <>
          {!isPremium ? (
            /* Premium Gate Lock Screen */
            <div className="backdrop-blur-md bg-cream/40 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.06)] rounded-3xl p-10 text-center max-w-2xl mx-auto my-12 space-y-6 transition-all duration-300 hover:shadow-lg">
              <div className="w-16 h-16 bg-forest/10 rounded-2xl flex items-center justify-center mx-auto text-forest">
                <Sparkles className="w-8 h-8 animate-pulse" />
              </div>
              <h3 className="font-serif text-2xl font-bold text-forest">Unlock Advanced Analytics</h3>
              <p className="text-sm text-bark/60 leading-relaxed max-w-md mx-auto">
                Take command of your business with high-definition reports reserved for premium tier stores.
              </p>
              
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-left max-w-md mx-auto pt-4 text-xs text-bark/80">
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Revenue Trend Indicators</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Peak Operational Hours Map</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Worst-Performing Item Audits</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Profit Margins &amp; COGS Tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Repeat Customer Rate Tracking</span>
                </div>
                <div className="flex items-center gap-2">
                  <CheckCircle2 className="w-4 h-4 text-olive" />
                  <span>Courier &amp; Cashier Speeds</span>
                </div>
              </div>

              <div className="pt-6">
                <button className="bg-forest hover:bg-forest/90 text-cream font-bold text-xs uppercase tracking-wider px-6 py-3.5 rounded-xl shadow-md transition-all cursor-pointer">
                  Upgrade Settings to Premium
                </button>
              </div>
            </div>
          ) : (
            /* Premium Dashboard */
            advancedData && (
              <div className="space-y-6">
                {/* KPI Glass Cards */}
                <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                  {[
                    {
                      label: "Profit Margin",
                      value: `${advancedData.kpis.profitMarginPct}%`,
                      sub: `COGS: ${fmt(advancedData.kpis.totalCOGS)}`,
                      icon: <Percent className="w-5 h-5" />,
                      accent: "text-forest",
                      bg: "bg-forest/5",
                    },
                    {
                      label: "Repeat Customer Rate",
                      value: `${advancedData.kpis.repeatCustomerRate}%`,
                      sub: "Loyalty engagement",
                      icon: <Users className="w-5 h-5" />,
                      accent: "text-olive",
                      bg: "bg-olive/5",
                    },
                    {
                      label: "Average Order Value (AOV)",
                      value: fmt(advancedData.kpis.currentAOV),
                      sub: (
                        <span className="flex items-center gap-0.5">
                          {advancedData.kpis.aovGrowth >= 0 ? (
                            <ArrowUpRight className="w-3 h-3 text-forest inline" />
                          ) : (
                            <ArrowDownRight className="w-3 h-3 text-terracotta inline" />
                          )}
                          <span className={advancedData.kpis.aovGrowth >= 0 ? "text-forest" : "text-terracotta"}>
                            {Math.abs(advancedData.kpis.aovGrowth)}% vs prev period
                          </span>
                        </span>
                      ),
                      icon: <ShoppingBag className="w-5 h-5" />,
                      accent: "text-forest",
                      bg: "bg-forest/5",
                    },
                    {
                      label: "Delivery Fulfill Rate",
                      value: `${advancedData.deliverySummary.completionRate}%`,
                      sub: `Avg Speed: ${advancedData.deliverySummary.avgSpeedMins} mins`,
                      icon: <Truck className="w-5 h-5" />,
                      accent: "text-terracotta",
                      bg: "bg-terracotta/5",
                    },
                  ].map(card => (
                    <div
                      key={card.label}
                      className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] hover:shadow-[0_8px_32px_0_rgba(0,0,0,0.08)] transition-all rounded-3xl p-5 space-y-3"
                    >
                      <div className={`w-9 h-9 rounded-xl ${card.bg} ${card.accent} flex items-center justify-center`}>
                        {card.icon}
                      </div>
                      <div>
                        <p className="text-[10px] uppercase font-bold tracking-wider text-bark/40">{card.label}</p>
                        <p className={`font-serif text-2xl font-bold ${card.accent} leading-tight`}>{card.value}</p>
                        <div className="text-[10px] text-bark/40 font-semibold mt-0.5">{card.sub}</div>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
                  {/* Revenue Growth Trend Comparative */}
                  <div className="lg:col-span-2 backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                    <div className="flex justify-between items-center">
                      <div>
                        <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                          <TrendingUp className="w-5 h-5 text-olive" /> Revenue Performance &amp; Growth
                        </h3>
                        <p className="text-[10px] text-bark/40 font-semibold mt-0.5">Comparing this period with previous equivalent duration</p>
                      </div>
                      <span className={`flex items-center gap-0.5 font-bold text-xs uppercase px-2.5 py-1 rounded-full ${
                        advancedData.kpis.revenueGrowth >= 0 ? "bg-forest/10 text-forest" : "bg-terracotta/10 text-terracotta"
                      }`}>
                        {advancedData.kpis.revenueGrowth >= 0 ? "+" : ""}
                        {advancedData.kpis.revenueGrowth}% growth
                      </span>
                    </div>

                    <div className="pt-4 grid grid-cols-2 gap-4 border-t border-sand/10">
                      <div>
                        <span className="text-[9px] uppercase tracking-wider font-bold text-bark/30">Current Period Revenue</span>
                        <p className="font-serif text-3xl font-bold text-forest mt-0.5">{fmt(advancedData.kpis.currentRevenue)}</p>
                        <span className="text-[10px] text-bark/40">Since {new Date(advancedData.since).toLocaleDateString("en-NG", { day: "2-digit", month: "short", year: "numeric" })}</span>
                      </div>
                      <div>
                        <span className="text-[9px] uppercase tracking-wider font-bold text-bark/30">COGS &amp; Gross Profit</span>
                        <p className="font-serif text-2xl font-bold text-olive mt-1">Profit: {fmt(advancedData.kpis.grossProfit)}</p>
                        <span className="text-[10px] text-bark/40">Total Cost: {fmt(advancedData.kpis.totalCOGS)}</span>
                      </div>
                    </div>
                  </div>

                  {/* Delivery Performance */}
                  <div className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                    <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                      <Truck className="w-5 h-5 text-olive" /> Delivery Log Summary
                    </h3>
                    <div className="space-y-3 pt-2">
                      {[
                        { label: "Total Delivery Bookings", value: advancedData.deliverySummary.total },
                        { label: "Successful Deliveries", value: advancedData.deliverySummary.completed },
                        { label: "Fulfillment Success Rate", value: `${advancedData.deliverySummary.completionRate}%` },
                        { label: "Avg Delivery Fulfillment", value: `${advancedData.deliverySummary.avgSpeedMins} mins` },
                      ].map(r => (
                        <div key={r.label} className="flex justify-between text-xs border-b border-sand/8 pb-2.5 last:border-0 last:pb-0">
                          <span className="text-bark/40 font-semibold">{r.label}</span>
                          <span className="text-forest font-bold">{r.value}</span>
                        </div>
                      ))}
                    </div>
                  </div>
                </div>

                {/* Peak Hours Heatmap Chart */}
                <div className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                  <div className="flex justify-between items-center">
                    <div>
                      <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                        <Clock className="w-5 h-5 text-olive" /> Peak Hours Distribution
                      </h3>
                      <p className="text-[10px] text-bark/40 font-semibold mt-0.5">Order density grouped by hour of the day (0-23)</p>
                    </div>
                  </div>

                  {advancedData.peakHours.every((h: any) => h.orders === 0) ? (
                    <div className="h-40 flex items-center justify-center text-bark/30 text-xs font-semibold">
                      No order timestamp data available
                    </div>
                  ) : (
                    <>
                      <div className="h-32 flex items-end justify-between gap-1 pt-6 border-b border-sand/10">
                        {advancedData.peakHours.map((h: any, i: number) => {
                          const maxOrders = Math.max(...advancedData.peakHours.map((x: any) => x.orders), 1);
                          const pct = Math.max((h.orders / maxOrders) * 100, h.orders > 0 ? 5 : 0);
                          return (
                            <div key={i} className="flex-1 flex flex-col items-center group relative h-full">
                              <div
                                className="w-full bg-forest/20 rounded-t-md hover:bg-forest transition-all cursor-pointer relative"
                                style={{ height: `${pct}%` }}
                              >
                                <div className="absolute -top-14 left-1/2 -translate-x-1/2 bg-bark text-cream text-[9px] font-bold px-2 py-1 rounded shadow-lg opacity-0 group-hover:opacity-100 transition-all whitespace-nowrap z-10 pointer-events-none">
                                  {h.orders} orders<br />
                                  {fmt(h.revenue)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                      </div>
                      <div className="flex justify-between text-[9px] text-bark/30 font-bold px-1 overflow-x-auto">
                        {advancedData.peakHours.map((h: any, i: number) => (
                          <span key={i} className="flex-1 text-center truncate">{String(h.hour).padStart(2, "0")}:00</span>
                        ))}
                      </div>
                    </>
                  )}
                </div>

                {/* Top vs Worst Performing Products */}
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  {/* Top Sellers */}
                  <div className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                    <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                      <Award className="w-5 h-5 text-olive animate-bounce" /> Top Performing Catalog Items
                    </h3>
                    {advancedData.topProducts.length === 0 ? (
                      <p className="text-xs text-bark/30 font-semibold py-8 text-center">No sales records</p>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-12 text-[9px] uppercase tracking-wider font-bold text-bark/30 border-b border-sand/10 pb-2">
                          <span className="col-span-7">Item Name</span>
                          <span className="col-span-2 text-right">Units</span>
                          <span className="col-span-3 text-right">Sales Revenue</span>
                        </div>
                        {advancedData.topProducts.map((p: any, i: number) => (
                          <div key={p.name} className="grid grid-cols-12 text-xs py-1.5 items-center">
                            <span className="col-span-7 font-bold text-forest truncate">#{i + 1} {p.name}</span>
                            <span className="col-span-2 text-right font-mono text-bark/60">{p.qty}</span>
                            <span className="col-span-3 text-right font-bold text-olive">{fmt(p.revenue)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>

                  {/* Worst Sellers / Menu retirement options */}
                  <div className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                    <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-terracotta" /> Worst Performing Items (Slow Movers)
                    </h3>
                    {advancedData.worstProducts.length === 0 ? (
                      <p className="text-xs text-bark/30 font-semibold py-8 text-center">No slow items found</p>
                    ) : (
                      <div className="space-y-3">
                        <div className="grid grid-cols-12 text-[9px] uppercase tracking-wider font-bold text-bark/30 border-b border-sand/10 pb-2">
                          <span className="col-span-7">Item Name</span>
                          <span className="col-span-2 text-right">Units</span>
                          <span className="col-span-3 text-right">Sales Revenue</span>
                        </div>
                        {advancedData.worstProducts.map((p: any, i: number) => (
                          <div key={p.name} className="grid grid-cols-12 text-xs py-1.5 items-center">
                            <span className="col-span-7 font-bold text-terracotta truncate">#{i + 1} {p.name}</span>
                            <span className="col-span-2 text-right font-mono text-bark/60">{p.qty}</span>
                            <span className="col-span-3 text-right font-bold text-bark/80">{fmt(p.revenue)}</span>
                          </div>
                        ))}
                      </div>
                    )}
                  </div>
                </div>

                {/* Cashier performance overview */}
                <div className="backdrop-blur-md bg-cream/30 border border-sand/20 shadow-[0_8px_32px_0_rgba(0,0,0,0.04)] rounded-3xl p-6 space-y-4">
                  <h3 className="font-serif text-lg font-semibold text-forest flex items-center gap-2">
                    <Users className="w-5 h-5 text-olive" /> Staff Checkout Performance
                  </h3>
                  {advancedData.staffSummary.length === 0 ? (
                    <p className="text-xs text-bark/30 font-semibold py-8 text-center">No cashier data tracked</p>
                  ) : (
                    <div className="overflow-x-auto">
                      <table className="w-full text-xs text-left">
                        <thead>
                          <tr className="text-[9px] uppercase font-bold text-bark/30 border-b border-sand/10">
                            <th className="pb-2">Cashier Name</th>
                            <th className="pb-2 text-right">Orders Handled</th>
                            <th className="pb-2 text-right">Sales Volume</th>
                            <th className="pb-2 text-right">Avg Checkout Speed</th>
                            <th className="pb-2 text-right">Tips Collected</th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-sand/8">
                          {advancedData.staffSummary.map((s: any) => (
                            <tr key={s.name} className="hover:bg-sand/5">
                              <td className="py-2.5 font-bold text-forest">{s.name}</td>
                              <td className="py-2.5 text-right font-mono text-bark/60">{s.orders}</td>
                              <td className="py-2.5 text-right font-bold text-olive">{fmt(s.sales)}</td>
                              <td className="py-2.5 text-right font-semibold text-bark/60">{s.avgSpeedMins} mins</td>
                              <td className="py-2.5 text-right font-bold text-olive">{fmt(s.tips)}</td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )
          )}
        </>
      )}

      <Snackbar isOpen={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} autoHideDuration={4000} />
    </div>
  );
}
