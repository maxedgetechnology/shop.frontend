"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { Accordion, AccordionItem, AccordionTrigger, AccordionContent } from "@/components/ui/Accordion";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";
import { Switch } from "@/components/ui/Switch";
import GalleryManager from "@/components/dashboard/GalleryManager";
import { Save, Clock, MapPin, Phone, Mail, CreditCard, Truck, Bell, User, Loader2, ShoppingBag, MessageCircle, Film } from "lucide-react";
import { CURRENCIES } from "@/lib/currencies";

export default function SettingsPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Form states
  const [businessName, setBusinessName] = useState("");
  const [email, setEmail] = useState("");
  const [phone, setPhone] = useState("");
  const [address, setAddress] = useState("");
  const [currency, setCurrency] = useState("NGN");
  const [hours, setHours] = useState({ open: "09:00", close: "22:00" });
  const [bank, setBank] = useState("");
  const [accountNo, setAccountNo] = useState("");
  const [sortCode, setSortCode] = useState("");
  const [deliveryRadius, setDeliveryRadius] = useState("5");
  const [deliveryFee, setDeliveryFee] = useState("2.50");
  const [notifications, setNotifications] = useState({ email: true, sms: false, push: true });
  const [plan, setPlan] = useState("Starter");
  const [showPrices, setShowPrices] = useState(true);
  const [chatToBuyPhone, setChatToBuyPhone] = useState("");

  // Domain states
  const [websiteConfig, setWebsiteConfig] = useState<any>(null);
  const [slug, setSlug] = useState("");
  const [customDomain, setCustomDomain] = useState("");
  const [dnsStatus, setDnsStatus] = useState<"verified" | "pending" | "unchecked">("unchecked");
  const [dnsError, setDnsError] = useState("");
  const [verifyingDns, setVerifyingDns] = useState(false);

  // Toast feedback
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Fetch Settings
  const fetchSettings = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/settings"), { headers });
      if (!res.ok) throw new Error("Failed to load settings");
      const data = await res.json();

      setBusinessName(data.businessName || "");
      setEmail(data.email || "");
      setPhone(data.phone || "");
      setAddress(data.address || "");
      setCurrency(data.currency || "NGN");
      setHours({ open: data.openTime || "09:00", close: data.closeTime || "22:00" });
      setBank(data.bankName || "");
      setAccountNo(data.accountNo || "");
      setSortCode(data.sortCode || data.bankTransfer?.sortCode || "");
      setDeliveryRadius((data.deliveryRadius ?? 5).toString());
      setDeliveryFee((data.deliveryFee ?? 2.50).toString());
      setNotifications({
        email: data.notifyEmail ?? true,
        sms: data.notifySms ?? false,
        push: data.notifyPush ?? true,
      });
      setPlan(data.plan || "Starter");
      setShowPrices(data.showPrices !== false);
      setChatToBuyPhone(data.chatToBuyPhone || "");

      // Fetch website config
      const webRes = await fetch(apiUrl("/website"), { headers });
      if (webRes.ok) {
        const webData = await webRes.json();
        setWebsiteConfig(webData);
        setSlug(webData.slug || "");
        setCustomDomain(webData.customDomain || "");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error fetching settings");
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyDns = async () => {
    if (!customDomain) {
      triggerToast("Please enter a custom domain first.");
      return;
    }
    setVerifyingDns(true);
    setDnsError("");
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/website/verify-dns?domain=${encodeURIComponent(customDomain)}`), { headers });
      if (!res.ok) throw new Error("DNS check failed");
      const data = await res.json();
      if (data.verified) {
        setDnsStatus("verified");
        triggerToast("DNS configuration verified successfully!");
      } else {
        setDnsStatus("pending");
        setDnsError(data.error || "Verification failed. Please check record configurations.");
        triggerToast("DNS verification pending.");
      }
    } catch (err: any) {
      setDnsStatus("pending");
      setDnsError(err.message || "An error occurred during DNS verification.");
      triggerToast("DNS check failed.");
    } finally {
      setVerifyingDns(false);
    }
  };

  useEffect(() => {
    fetchSettings();
  }, []);

  // Save Settings
  const saveAll = async () => {
    setSaving(true);
    try {
      const headers = getHeaders();
      const payload = {
        businessName,
        email,
        phone,
        address,
        currency,
        hasSetCurrency: true,
        openTime: hours.open,
        closeTime: hours.close,
        bankName: bank,
        accountNo,
        sortCode,
        deliveryRadius: parseFloat(deliveryRadius) || 0,
        deliveryFee: parseFloat(deliveryFee) || 0,
        notifyEmail: notifications.email,
        notifySms: notifications.sms,
        notifyPush: notifications.push,
        showPrices,
        chatToBuyPhone,
      };

      const res = await fetch(apiUrl("/settings"), {
        method: "PUT",
        headers,
        body: JSON.stringify(payload),
      });
      if (!res.ok) throw new Error("Failed to save settings");

      // Update website config
      const webPayload = {
        slug,
        customDomain,
      };
      const webRes = await fetch(apiUrl("/website"), {
        method: "PUT",
        headers,
        body: JSON.stringify(webPayload),
      });
      if (webRes.ok) {
        const webData = await webRes.json();
        setWebsiteConfig(webData);
        setSlug(webData.slug || "");
        setCustomDomain(webData.customDomain || "");
      } else {
        throw new Error("Failed to save website domain configuration");
      }
      triggerToast("Settings saved successfully.");
    } catch (err: any) {
      triggerToast(err.message || "Error saving settings");
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="p-6 w-full space-y-8">
      <h1 className="font-serif text-2xl font-semibold text-forest">Dashboard Settings</h1>

      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading settings...</p>
        </div>
      )}

      {!loading && (
        <Accordion type="multiple" className="space-y-3">
          {/* Business Information */}
          <AccordionItem value="business">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Business Information</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Business Name" value={businessName} onChange={e => setBusinessName(e.target.value)} disabled={saving} />
              <TextField label="Business Email" type="email" value={email} onChange={e => setEmail(e.target.value)} disabled={saving} />
              <TextField label="Business Phone" value={phone} onChange={e => setPhone(e.target.value)} disabled={saving} />
              <TextField label="Address" value={address} onChange={e => setAddress(e.target.value)} disabled={saving} />
              <div className="w-full flex flex-col gap-1.5">
                <label className="text-xs font-semibold text-bark/60">Store Currency</label>
                <select
                  value={currency}
                  onChange={e => {
                    setCurrency(e.target.value);
                    localStorage.setItem("my247_currency", e.target.value);
                    window.dispatchEvent(new Event("my247_state_update"));
                  }}
                  disabled={saving}
                  className="w-full bg-ivory rounded-lg border border-sand/20 px-3 py-2.5 text-sm text-forest focus:border-olive focus:ring-1 focus:ring-olive/20 outline-none cursor-pointer"
                >
                  {CURRENCIES.map(c => (
                    <option key={c.code} value={c.code}>
                      {c.code} - {c.name} ({c.symbol})
                    </option>
                  ))}
                </select>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Storefront Catalog & Pricing Display */}
          <AccordionItem value="catalog">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Storefront Pricing & Ordering Mode</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-5">
              <div className="bg-cream/50 border border-sand/20 rounded-xl p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="space-y-1">
                    <h4 className="text-sm font-bold text-forest flex items-center gap-2">
                      <ShoppingBag className="w-4 h-4 text-olive" />
                      Show Product Prices on Storefront
                    </h4>
                    <p className="text-xs text-bark/70 leading-relaxed max-w-xl">
                      {showPrices
                        ? "Prices are publicly visible. Shoppers can browse with prices, add items to their cart, and checkout online."
                        : "Prices are hidden. Products display 'Chat for Price' with a 'Chat to Buy' button directing shoppers straight to your WhatsApp."}
                    </p>
                  </div>
                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-xs font-semibold text-bark/60">
                      {showPrices ? "Prices Visible" : "Chat to Buy"}
                    </span>
                    <Switch
                      checked={showPrices}
                      onChange={(val) => setShowPrices(val)}
                      disabled={saving}
                    />
                  </div>
                </div>

                {/* Status Indicator Banner */}
                <div
                  className={`flex items-center gap-3 px-3.5 py-2.5 rounded-lg text-xs font-semibold transition-all ${
                    showPrices
                      ? "bg-olive/10 text-olive border border-olive/20"
                      : "bg-terracotta/10 text-terracotta border border-terracotta/20"
                  }`}
                >
                  {showPrices ? (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-olive animate-pulse shrink-0" />
                      <span>Online Store Mode: Product prices are visible and customers can add items to cart and checkout online.</span>
                    </>
                  ) : (
                    <>
                      <span className="w-2.5 h-2.5 rounded-full bg-terracotta shrink-0" />
                      <span>Chat to Buy Mode: Product prices are hidden. Customers will click &quot;Chat to Buy 💬&quot; to inquire and purchase on WhatsApp.</span>
                    </>
                  )}
                </div>

                {/* WhatsApp Direct Inquiry Phone */}
                <div className="pt-3 border-t border-sand/15">
                  <TextField
                    label="WhatsApp Inquiry Phone Number (Optional)"
                    value={chatToBuyPhone}
                    onChange={(e) => setChatToBuyPhone(e.target.value)}
                    placeholder={phone || "e.g. +234 801 234 5678 or +44 7123 456789"}
                    disabled={saving}
                    helperText={
                      phone
                        ? `Leave empty to use your default business phone (${phone}). Please include country code for WhatsApp.`
                        : "Enter your phone number with country code (e.g. +234... or +44...) where customers will message you on WhatsApp."
                    }
                  />
                </div>
              </div>
            </AccordionContent>
          </AccordionItem>

          {/* Business Hours */}
          <AccordionItem value="hours">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Business Hours</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4 flex gap-4">
              <TextField label="Open Time" type="time" value={hours.open} onChange={e => setHours({ ...hours, open: e.target.value })} disabled={saving} />
              <TextField label="Close Time" type="time" value={hours.close} onChange={e => setHours({ ...hours, close: e.target.value })} disabled={saving} />
            </AccordionContent>
          </AccordionItem>

          {/* Payment Settings */}
          <AccordionItem value="payment">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Payment Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Bank Name" value={bank} onChange={e => setBank(e.target.value)} disabled={saving} />
              <TextField label="Account Number" value={accountNo} onChange={e => setAccountNo(e.target.value)} disabled={saving} />
              <TextField label="Sort Code" value={sortCode} onChange={e => setSortCode(e.target.value)} disabled={saving} placeholder="e.g. 12-34-56" />
            </AccordionContent>
          </AccordionItem>

          {/* Delivery Settings */}
          <AccordionItem value="delivery">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Delivery Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Delivery Radius (km)" type="number" value={deliveryRadius} onChange={e => setDeliveryRadius(e.target.value)} disabled={saving} />
              <TextField label="Delivery Fee (₦)" type="number" value={deliveryFee} onChange={e => setDeliveryFee(e.target.value)} disabled={saving} />
            </AccordionContent>
          </AccordionItem>

          {/* Notification Settings */}
          <AccordionItem value="notifications">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Notification Settings</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer">
                <input type="checkbox" checked={notifications.email} onChange={e => setNotifications({ ...notifications, email: e.target.checked })} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest" /> Email Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer">
                <input type="checkbox" checked={notifications.sms} onChange={e => setNotifications({ ...notifications, sms: e.target.checked })} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest" /> SMS Alerts
              </label>
              <label className="flex items-center gap-2 text-sm text-bark/70 cursor-pointer">
                <input type="checkbox" checked={notifications.push} onChange={e => setNotifications({ ...notifications, push: e.target.checked })} disabled={saving} className="form-checkbox h-4 w-4 text-forest rounded accent-forest" /> Push Notifications
              </label>
            </AccordionContent>
          </AccordionItem>

          {/* Subscription & Billing */}
          <AccordionItem value="billing">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Subscription & Billing</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-4">
              <TextField label="Current Plan" value={plan} disabled />
              <Button
                variant="outlined"
                size="sm"
                startIcon={<CreditCard className="w-4 h-4" />}
                onClick={() => window.dispatchEvent(new Event("my247_open_subscription"))}
              >
                Upgrade Plan
              </Button>
            </AccordionContent>
          </AccordionItem>

          {/* Storefront Video Gallery */}
          <AccordionItem value="gallery">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium flex items-center justify-between">
              <span className="flex items-center gap-2">
                <Film className="w-4 h-4 text-forest" />
                Storefront Video Gallery & Reels
              </span>
            </AccordionTrigger>
            <AccordionContent className="pt-4">
              <GalleryManager storeSlug={slug} />
            </AccordionContent>
          </AccordionItem>

          {/* Domain & URL Management */}
          <AccordionItem value="domains">
            <AccordionTrigger className="bg-ivory rounded-lg px-4 py-2 text-forest font-medium">Domain & URL Management</AccordionTrigger>
            <AccordionContent className="pt-4 space-y-5">
              <div className="space-y-4">
                <div>
                  <TextField 
                    label="Storefront URL Slug" 
                    value={slug} 
                    onChange={e => setSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ''))} 
                    disabled={saving}
                    helperText="URL-friendly identifier. Must contain only lowercase letters, numbers, and hyphens."
                  />
                  {slug && (
                    <div className="mt-2 text-xs text-bark/60 font-semibold flex items-center gap-1.5 bg-cream px-3 py-2 rounded-lg border border-sand/10">
                      <span>Your store is available at:</span>
                      <a 
                        href={`/${slug}`}
                        target="_blank" 
                        rel="noopener noreferrer"
                        className="text-forest hover:underline font-bold"
                      >
                        {typeof window !== "undefined" ? `${window.location.origin}/${slug}` : `/${slug}`}
                      </a>
                    </div>
                  )}
                </div>

                <div className="border-t border-sand/10 pt-4">
                  <TextField 
                    label="Custom Primary Domain" 
                    value={customDomain} 
                    onChange={e => setCustomDomain(e.target.value)} 
                    placeholder="e.g. tejustreetfood.com"
                    disabled={saving}
                    helperText="Point your own domain to your storefront page."
                  />
                </div>

                {customDomain && (
                  <div className="bg-cream border border-sand/20 rounded-xl p-4 space-y-4">
                    <div className="flex items-center justify-between">
                      <h4 className="text-xs font-bold text-forest uppercase tracking-wider">DNS Settings</h4>
                      <div className="flex items-center gap-2">
                        {dnsStatus === "verified" && (
                          <span className="bg-forest/10 text-forest text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            ✓ Verified
                          </span>
                        )}
                        {dnsStatus === "pending" && (
                          <span className="bg-terracotta/10 text-terracotta text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            ⚠ DNS Pending
                          </span>
                        )}
                        {dnsStatus === "unchecked" && (
                          <span className="bg-bark/10 text-bark/60 text-[10px] font-bold px-2.5 py-1 rounded-full flex items-center gap-1">
                            Unchecked
                          </span>
                        )}
                        <Button 
                          type="button"
                          variant="outlined" 
                          size="xs"
                          onClick={handleVerifyDns}
                          disabled={verifyingDns || saving}
                          startIcon={verifyingDns ? <Loader2 className="w-3 h-3 animate-spin" /> : undefined}
                        >
                          {verifyingDns ? "Verifying..." : "Verify DNS"}
                        </Button>
                      </div>
                    </div>

                    {dnsError && (
                      <p className="text-[11px] text-terracotta bg-terracotta/5 border border-terracotta/15 rounded-lg p-2.5 font-medium leading-relaxed">
                        {dnsError}
                      </p>
                    )}

                    <div className="text-[11px] text-bark/70 space-y-2 leading-relaxed">
                      <p>To connect your domain, please log in to your domain registrar and add one of the following records:</p>
                      <div className="overflow-x-auto">
                        <table className="w-full text-left border-collapse text-[10px] font-semibold text-forest">
                          <thead>
                            <tr className="border-b border-sand/20 text-bark/40 uppercase tracking-wider">
                              <th className="py-2">Type</th>
                              <th className="py-2">Host/Name</th>
                              <th className="py-2">Value/Target</th>
                            </tr>
                          </thead>
                          <tbody>
                            <tr className="border-b border-sand/10">
                              <td className="py-2.5">CNAME</td>
                              <td className="py-2.5">www (or @)</td>
                              <td className="py-2.5 font-mono">my247.shop</td>
                            </tr>
                            <tr className="border-b border-sand/10">
                              <td className="py-2.5">A</td>
                              <td className="py-2.5">@</td>
                              <td className="py-2.5 font-mono">216.24.57.15</td>
                            </tr>
                            <tr>
                              <td className="py-2.5">A</td>
                              <td className="py-2.5">@</td>
                              <td className="py-2.5 font-mono">216.24.57.7</td>
                            </tr>
                          </tbody>
                        </table>
                      </div>
                    </div>
                  </div>
                )}
              </div>
            </AccordionContent>
          </AccordionItem>
        </Accordion>
      )}

      {!loading && (
        <div className="flex justify-end pt-4">
          <Button
            variant="contained"
            size="md"
            startIcon={saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Save className="w-4 h-4" />}
            onClick={saveAll}
            disabled={saving}
          >
            {saving ? "Saving Settings..." : "Save All Settings"}
          </Button>
        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
