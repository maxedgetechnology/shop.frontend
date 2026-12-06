"use client";

import React, { useState } from "react";
import { useRouter } from "next/navigation";
import {
  Check, MapPin, Phone, Landmark, Truck, Copy, ShoppingBag, X, Star,
  Minus, Plus, ArrowLeft, User, Lock, Mail, MessageSquare, Trash2, Home, Briefcase, Building
} from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import AddressAutocompleteInput from "../../../components/AddressAutocompleteInput";
import GoogleLoginButton from "../../../components/GoogleLoginButton";

export default function StorefrontCheckoutPage() {
  const router = useRouter();
  const {
    slug,
    config,
    paymentSettings,
    cart,
    addToCart,
    removeFromCart,
    customer,
    deliveryAddress,
    setDeliveryAddress,
    deliveryPhone,
    setDeliveryPhone,
    deliveryNote,
    setDeliveryNote,
    paymentMethod,
    setPaymentMethod,
    copiedBank,
    setCopiedBank,
    checkoutLoading,
    orderPlacedNum,
    setOrderPlacedNum,
    handleCheckoutSubmit,
    cartTotal,
    finalTotal,
    deliveryFee,
    totalDiscount,
    appliedCoupon,
    couponCode,
    setCouponCode,
    couponError,
    couponSuccess,
    handleApplyCoupon,
    handleRemoveCoupon,
    maxAutoDiscount,
    bestAutoPromo,
    couponDiscount,
    STANDARD_DELIVERY_FEE,
    hasFreeDelivery,
    currencySymbol,

    // Auth inputs and handlers
    authMode,
    setAuthMode,
    authName,
    setAuthName,
    authEmail,
    setAuthEmail,
    authPassword,
    setAuthPassword,
    authPhone,
    setAuthPhone,
    authAddress,
    setAuthAddress,
    authDob,
    setAuthDob,
    authError,
    authLoading,
    handleAuthSubmit,
    handleGoogleLogin,
    savedAddresses,
    selectedAddressId,
    setSelectedAddressId,
    deleteSavedAddress,
    setDefaultAddress,
    selectedTheme,
  } = useStorefront();

  // If order is placed successfully
  if (orderPlacedNum !== null) {
    return (
      <div className="py-20 max-w-md mx-auto px-6 text-center space-y-8">
        <div
          style={{ backgroundColor: `${selectedTheme.accent}15`, borderColor: selectedTheme.accent }}
          className="w-24 h-24 rounded-full flex items-center justify-center mx-auto border-2 text-green-600 shadow-md animate-bounce"
        >
          <Check className="w-12 h-12" style={{ color: selectedTheme.accent }} />
        </div>

        <div className="space-y-3">
          <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl font-bold">
            Order Confirmed!
          </h1>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm">
            Thank you for dining with us. Your order <span className="font-mono font-bold text-[#1A3B32]">#{orderPlacedNum}</span> is being prepared and will be delivered shortly.
          </p>
        </div>

        <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="rounded-3xl p-6 border text-left space-y-3 shadow-xs">
          <div className="flex justify-between text-xs">
            <span style={{ color: selectedTheme.textMuted }}>Estimated Time:</span>
            <span className="font-bold" style={{ color: selectedTheme.textForest }}>25 - 35 mins</span>
          </div>
          <div className="flex justify-between text-xs">
            <span style={{ color: selectedTheme.textMuted }}>Payment Mode:</span>
            <span className="font-bold" style={{ color: selectedTheme.textForest }}>{paymentMethod}</span>
          </div>
          <div className="flex justify-between text-xs pt-2 border-t border-dashed" style={{ borderColor: selectedTheme.border }}>
            <span style={{ color: selectedTheme.textMuted }}>Fulfillment:</span>
            <span className="font-bold" style={{ color: selectedTheme.textForest }}>Contactless Delivery</span>
          </div>
        </div>

        <button
          onClick={() => {
            setOrderPlacedNum(null);
            router.push(`/${slug}/products`);
          }}
          style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
          className="w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer"
        >
          Explore More Products 🛍️
        </button>
      </div>
    );
  }

  // If cart is empty
  if (cart.length === 0) {
    return (
      <div className="py-24 max-w-lg mx-auto px-6 text-center space-y-6">
        <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="w-16 h-16 rounded-full flex items-center justify-center mx-auto shadow-sm">
          <ShoppingBag className="w-8 h-8" />
        </div>
        <div className="space-y-2">
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl font-bold">Your Cart is Empty</h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-xs max-w-sm mx-auto leading-relaxed">
            Please add gourmet selections to your order cart before proceeding to the checkout portal.
          </p>
        </div>
        <button
          onClick={() => router.push(`/${slug}/products`)}
          style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
          className="px-8 py-3.5 rounded-full font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer inline-flex items-center gap-2"
        >
          <ArrowLeft className="w-4 h-4" /> Go to Product Catalog
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 sm:px-6 md:px-16 py-8 sm:py-12 space-y-6 sm:space-y-8">
      {/* Back navigation */}
      <button
        onClick={() => router.push(`/${slug}/products`)}
        style={{ color: selectedTheme.textForest }}
        className="inline-flex items-center gap-2 text-xs font-bold hover:opacity-75 transition-opacity cursor-pointer"
      >
        <ArrowLeft className="w-4 h-4" /> Back to catalog
      </button>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 lg:gap-12 items-start">
        {/* Left Column: Form Details or Auth */}
        <div className="lg:col-span-3 space-y-6 sm:space-y-8">
          {!customer ? (
            <div
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="border rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-sm space-y-6"
            >
              {/* Checkout Mode Tabs */}
              <div className="flex border-b text-xs font-bold mb-4" style={{ borderColor: selectedTheme.border }}>
                <button
                  type="button"
                  onClick={() => { setAuthMode("login"); setPaymentMethod("Pay on Delivery"); }}
                  className="flex-1 pb-3 text-center border-b-2 transition-all cursor-pointer"
                  style={{
                    borderColor: authMode === "login" ? selectedTheme.accent : "transparent",
                    color: authMode === "login" ? selectedTheme.textForest : selectedTheme.textMuted
                  }}
                >
                  Log In
                </button>
                <button
                  type="button"
                  onClick={() => { setAuthMode("signup"); setPaymentMethod("Pay on Delivery"); }}
                  className="flex-1 pb-3 text-center border-b-2 transition-all cursor-pointer"
                  style={{
                    borderColor: authMode === "signup" ? selectedTheme.accent : "transparent",
                    color: authMode === "signup" ? selectedTheme.textForest : selectedTheme.textMuted
                  }}
                >
                  Sign Up
                </button>
                {paymentSettings?.phone && (
                  <button
                    type="button"
                    onClick={() => { setAuthMode("guest"); setPaymentMethod("WhatsApp"); }}
                    className="flex-1 pb-3 text-center border-b-2 transition-all cursor-pointer"
                    style={{
                      borderColor: authMode === "guest" ? selectedTheme.accent : "transparent",
                      color: authMode === "guest" ? selectedTheme.textForest : selectedTheme.textMuted
                    }}
                  >
                    WhatsApp Guest
                  </button>
                )}
              </div>

              <div>
                <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold mb-1">
                  {authMode === "guest" ? "Guest Checkout" : "Secure Checkout"}
                </h2>
                <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                  {authMode === "login"
                    ? "Log in or continue with Google to retrieve saved addresses & fast checkout."
                    : authMode === "signup"
                      ? "Sign up to quickly complete your checkout sequence."
                      : "Provide your details to chat and finalize this order on WhatsApp without an account."}
                </p>
              </div>

              {authMode !== "guest" && (
                <div className="space-y-4">
                  <GoogleLoginButton
                    onSuccess={(cred) => handleGoogleLogin(cred)}
                    text={authMode === "login" ? "Continue with Google" : "Sign up with Google"}
                    enableOneTap={true}
                  />
                  <div className="relative flex py-2 items-center">
                    <div className="flex-grow border-t border-[#E1DDD0]"></div>
                    <span className="flex-shrink mx-3 text-[10px] uppercase font-bold text-[#7A8A85]">or sign in with email</span>
                    <div className="flex-grow border-t border-[#E1DDD0]"></div>
                  </div>
                </div>
              )}

              {authError && (
                <div className="bg-red-50 border border-red-200 text-red-800 rounded-2xl p-4 text-xs font-bold">
                  ⚠️ {authError}
                </div>
              )}

              <form onSubmit={authMode === "guest" ? handleCheckoutSubmit : handleAuthSubmit} className="space-y-4">
                {authMode === "guest" && (
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Full Name</label>
                      <input
                        type="text"
                        required
                        placeholder="John Doe"
                        value={authName}
                        onChange={(e) => setAuthName(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Mobile Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +234 803 123 4567"
                        value={deliveryPhone}
                        onChange={(e) => setDeliveryPhone(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Delivery Address</label>
                      <AddressAutocompleteInput
                        value={deliveryAddress}
                        onChange={(addr) => setDeliveryAddress(addr)}
                        placeholder="Start typing street address or use GPS..."
                        themeColor={selectedTheme.accent}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Instructions for Driver / Note (Optional)</label>
                      <textarea
                        placeholder="e.g., Gate code, building details..."
                        rows={2}
                        value={deliveryNote}
                        onChange={(e) => setDeliveryNote(e.target.value)}
                        className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] resize-none text-[#1A3B32]"
                      />
                    </div>
                  </div>
                )}

                {authMode === "signup" && (
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Full Name</label>
                    <input
                      type="text"
                      required
                      placeholder="John Doe"
                      value={authName}
                      onChange={(e) => setAuthName(e.target.value)}
                      className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                    />
                  </div>
                )}

                {authMode !== "guest" && (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Email Address</label>
                      <input
                        type="email"
                        required
                        placeholder="name@example.com"
                        value={authEmail}
                        onChange={(e) => setAuthEmail(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Password</label>
                      <input
                        type="password"
                        required
                        placeholder="••••••••"
                        value={authPassword}
                        onChange={(e) => setAuthPassword(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                    </div>
                  </div>
                )}

                {authMode === "signup" && (
                  <>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Mobile Phone Number</label>
                      <input
                        type="tel"
                        required
                        placeholder="e.g. +1 555-0199"
                        value={authPhone}
                        onChange={(e) => setAuthPhone(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Default Delivery Address</label>
                      <AddressAutocompleteInput
                        value={authAddress}
                        onChange={(addr) => setAuthAddress(addr)}
                        placeholder="Type or auto-detect address..."
                        themeColor={selectedTheme.accent}
                      />
                    </div>
                    <div className="space-y-1.5">
                      <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Date of Birth (Optional)</label>
                      <input
                        type="date"
                        value={authDob}
                        onChange={(e) => setAuthDob(e.target.value)}
                        className="w-full px-4 py-3 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                      />
                      <p className="text-[10px] text-[#7A8A85]/80 italic">We ask for this so we can send you a special gift on your birthday! 🎁</p>
                    </div>
                  </>
                )}

                <button
                  type="submit"
                  disabled={authLoading || checkoutLoading}
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className="w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-wider transition-all disabled:opacity-55 cursor-pointer shadow-md hover:opacity-90"
                >
                  {authLoading || checkoutLoading
                    ? "Processing..."
                    : authMode === "login"
                      ? "Confirm Credentials & Continue"
                      : authMode === "signup"
                        ? "Create Account & Check Out"
                        : "Negotiate & Order on WhatsApp 💬"}
                </button>
              </form>

              <div className="pt-4 border-t text-center" style={{ borderColor: selectedTheme.border }}>
                {authMode === "login" && (
                  <button
                    onClick={() => setAuthMode("signup")}
                    style={{ color: selectedTheme.accent }}
                    className="text-xs font-bold hover:underline cursor-pointer"
                  >
                    New diner? Create a secure profile
                  </button>
                )}
                {authMode === "signup" && (
                  <button
                    onClick={() => setAuthMode("login")}
                    style={{ color: selectedTheme.accent }}
                    className="text-xs font-bold hover:underline cursor-pointer"
                  >
                    Already registered? Sign in here
                  </button>
                )}
                {authMode === "guest" && (
                  <button
                    onClick={() => setAuthMode("login")}
                    style={{ color: selectedTheme.accent }}
                    className="text-xs font-bold hover:underline cursor-pointer"
                  >
                    Want to log in or create an account instead?
                  </button>
                )}
              </div>
            </div>
          ) : (
            <div className="space-y-6">
              {/* Saved Addresses Section (If Customer is logged in) */}
              {savedAddresses && savedAddresses.length > 0 && (
                <div
                  style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                  className="border rounded-[2.5rem] p-8 md:p-10 shadow-sm space-y-4"
                >
                  <div className="flex items-center justify-between">
                    <div>
                      <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-xl font-bold flex items-center gap-2">
                        <MapPin className="w-5 h-5 text-green-600" /> Saved Delivery Addresses
                      </h3>
                      <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                        Select a past address for 1-click delivery setup.
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 gap-3 pt-2">
                    {savedAddresses.map((addrItem: any) => {
                      const isSelected = selectedAddressId === addrItem._id || deliveryAddress === addrItem.address;
                      return (
                        <div
                          key={addrItem._id}
                          onClick={() => {
                            setSelectedAddressId(addrItem._id);
                            setDeliveryAddress(addrItem.address);
                            if (addrItem.deliveryNote) setDeliveryNote(addrItem.deliveryNote);
                          }}
                          style={{
                            borderColor: isSelected ? selectedTheme.accent : selectedTheme.border,
                            backgroundColor: isSelected ? "#FFFFFF" : "transparent",
                          }}
                          className={`p-4 rounded-2xl border flex items-start gap-3 transition-all cursor-pointer ${
                            isSelected ? "shadow-md ring-2 ring-opacity-20 ring-green-500" : "hover:bg-white/50"
                          }`}
                        >
                          <div
                            style={{
                              backgroundColor: isSelected ? `${selectedTheme.accent}20` : "#F3F4F6",
                              color: isSelected ? selectedTheme.accent : "#6B7280",
                            }}
                            className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 mt-0.5"
                          >
                            {addrItem.label === "Work" ? (
                              <Briefcase className="w-4 h-4" />
                            ) : addrItem.label === "Office" ? (
                              <Building className="w-4 h-4" />
                            ) : (
                              <Home className="w-4 h-4" />
                            )}
                          </div>

                          <div className="flex-1 min-w-0">
                            <div className="flex items-center gap-2">
                              <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">
                                {addrItem.label || "Address"}
                              </span>
                              {addrItem.isDefault && (
                                <span className="px-2 py-0.5 bg-green-100 text-green-800 rounded-full text-[9px] font-bold">
                                  DEFAULT
                                </span>
                              )}
                            </div>
                            <p style={{ color: selectedTheme.textMuted }} className="text-xs mt-0.5 line-clamp-2">
                              {addrItem.address}
                            </p>
                            {addrItem.deliveryNote && (
                              <p className="text-[10px] text-gray-400 italic mt-1">
                                Note: {addrItem.deliveryNote}
                              </p>
                            )}
                          </div>

                          <div className="flex items-center gap-2 shrink-0">
                            {isSelected && (
                              <div
                                style={{ backgroundColor: selectedTheme.accent }}
                                className="w-6 h-6 rounded-full flex items-center justify-center text-white shadow-xs"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </div>
                            )}
                            <button
                              type="button"
                              onClick={(e) => {
                                e.stopPropagation();
                                if (confirm("Delete this saved address?")) {
                                  deleteSavedAddress(addrItem._id);
                                }
                              }}
                              className="text-gray-300 hover:text-red-500 p-1 transition-colors"
                              title="Delete address"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              )}

              {/* Delivery Details Form */}
              <div
                style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                className="border rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-sm space-y-6"
              >
                <div>
                  <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold mb-1">
                    Delivery Destination
                  </h2>
                  <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                    Type or auto-detect your location using Google Places API.
                  </p>
                </div>

                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                      <MapPin className="w-3.5 h-3.5" style={{ color: selectedTheme.accent }} /> Delivery Address
                    </label>
                    <AddressAutocompleteInput
                      value={deliveryAddress}
                      onChange={(addr) => {
                        setDeliveryAddress(addr);
                        setSelectedAddressId(null);
                      }}
                      placeholder="Start typing street address or use GPS..."
                      themeColor={selectedTheme.accent}
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85] flex items-center gap-1.5">
                      <Phone className="w-3.5 h-3.5" style={{ color: selectedTheme.accent }} /> Contact Phone
                    </label>
                    <input
                      type="tel"
                      required
                      placeholder="Contact number for delivery coordinator"
                      value={deliveryPhone}
                      onChange={(e) => setDeliveryPhone(e.target.value)}
                      className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32]"
                    />
                  </div>

                  <div className="space-y-1.5">
                    <label className="text-[10px] font-bold uppercase tracking-wider text-[#7A8A85]">Instructions for Driver</label>
                    <textarea
                      placeholder="e.g., Gate code, building details, leave at front porch..."
                      rows={2}
                      value={deliveryNote}
                      onChange={(e) => setDeliveryNote(e.target.value)}
                      className="w-full px-4 py-3.5 bg-white border border-[#E1DDD0] rounded-2xl text-xs focus:outline-none focus:border-[#EAA542] resize-none text-[#1A3B32]"
                    />
                  </div>
                </div>
              </div>

              {/* Payment Methods */}
              <div
                style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                className="border rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-8 md:p-10 shadow-sm space-y-6"
              >
                <div>
                  <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold mb-1">
                    Select Payment Method
                  </h2>
                  <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                    Choose your preferred secure payment channel.
                  </p>
                </div>

                <div className="grid grid-cols-1 gap-3">
                  {(!paymentSettings || paymentSettings.payOnDelivery?.enabled !== false) && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Pay on Delivery")}
                      style={{ borderColor: paymentMethod === "Pay on Delivery" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Pay on Delivery" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <Truck className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Pay on Delivery</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Pay cash or card to driver on arrival</span>
                      </div>
                      {paymentMethod === "Pay on Delivery" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.bankTransfer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Bank Transfer")}
                      style={{ borderColor: paymentMethod === "Bank Transfer" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Bank Transfer" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <Landmark className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Direct Bank Transfer</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Pay via instant banking transfer</span>
                      </div>
                      {paymentMethod === "Bank Transfer" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.stripe?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Stripe Card")}
                      style={{ borderColor: paymentMethod === "Stripe Card" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Stripe Card" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                        S
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Credit/Debit Card</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Pay securely using Stripe</span>
                      </div>
                      {paymentMethod === "Stripe Card" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.paystack?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Paystack")}
                      style={{ borderColor: paymentMethod === "Paystack" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Paystack" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                        P
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Paystack Payment</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Fast local card/account transaction</span>
                      </div>
                      {paymentMethod === "Paystack" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.flutterwave?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Flutterwave")}
                      style={{ borderColor: paymentMethod === "Flutterwave" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Flutterwave" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                        F
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Flutterwave Payment</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Secure card/mobile transfer</span>
                      </div>
                      {paymentMethod === "Flutterwave" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.paypal?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("PayPal")}
                      style={{ borderColor: paymentMethod === "PayPal" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "PayPal" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                        PP
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">PayPal Checkout</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Secure PayPal payment</span>
                      </div>
                      {paymentMethod === "PayPal" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.payoneer?.enabled && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("Payoneer")}
                      style={{ borderColor: paymentMethod === "Payoneer" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "Payoneer" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center font-bold text-sm shrink-0">
                        Py
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Payoneer Wallet</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Secure Payoneer transaction</span>
                      </div>
                      {paymentMethod === "Payoneer" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}

                  {paymentSettings?.phone && (
                    <button
                      type="button"
                      onClick={() => setPaymentMethod("WhatsApp")}
                      style={{ borderColor: paymentMethod === "WhatsApp" ? selectedTheme.accent : selectedTheme.border }}
                      className={`w-full flex items-center gap-4 p-4 rounded-2xl border text-left transition-all cursor-pointer ${paymentMethod === "WhatsApp" ? "bg-white shadow-xs" : "hover:bg-white/40"
                        }`}
                    >
                      <div style={{ backgroundColor: `${selectedTheme.accent}15`, color: selectedTheme.accent }} className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0">
                        <MessageSquare className="w-5 h-5" />
                      </div>
                      <div className="flex-1 min-w-0">
                        <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block">Negotiate on WhatsApp</span>
                        <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block truncate">Complete checkout and message merchant to negotiate price</span>
                      </div>
                      {paymentMethod === "WhatsApp" && <Check className="w-4 h-4 shrink-0" style={{ color: selectedTheme.accent }} />}
                    </button>
                  )}
                </div>

                {/* Show Bank Details if bank transfer is active and selected */}
                {paymentMethod === "Bank Transfer" && paymentSettings?.bankTransfer && (
                  <div style={{ borderColor: selectedTheme.border }} className="p-4 bg-white rounded-2xl border space-y-3 text-xs">
                    <p style={{ color: selectedTheme.textForest }} className="font-bold border-b pb-2" className="border-gray-100">Direct Bank Settlement Credentials:</p>
                    <div className="space-y-1.5">
                      <div className="flex justify-between">
                        <span style={{ color: selectedTheme.textMuted }}>Bank Name:</span>
                        <span className="font-bold" style={{ color: selectedTheme.textForest }}>{paymentSettings.bankTransfer.bankName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: selectedTheme.textMuted }}>Account Name:</span>
                        <span className="font-bold" style={{ color: selectedTheme.textForest }}>{paymentSettings.bankTransfer.accountName}</span>
                      </div>
                      <div className="flex justify-between">
                        <span style={{ color: selectedTheme.textMuted }}>Account Number:</span>
                        <span className="font-bold font-mono" style={{ color: selectedTheme.textForest }}>{paymentSettings.bankTransfer.accountNumber}</span>
                      </div>
                      {paymentSettings.bankTransfer.sortCode && (
                        <div className="flex justify-between">
                          <span style={{ color: selectedTheme.textMuted }}>Sort Code:</span>
                          <span className="font-bold font-mono" style={{ color: selectedTheme.textForest }}>{paymentSettings.bankTransfer.sortCode}</span>
                        </div>
                      )}
                    </div>
                    <button
                      type="button"
                      onClick={() => {
                        const txt = `Bank: ${paymentSettings.bankTransfer.bankName}\nAccount Name: ${paymentSettings.bankTransfer.accountName}\nAccount No: ${paymentSettings.bankTransfer.accountNumber}\nSort Code: ${paymentSettings.bankTransfer.sortCode || ""}`;
                        navigator.clipboard.writeText(txt);
                        setCopiedBank(true);
                        setTimeout(() => setCopiedBank(false), 2000);
                      }}
                      style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                      className="w-full flex items-center justify-center gap-1.5 py-2.5 font-bold text-[10px] uppercase rounded-xl transition-all cursor-pointer hover:opacity-90"
                    >
                      <Copy className="w-3.5 h-3.5" />
                      {copiedBank ? "Copied Account Details!" : "Copy Bank Details"}
                    </button>
                  </div>
                )}
              </div>
            </div>
          )}
        </div>

        {/* Right Column: Order Details & Price calculation */}
        <div className="lg:col-span-2 space-y-6 lg:sticky lg:top-24">
          <div
            style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
            className="border rounded-3xl sm:rounded-[2.5rem] p-5 sm:p-6 md:p-8 shadow-sm space-y-6"
          >
            <div>
              <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold mb-1">
                Your Order Summary
              </h2>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs">
                Review items in your order cart.
              </p>
            </div>

            {/* Cart products list */}
            <div className="space-y-4 max-h-[220px] overflow-y-auto pr-1">
              {cart.map((item) => (
                <div key={item._id} style={{ borderColor: selectedTheme.border }} className="flex justify-between items-center pb-4 border-b last:border-b-0 last:pb-0">
                  <div className="min-w-0 flex-1 pr-2">
                    <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold block truncate">{item.name}</span>
                    <span style={{ color: selectedTheme.textMuted }} className="text-[10px] block mt-0.5">{currencySymbol}{item.price.toFixed(2)} each</span>

                    <div className="flex items-center gap-2 mt-2">
                      <button
                        onClick={() => removeFromCart(item._id)}
                        className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xs cursor-pointer text-[#1A3B32]"
                      >
                        <Minus className="w-3 h-3" />
                      </button>
                      <span className="text-xs font-bold w-4 text-center" style={{ color: selectedTheme.textForest }}>{item.qty}</span>
                      <button
                        onClick={() => addToCart(item)}
                        className="w-6 h-6 rounded bg-gray-100 hover:bg-gray-200 flex items-center justify-center text-xs cursor-pointer text-[#1A3B32]"
                      >
                        <Plus className="w-3 h-3" />
                      </button>
                    </div>
                  </div>
                  <span style={{ color: selectedTheme.textForest }} className="text-xs font-bold">
                    {currencySymbol}{(item.price * item.qty).toFixed(2)}
                  </span>
                </div>
              ))}
            </div>

            {/* Coupon field */}
            <div style={{ borderColor: selectedTheme.border }} className="border rounded-2xl p-4 bg-white/50 space-y-2">
              <span style={{ color: selectedTheme.textMuted }} className="text-[10px] font-bold uppercase tracking-wider block">Coupon Promo Code</span>
              <div className="flex gap-2">
                <input
                  type="text"
                  disabled={!!appliedCoupon}
                  placeholder={appliedCoupon ? appliedCoupon.code : "e.g. DINER10"}
                  value={couponCode}
                  onChange={(e) => setCouponCode(e.target.value)}
                  className="flex-1 px-3 py-2 bg-white border border-[#E1DDD0] rounded-xl text-xs uppercase focus:outline-none focus:border-[#EAA542] disabled:bg-gray-100 disabled:text-gray-500 font-mono font-bold text-[#1A3B32]"
                />
                {appliedCoupon ? (
                  <button
                    type="button"
                    onClick={handleRemoveCoupon}
                    className="px-4 py-2 border border-red-200 text-red-600 rounded-xl text-xs font-bold hover:bg-red-50 transition-colors cursor-pointer"
                  >
                    Remove
                  </button>
                ) : (
                  <button
                    type="button"
                    onClick={handleApplyCoupon}
                    style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                    className="px-4 py-2 rounded-xl text-xs font-bold hover:opacity-90 transition-all cursor-pointer"
                  >
                    Apply
                  </button>
                )}
              </div>
              {couponError && <p className="text-[10px] font-bold text-red-500">{couponError}</p>}
              {couponSuccess && <p className="text-[10px] font-bold text-green-600">{couponSuccess}</p>}
            </div>

            {/* Price Calculations breakdown */}
            <div style={{ borderColor: selectedTheme.border }} className="p-4 bg-white rounded-2xl border space-y-2 text-xs">
              <div className="flex justify-between">
                <span style={{ color: selectedTheme.textMuted }}>Cart Subtotal:</span>
                <span className="font-semibold" style={{ color: selectedTheme.textForest }}>{currencySymbol}{cartTotal.toFixed(2)}</span>
              </div>

              {maxAutoDiscount > 0 && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>🏷️ Auto Promo ({bestAutoPromo?.description}):</span>
                  <span>-{currencySymbol}{maxAutoDiscount.toFixed(2)}</span>
                </div>
              )}

              {appliedCoupon && (
                <div className="flex justify-between text-green-600 font-medium">
                  <span>🎟️ Coupon Promo ({appliedCoupon.code}):</span>
                  <span>-{currencySymbol}{couponDiscount.toFixed(2)}</span>
                </div>
              )}

              <div className="flex justify-between">
                <span style={{ color: selectedTheme.textMuted }}>Fulfillment Delivery Fee:</span>
                {hasFreeDelivery ? (
                  <span className="text-green-600 font-bold flex items-center gap-1">
                    <span className="line-through text-xs font-normal" style={{ color: selectedTheme.textMuted }}>{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span> FREE
                  </span>
                ) : (
                  <span className="font-semibold" style={{ color: selectedTheme.textForest }}>{currencySymbol}{STANDARD_DELIVERY_FEE.toFixed(2)}</span>
                )}
              </div>

              <div style={{ borderColor: selectedTheme.border }} className="flex justify-between items-center pt-3 border-t font-serif text-sm font-bold mt-2">
                <span style={{ color: selectedTheme.textForest }}>Total Amount Due:</span>
                <span className="text-lg" style={{ color: selectedTheme.accent }}>{currencySymbol}{finalTotal.toFixed(2)}</span>
              </div>
            </div>

            {/* Confirm checkout button */}
            <form onSubmit={handleCheckoutSubmit}>
              <button
                type="submit"
                disabled={checkoutLoading || (!customer && (authMode !== "guest" || !authName.trim() || !deliveryPhone.trim() || !deliveryAddress.trim()))}
                style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                className="w-full py-4 rounded-2xl font-bold text-xs uppercase tracking-wider shadow-md hover:opacity-90 transition-all cursor-pointer disabled:opacity-50"
              >
                {checkoutLoading
                  ? "Processing Order Transaction..."
                  : !customer && authMode !== "guest"
                    ? "Log In / Sign Up to Complete"
                    : "Confirm & Place Order 📦"}
              </button>
            </form>
          </div>
        </div>
      </div>
    </div>
  );
}
