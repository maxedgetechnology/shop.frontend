"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "@/lib/currencies";
import {
  Search, RefreshCw, X, Clock,
  Truck, ShoppingBag, Phone, MapPin, Loader2
} from "lucide-react";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
type OrderStatus = "Held" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled";
type OrderType = "Dine-In" | "Delivery" | "Pickup";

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
  status: OrderStatus;
  createdAt: string;
  fulfillmentType?: OrderType;
  customerNote?: string;
  driverId?: string | null;
  driverName?: string;
}

export default function OrdersPage() {
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState("");
  const [selectedOrderId, setSelectedOrderId] = useState<string | null>(null);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [drivers, setDrivers] = useState<any[]>([]);
  const [isPremium, setIsPremium] = useState(false);

  // UI filter tabs mapping:
  // "Pending" in UI corresponds to database status "Held"
  const [activeTab, setActiveTab] = useState<"All" | "Pending" | "Preparing" | "Ready" | "Out For Delivery" | "Completed" | "Cancelled">("All");
  const [activeType, setActiveType] = useState<"All" | OrderType>("All");

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const fetchOrders = async () => {
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl("/orders"), {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to load orders");
      const data = await res.json();
      setOrders(data);
      if (data.length > 0 && !selectedOrderId) {
        setSelectedOrderId(data[0]._id);
      }
    } catch (err: any) {
      triggerToast(err.message || "Could not retrieve orders");
    } finally {
      setLoading(false);
    }
  };

  const fetchDrivers = async () => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl("/staff"), {
        headers: {
          Authorization: `Bearer ${token}`
        }
      });
      if (!res.ok) throw new Error("Failed to load staff");
      const data = await res.json();
      const activeDrivers = data.filter((s: any) => s.role === "Driver" && s.status === "Active");
      setDrivers(activeDrivers);
    } catch (err) {
      console.error(err);
    }
  };

  const handleAssignDriver = async (orderId: string, driverId: string | null) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl(`/orders/${orderId}/driver`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ driverId })
      });
      if (!res.ok) throw new Error("Failed to assign driver");
      triggerToast(driverId ? "Driver assigned successfully." : "Driver unassigned successfully.");
      fetchOrders();
    } catch (err: any) {
      triggerToast(err.message || "Failed to assign driver");
    }
  };

  useEffect(() => {
    fetchOrders();

    const plan = localStorage.getItem("my247_plan") || "Basic";
    const premium = plan === "Premium";
    setIsPremium(premium);
    if (premium) {
      fetchDrivers();
    }

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency") || "NGN";
      setCurrencySymbol(getCurrencySymbol(curr));
      fetchOrders();
      const newPlan = localStorage.getItem("my247_plan") || "Basic";
      const newPremium = newPlan === "Premium";
      setIsPremium(newPremium);
      if (newPremium) {
        fetchDrivers();
      }
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  // Filter Logic
  const filteredOrders = orders.filter(o => {
    const custName = o.customerName || "Online Customer";
    const ordNumStr = `#${o.orderNumber}`;
    const textMatch = custName.toLowerCase().includes(search.toLowerCase()) || ordNumStr.includes(search);

    let tabMatch = true;
    if (activeTab === "Pending") {
      tabMatch = o.status === "Held";
    } else if (activeTab !== "All") {
      tabMatch = o.status === activeTab;
    }

    const typeMatch = activeType === "All" || o.fulfillmentType === activeType;
    return textMatch && tabMatch && typeMatch;
  });

  const selectedOrder = orders.find(o => o._id === selectedOrderId) || filteredOrders[0];

  // ──────── Status Transitions ────────
  const transitionStatus = async (id: string, nextStatus: string) => {
    try {
      const token = localStorage.getItem("jwt_token");
      const res = await fetch(apiUrl(`/orders/${id}/status`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ status: nextStatus })
      });

      if (!res.ok) throw new Error("Failed to update status");

      triggerToast(`Order status updated successfully.`);
      fetchOrders();
    } catch (err: any) {
      triggerToast(err.message || "Failed to update status");
    }
  };

  const getNextStatusLabel = (status: OrderStatus): string => {
    switch (status) {
      case "Held": return "Process Order";
      case "Preparing": return "Mark Ready";
      case "Ready": return "Dispatch / Ship";
      case "Out For Delivery": return "Complete Fulfillment";
      default: return "";
    }
  };

  const getNextStatusVal = (status: OrderStatus): OrderStatus | null => {
    switch (status) {
      case "Held": return "Preparing";
      case "Preparing": return "Ready";
      case "Ready": return "Out For Delivery";
      case "Out For Delivery": return "Completed";
      default: return null;
    }
  };

  const getStatusColor = (status: OrderStatus) => {
    switch (status) {
      case "Held": return "bg-[#FF9F1C]/10 text-[#FF9F1C] border-[#FF9F1C]/25";
      case "Preparing": return "bg-[#1769FF]/10 text-[#1769FF] border-[#1769FF]/25";
      case "Ready": return "bg-indigo-50 text-indigo-600 border-indigo-150";
      case "Out For Delivery": return "bg-purple-50 text-purple-600 border-purple-150";
      case "Completed": return "bg-[#2ECC71]/10 text-[#2ECC71] border-[#2ECC71]/25";
      case "Cancelled": return "bg-[#FF3B30]/10 text-[#FF3B30] border-[#FF3B30]/25";
      default: return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const formatTime = (isoString: string) => {
    try {
      const date = new Date(isoString);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      if (diffMins < 1) return "Just now";
      if (diffMins < 60) return `${diffMins}m ago`;
      const diffHrs = Math.floor(diffMins / 60);
      if (diffHrs < 24) return `${diffHrs}h ago`;
      return date.toLocaleDateString("en-NG", { day: "numeric", month: "short" });
    } catch (_) {
      return "Recently";
    }
  };

  return (
    <div className="p-6 w-full space-y-6 font-sans">

      {/* Top Header */}
      <div className="flex justify-between items-center">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Live Order Desk</h1>
          <p className="text-xs text-bark/50">Manage incoming checkout orders, dispatch shipments, and track product fulfillment & services.</p>
        </div>
        <button
          onClick={() => { triggerToast("Syncing with storefront..."); fetchOrders(); }}
          className="flex items-center gap-1.5 bg-ivory border border-sand/20 hover:bg-sand/10 px-3.5 py-2 rounded-lg text-xs font-bold text-forest cursor-pointer transition-colors"
        >
          <RefreshCw className="w-3.5 h-3.5" /> Check Updates
        </button>
      </div>

      {loading ? (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading live orders feed...</p>
        </div>
      ) : (
        <>
          {/* Filter Tabs Bar */}
          <div className="bg-cream border border-sand/15 rounded-xl p-3 shadow-sm flex flex-col md:flex-row justify-between gap-3">

            {/* Status filters */}
            <div className="flex flex-wrap gap-1.5">
              {(["All", "Pending", "Preparing", "Ready", "Out For Delivery", "Completed", "Cancelled"] as const).map(tab => {
                const count = tab === "All"
                  ? orders.length
                  : tab === "Pending"
                    ? orders.filter(o => o.status === "Held").length
                    : orders.filter(o => o.status === tab).length;

                return (
                  <button
                    key={tab}
                    onClick={() => setActiveTab(tab)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-bold uppercase transition-all cursor-pointer ${activeTab === tab
                        ? "bg-[#1769FF] text-cream shadow-sm"
                        : "text-bark/50 hover:text-[#1769FF]"
                      }`}
                  >
                    {tab === "Preparing" ? "Processing" : tab} <span className="text-[10px] ml-0.5 opacity-60">({count})</span>
                  </button>
                );
              })}
            </div>

            {/* Dine-In / Delivery Toggle */}
            <div className="flex items-center gap-1 bg-ivory rounded-lg p-0.5 border border-sand/10">
              {(["All", "Delivery", "Pickup", "Dine-In"] as const).map(type => (
                <button
                  key={type}
                  onClick={() => setActiveType(type)}
                  className={`px-3 py-1 rounded text-[10px] font-bold uppercase transition-all cursor-pointer ${activeType === type ? "bg-white text-forest shadow-sm" : "text-bark/40 hover:text-forest"
                    }`}
                >
                  {type === "Dine-In" ? "In-Store / Service" : type}
                </button>
              ))}
            </div>

          </div>

          {/* Main Split Layout */}
          <div className="grid grid-cols-1 lg:grid-cols-5 gap-6 items-start">

            {/* Left Col: Order list cards (2 Cols) */}
            <div className="lg:col-span-2 space-y-3 max-h-[650px] overflow-y-auto pr-1">

              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
                <input
                  value={search}
                  onChange={e => setSearch(e.target.value)}
                  placeholder="Search by customer name or ID..."
                  className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs"
                />
              </div>

              {filteredOrders.map(o => (
                <button
                  key={o._id}
                  onClick={() => setSelectedOrderId(o._id)}
                  className={`w-full text-left bg-cream border rounded-xl p-4 shadow-sm hover:shadow transition-all flex flex-col gap-2 relative cursor-pointer overflow-hidden ${selectedOrderId === o._id ? "border-[#1769FF] bg-[#1769FF]/5" : "border-sand/12"
                    }`}
                >
                  {selectedOrderId === o._id && (
                    <div className="w-1 bg-[#1769FF] absolute left-0 top-0 bottom-0 rounded-r" />
                  )}
                  <div className="flex justify-between items-center w-full">
                    <span className="font-mono text-xs font-bold text-forest">#{o.orderNumber}</span>
                    <span className={`text-[9px] font-bold uppercase border px-2 py-0.5 rounded-md ${getStatusColor(o.status)}`}>
                      {o.status === "Held" ? "Pending" : o.status === "Preparing" ? "Processing" : o.status}
                    </span>
                  </div>

                  <div>
                    <p className="text-xs font-bold text-forest">{o.customerName || "Online Customer"}</p>
                    <p className="text-[10px] text-bark/50 mt-0.5 line-clamp-1">
                      {o.items.map(i => `${i.qty}x ${i.name}`).join(", ")}
                    </p>
                  </div>

                  <div className="flex justify-between items-center border-t border-sand/5 pt-2 mt-1 text-[10px] font-bold text-bark/40">
                    <span className="flex items-center gap-0.5"><Clock className="w-3.5 h-3.5" /> {formatTime(o.createdAt)}</span>
                    <span className="font-serif text-sm font-bold text-forest">{currencySymbol}{o.total.toFixed(2)}</span>
                  </div>
                </button>
              ))}

              {filteredOrders.length === 0 && (
                <div className="text-center py-16 text-bark/40 bg-cream rounded-xl border border-dashed border-sand/30">
                  No orders found matching filters.
                </div>
              )}
            </div>

            {/* Right Col: Details Inspector View (3 Cols) */}
            <div className="lg:col-span-3">
              {selectedOrder ? (
                <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-5 text-bark">

                  {/* Top Banner details */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-3 border-b border-sand/10 pb-4">
                    <div>
                      <h2 className="font-serif text-lg font-bold text-forest flex items-center gap-2">
                        Order Details <span className="font-mono font-normal text-xs text-bark/45">#{selectedOrder.orderNumber}</span>
                      </h2>
                      <p className="text-[10px] text-bark/50 font-semibold uppercase mt-0.5 tracking-wider">
                        Fulfillment: <strong className="text-olive">{selectedOrder.fulfillmentType === "Dine-In" ? "In-Store / Service" : (selectedOrder.fulfillmentType || "Delivery")}</strong>
                      </p>
                    </div>

                    <div className="flex gap-2 shrink-0">
                      {getNextStatusVal(selectedOrder.status) && (
                        <button
                          onClick={() => transitionStatus(selectedOrder._id, getNextStatusVal(selectedOrder.status)!)}
                          className="bg-[#1769FF] hover:bg-[#0F57E5] text-cream text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors shadow-sm"
                        >
                          {getNextStatusLabel(selectedOrder.status)}
                        </button>
                      )}
                      {selectedOrder.status !== "Completed" && selectedOrder.status !== "Cancelled" && (
                        <button
                          onClick={() => transitionStatus(selectedOrder._id, "Cancelled")}
                          className="bg-rose-100 hover:bg-rose-200 text-rose-800 border border-rose-200 text-[10px] font-bold uppercase tracking-wider px-3.5 py-1.5 rounded-lg cursor-pointer transition-colors"
                        >
                          Cancel Order
                        </button>
                      )}
                    </div>
                  </div>

                  {/* Cancelled Banner or Progress Tracker */}
                  {selectedOrder.status === "Cancelled" ? (
                    <div className="bg-rose-50 text-[#FF3B30] border border-[#FF3B30]/15 rounded-xl p-3 flex items-center gap-2 text-xs font-semibold">
                      <span className="w-2 h-2 rounded-full bg-[#FF3B30] animate-pulse" />
                      This order has been cancelled. No further actions can be performed.
                    </div>
                  ) : (
                    <div className="flex items-center justify-between px-3 py-3 bg-ivory/50 rounded-xl border border-sand/8 text-[9px] font-bold text-bark/40">
                      {[
                        { key: "Held", label: "Pending" },
                        { key: "Preparing", label: "Processing" },
                        { key: "Ready", label: "Ready" },
                        { key: "Out For Delivery", label: "Shipped" },
                        { key: "Completed", label: "Complete" },
                      ].map((step, idx, arr) => {
                        const statuses = ["Held", "Preparing", "Ready", "Out For Delivery", "Completed"];
                        const currentIdx = statuses.indexOf(selectedOrder.status);
                        const stepIdx = idx;
                        const isDone = stepIdx < currentIdx;
                        const isCurrent = stepIdx === currentIdx;

                        return (
                          <React.Fragment key={step.key}>
                            <div className="flex flex-col items-center gap-1 shrink-0">
                              <div className={`w-5 h-5 rounded-full flex items-center justify-center border font-bold text-[9px] transition-all ${isDone ? "bg-[#2ECC71] border-[#2ECC71] text-white" :
                                  isCurrent ? "bg-[#1769FF] border-[#1769FF] text-white" :
                                    "bg-white border-sand/30 text-bark/30"
                                }`}>
                                {isDone ? "✓" : idx + 1}
                              </div>
                              <span className={isCurrent ? "text-forest font-extrabold" : "font-semibold"}>{step.label}</span>
                            </div>
                            {idx < arr.length - 1 && (
                              <div className={`h-0.5 flex-1 mx-1 transition-all ${stepIdx < currentIdx ? "bg-[#2ECC71]" : "bg-sand/15"}`} />
                            )}
                          </React.Fragment>
                        );
                      })}
                    </div>
                  )}

                  {/* Grid with customer details */}
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4 text-xs">
                    <div className="space-y-2">
                      <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Customer Contact</p>
                      <div className="space-y-1 text-bark/70 font-semibold">
                        <p className="text-forest text-sm font-bold">{selectedOrder.customerName || "Online Customer"}</p>
                        {selectedOrder.customerPhone && (
                          <div className="flex items-center gap-1.5"><Phone className="w-3.5 h-3.5 text-bark/30" /> {selectedOrder.customerPhone}</div>
                        )}
                        {selectedOrder.customerEmail && (
                          <div className="text-[10px] text-bark/40 font-mono mt-0.5">{selectedOrder.customerEmail}</div>
                        )}
                      </div>
                    </div>

                    {selectedOrder.deliveryAddress && (
                      <div className="space-y-2">
                        <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Fulfillment Address</p>
                        <div className="flex items-start gap-1.5 text-bark/70 font-semibold">
                          <MapPin className="w-4 h-4 text-bark/30 shrink-0 mt-0.5" />
                          <span>{selectedOrder.deliveryAddress}</span>
                        </div>
                      </div>
                    )}
                  </div>

                  {/* Rider Assignment (Premium Only) */}
                  {isPremium && selectedOrder.fulfillmentType === "Delivery" && (
                    <div className="bg-sand/5 border border-sand/20 rounded-xl p-3.5 space-y-3 font-sans text-xs">
                      <div className="flex items-center justify-between">
                        <span className="font-bold text-forest uppercase tracking-wider text-[9px] flex items-center gap-1.5">
                          <Truck className="w-3.5 h-3.5 text-olive" /> Rider Assignment
                        </span>
                        {selectedOrder.driverName ? (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-olive/10 text-olive">
                            Assigned: {selectedOrder.driverName}
                          </span>
                        ) : (
                          <span className="px-2 py-0.5 rounded-full text-[9px] font-bold bg-amber-500/10 text-amber-600">
                            Unassigned
                          </span>
                        )}
                      </div>

                      <div className="flex gap-2">
                        <select
                          value={selectedOrder.driverId || ""}
                          onChange={(e) => handleAssignDriver(selectedOrder._id, e.target.value || null)}
                          className="flex-1 bg-white border border-sand/15 rounded-lg px-2.5 py-2 text-xs font-semibold outline-none focus:border-olive"
                        >
                          <option value="">-- Select Rider / Driver --</option>
                          {drivers.map(d => (
                            <option key={d._id} value={d._id}>{d.name} ({d.vehicle || 'No vehicle'})</option>
                          ))}
                        </select>
                        {selectedOrder.driverId && (
                          <button
                            onClick={() => handleAssignDriver(selectedOrder._id, null)}
                            className="px-3 py-2 bg-rose-100 hover:bg-rose-200 text-rose-800 rounded-lg text-xs font-bold transition-all"
                          >
                            Remove
                          </button>
                        )}
                      </div>
                    </div>
                  )}

                  {/* Items Breakdown Table */}
                  <div className="space-y-2">
                    <p className="text-[9px] font-bold text-bark/40 uppercase tracking-wider">Order Items</p>
                    <div className="bg-ivory/50 border border-sand/10 rounded-xl p-3 space-y-2">
                      {selectedOrder.items.map((item, i) => (
                        <div key={i} className="flex justify-between items-center text-xs text-bark/70 font-semibold">
                          <div className="flex gap-2">
                            <span className="text-forest font-bold">{item.qty}x</span>
                            <span>{item.name}</span>
                          </div>
                          <span className="text-forest font-bold">{currencySymbol}{(item.qty * item.price).toFixed(2)}</span>
                        </div>
                      ))}
                    </div>
                  </div>

                  {/* Notes */}
                  {selectedOrder.customerNote && (
                    <div className="bg-amber-50 rounded-xl p-3 border border-amber-200/50 space-y-1">
                      <p className="text-[9px] font-bold text-amber-800 uppercase tracking-wider flex items-center gap-1">
                        ⚠️ Customer Notes
                      </p>
                      <p className="text-xs text-amber-700 font-semibold">{selectedOrder.customerNote}</p>
                    </div>
                  )}

                  {/* Payment Summary */}
                  <div className="border-t border-sand/10 pt-4 space-y-2">
                    <div className="flex justify-between text-xs text-bark/50 font-semibold">
                      <span>Subtotal</span>
                      <span>{currencySymbol}{selectedOrder.subtotal.toFixed(2)}</span>
                    </div>

                    <div className="flex justify-between items-center border-t border-sand/5 pt-2 text-sm font-serif">
                      <div className="flex items-center gap-1.5 font-sans text-xs">
                        <span className="text-[10px] uppercase font-bold text-bark/40">Mode:</span>
                        <span className="px-2 py-0.5 rounded text-[9px] font-bold uppercase tracking-wider bg-forest/10 text-forest">
                          {selectedOrder.paymentMethod || "Pay on Delivery"}
                        </span>
                      </div>
                      <div className="flex gap-1 items-baseline font-bold text-forest">
                        <span className="text-xs font-sans">Total</span>
                        <span>{currencySymbol}{selectedOrder.total.toFixed(2)}</span>
                      </div>
                    </div>
                  </div>

                </div>
              ) : (
                <div className="text-center py-20 text-bark/40 bg-cream rounded-2xl border border-sand/12">
                  <ShoppingBag className="w-12 h-12 mx-auto mb-2 opacity-20" />
                  <p className="text-xs font-semibold">Select an order card to inspect live details.</p>
                </div>
              )}
            </div>

          </div>
        </>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
