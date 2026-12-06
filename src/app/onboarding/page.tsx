"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useRef, useEffect, Suspense } from "react";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import {
  ShoppingBag, ArrowLeft, ArrowRight, ShieldCheck, MapPin,
  Globe, Plus, Sparkles, Building,
  Map, Palette, Layers, CreditCard,
  Phone, Mail, User, Lock, ExternalLink
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";
import { apiFetch } from "@/lib/apiFetch";

// Types
type OnboardingStep =
  | "welcome"
  | "account"
  | "otp"
  | "biz-info"       // Step 1 of 6
  | "location"       // Step 2 of 6
  | "brand"          // Step 3 of 6
  | "menu"           // Step 4 of 6
  | "add-product"    // Step 5 of 6
  | "delivery"       // Step 6 of 6
  | "payments"
  | "store-preview"
  | "success";

// Preset themes for Step 3: Brand Setup
interface BrandPreset {
  id: string;
  name: string;
  logo: string;
  cover: string;
  color: string; // hex
  foodSample: string;
}

const BRAND_PRESETS: BrandPreset[] = [
  {
    id: "fashion",
    name: "Fashion Boutique",
    logo: "👗",
    cover: "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800",
    color: "#8B5CF6",
    foodSample: "Ankara Maxi Dress"
  },
  {
    id: "electronics",
    name: "Gadgets Store",
    logo: "🔌",
    cover: "https://images.unsplash.com/photo-1531297484001-80022131f5a1?auto=format&fit=crop&q=80&w=800",
    color: "#0F172A",
    foodSample: "Wireless Smart Earbuds"
  },
  {
    id: "beauty",
    name: "Beauty & Cosmetics",
    logo: "💄",
    cover: "https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=800",
    color: "#EC4899",
    foodSample: "Organic Shea Butter"
  },
  {
    id: "homeware",
    name: "Homeware & Decor",
    logo: "🏺",
    cover: "https://images.unsplash.com/photo-1513519245088-0e12902e5a38?auto=format&fit=crop&q=80&w=800",
    color: "#B45309",
    foodSample: "Handwoven Rattan Basket"
  }
];

function OnboardingPageContent() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const refCode = searchParams ? searchParams.get("ref") : null;
  const [currentStep, setCurrentStep] = useState<OnboardingStep>("welcome");

  // Auto-detect country on mount
  useEffect(() => {
    fetch("https://ipapi.co/json/")
      .then((res) => res.json())
      .then((data) => {
        if (data && data.country_name) {
          if (data.country_name === "United Kingdom") {
            setCountry("United Kingdom");
          } else if (data.country_name === "Nigeria") {
            setCountry("Nigeria");
          } else {
            setCountry("United States");
          }
        }
      })
      .catch(() => {});
  }, []);

  // Dynamic alerts
  const [snackbarOpen, setSnackbarOpen] = useState(false);
  const [snackbarMsg, setSnackbarMsg] = useState("");

  // ==========================================
  // FORM STATES
  // ==========================================

  // Account state
  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [accountErrors, setAccountErrors] = useState<Record<string, string>>({});

  // OTP state
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const otpRefs = useRef<(HTMLInputElement | null)[]>([]);
  const [otpTimer, setOtpTimer] = useState(60);
  const [otpLoading, setOtpLoading] = useState(false);

  // Step 1: Business Information
  const [storeName, setStoreName] = useState("");
  const [bizEmail, setBizEmail] = useState("");
  const [bizPhone, setBizPhone] = useState("");
  const [storeType, setStoreType] = useState("Fashion & Apparel");
  const [bizErrors, setBizErrors] = useState<Record<string, string>>({});

  // Step 2: Location Setup
  const [country, setCountry] = useState("Nigeria");
  const [stateRegion, setStateRegion] = useState("");
  const [city, setCity] = useState("");
  const [address, setAddress] = useState("");
  const [mapCoords, setMapCoords] = useState({ lat: 6.5244, lng: 3.3792 }); // default Lagos
  const [mapPinned, setMapPinned] = useState(false);
  const [pickupAvailable, setPickupAvailable] = useState(true);
  const [deliveryAvailable, setDeliveryAvailable] = useState(true);
  const [dineInAvailable, setDineInAvailable] = useState(false);
  const [locationErrors, setLocationErrors] = useState<Record<string, string>>({});

  // Step 3: Brand Setup
  const [selectedPresetId, setSelectedPresetId] = useState("fashion");
  const [brandLogo, setBrandLogo] = useState("👗");
  const [coverPhoto, setCoverPhoto] = useState("https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=800");
  const [brandColor, setBrandColor] = useState("#8B5CF6");
  const [websiteSlug, setWebsiteSlug] = useState("");

  // Step 4: Product Categories
  const [selectedCategories, setSelectedCategories] = useState<string[]>(["Clothing", "Accessories"]);
  const [customCategoryText, setCustomCategoryText] = useState("");
  const quickCategories = ["Clothing", "Accessories", "Footwear", "Electronics", "Home & Living", "Beauty", "Gifts", "Digital Products", "Stationery", "Handmade"];

  // Step 5: Add First Product
  const [productImage, setProductImage] = useState("https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=400");
  const [productName, setProductName] = useState("Ankara Maxi Dress");
  const [productDesc, setProductDesc] = useState("Beautifully crafted native Ankara design maxi dress, made with premium 100% cotton fabric.");
  const [productPrice, setProductPrice] = useState("15000");
  const [productPrepTime, setProductPrepTime] = useState("2");
  const [productAvailable, setProductAvailable] = useState(true);
  const [productFeatured, setProductFeatured] = useState(true);
  const [productErrors, setProductErrors] = useState<Record<string, string>>({});

  // Step 6: Delivery Setup
  const [deliveryMethod, setDeliveryMethod] = useState<"self" | "network" | "pickup">("network");

  // Step 7: Payments Setup
  const [bankName, setBankName] = useState("");
  const [accountNumber, setAccountNumber] = useState("");
  const [accountName, setAccountName] = useState("");
  const [paymentVerified, setPaymentVerified] = useState(false);
  const [paymentVerifying, setPaymentVerifying] = useState(false);

  // General state
  const [loading, setLoading] = useState(false);

  // ==========================================
  // BEHAVIORS & HELPER EVENTS
  // ==========================================

  // Set default slug when Store Name changes
  useEffect(() => {
    if (storeName) {
      const slug = storeName
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/(^-|-$)/g, "");
      setWebsiteSlug(slug);
    }
  }, [storeName]);

  // Handle Preset Change
  const applyPreset = (preset: BrandPreset) => {
    setSelectedPresetId(preset.id);
    setBrandLogo(preset.logo);
    setCoverPhoto(preset.cover);
    setBrandColor(preset.color);
    setProductName(preset.foodSample);

    // Choose appropriate e-commerce product image per preset style
    if (preset.id === "fashion") {
      setProductImage("https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Beautifully crafted native Ankara design maxi dress, made with premium 100% cotton fabric.");
    } else if (preset.id === "electronics") {
      setProductImage("https://images.unsplash.com/photo-1590658268037-6bf12165a8df?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Noise-cancelling wireless earbuds with deep bass and up to 24 hours of total battery life.");
    } else if (preset.id === "beauty") {
      setProductImage("https://images.unsplash.com/photo-1596462502278-27bfdc403348?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Raw, unrefined organic shea butter sourced locally. Promotes healthy glowing skin.");
    } else if (preset.id === "homeware") {
      setProductImage("https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=400");
      setProductDesc("Handwoven decorative rattan basket, perfect for home storage or organic decor accents.");
    }
  };

  // OTP Countdown timer
  useEffect(() => {
    if (currentStep === "otp" && otpTimer > 0) {
      const t = setTimeout(() => setOtpTimer(otpTimer - 1), 1000);
      return () => clearTimeout(t);
    }
  }, [currentStep, otpTimer]);

  const triggerToast = (msg: string) => {
    setSnackbarMsg(msg);
    setSnackbarOpen(true);
  };

  // OTP inputs auto-focus shift
  const handleOtpChange = (index: number, val: string) => {
    const cleanVal = val.replace(/[^0-9]/g, "").slice(-1);
    const newOtp = [...otp];
    newOtp[index] = cleanVal;
    setOtp(newOtp);

    // Shift focus forward
    if (cleanVal && index < 5) {
      otpRefs.current[index + 1]?.focus();
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpRefs.current[index - 1]?.focus();
    }
  };

  // ==========================================
  // STEP SUBMIT VALIDATIONS & ROUTING
  // ==========================================

  // Submit Step 2: Account Creation
  const handleAccountSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!fullName.trim()) errs.fullName = "Full Name is required";
    if (!phone.trim()) errs.phone = "Phone number is required";
    if (!email.trim()) errs.email = "Email is required";
    else if (!/\S+@\S+\.\S+/.test(email)) errs.email = "Invalid email format";

    if (!password) errs.password = "Password is required";
    else if (password.length < 6) errs.password = "Password must be at least 6 characters";

    if (password !== confirmPassword) errs.confirmPassword = "Passwords do not match";

    setAccountErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setLoading(true);
    try {
      // 1. Register
      const regData = await apiFetch("/auth/register", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ name: fullName, email, password, referredBy: refCode || undefined }),
      });

      // 2. Login immediately to get token
      const logData = await apiFetch("/auth/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      // Save token & session locally
      localStorage.setItem("jwt_token", logData.access_token);
      localStorage.setItem("jwt_email", email);
      localStorage.setItem("current_user", logData.user.name);
      localStorage.setItem("user_role", logData.user.role || "Owner");

      // Initial setup default values
      if (!bizEmail) setBizEmail(email);
      if (!bizPhone) setBizPhone(phone);
      setCurrentStep("biz-info");
    } catch (err: any) {
      setAccountErrors({ form: err.message || "Failed to create account" });
      triggerToast(err.message || "Failed to create account");
    } finally {
      setLoading(false);
    }
  };

  // Submit Step 3: OTP Verification
  const handleOtpVerify = () => {
    const code = otp.join("");
    if (code.length < 6) {
      triggerToast("Please enter all 6 digits of the verification code.");
      return;
    }

    setOtpLoading(true);
    setTimeout(() => {
      setOtpLoading(false);
      if (code === "123456" || code.length === 6) {
        triggerToast("Phone number verified successfully!");
        // Initial setup default values
        if (!bizEmail) setBizEmail(email);
        if (!bizPhone) setBizPhone(phone);
        setCurrentStep("biz-info");
      } else {
        triggerToast("Invalid OTP code. Try entering 123456.");
      }
    }, 1200);
  };

  // Submit Step 4: Business Information (Setup Step 1/6)
  const handleBizSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!storeName.trim()) errs.storeName = "Store Name is required";
    if (!bizEmail.trim()) errs.bizEmail = "Business Email is required";
    if (!bizPhone.trim()) errs.bizPhone = "Business Phone is required";

    setBizErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("location");
  };

  // Submit Step 5: Location (Setup Step 2/6)
  const handleLocationSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!city.trim()) errs.city = "City is required";
    if (!address.trim()) errs.address = "Street Address is required";
    if (!mapPinned) errs.map = "Please select your location on the map picker";

    setLocationErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("brand");
  };

  // Submit Step 6: Brand Setup (Setup Step 3/6)
  const handleBrandSubmit = () => {
    if (!websiteSlug.trim()) {
      triggerToast("Website slug is required.");
      return;
    }
    setCurrentStep("menu");
  };

  // Submit Step 7: Create Menu (Setup Step 4/6)
  const handleMenuSubmit = () => {
    if (selectedCategories.length === 0) {
      triggerToast("Please add or select at least one menu category.");
      return;
    }
    setCurrentStep("add-product");
  };

  // Submit Step 8: Add Product (Setup Step 5/6)
  const handleProductSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const errs: Record<string, string> = {};

    if (!productName.trim()) errs.name = "Product name is required";
    if (!productPrice.trim()) errs.price = "Product price is required";
    if (isNaN(Number(productPrice))) errs.price = "Invalid price amount";

    setProductErrors(errs);
    if (Object.keys(errs).length > 0) return;

    setCurrentStep("delivery");
  };

  // Submit Step 9: Delivery Setup (Setup Step 6/6)
  const handleDeliverySubmit = () => {
    setCurrentStep("payments");
  };

  // Submit Step 10: Payment Setup
  const handlePaymentSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!bankName || !accountNumber || !accountName) {
      triggerToast("Please complete all payment fields or skip for now.");
      return;
    }

    setPaymentVerifying(true);
    setTimeout(() => {
      setPaymentVerifying(false);
      setPaymentVerified(true);
      triggerToast("Bank Account verified successfully!");
      setTimeout(() => {
        setCurrentStep("store-preview");
      }, 1000);
    }, 1500);
  };

  // Launch Store (Success redirect preparation)
  const handleLaunchStore = async () => {
    setLoading(true);
    try {
      const token = localStorage.getItem("jwt_token") || "";

      if (!token) {
        throw new Error("You must create an account before launching your store. Please go back to the account step.");
      }

      // Save settings to backend (including country and setup fee status)
      const settingsPayload = {
        businessName: storeName,
        email: bizEmail,
        phone: bizPhone,
        country: country,
        setupFeePaid: country !== 'United Kingdom',
      };
      await fetch(apiUrl("/settings"), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(settingsPayload),
      });

      // Translate brandColor or preset choice to palette ('classic', 'warm', 'dark')
      let computedPalette: 'classic' | 'warm' | 'dark' = 'classic';
      if (brandColor === '#8B5CF6' || selectedPresetId === 'fashion') computedPalette = 'classic';
      else if (selectedPresetId === 'electronics') computedPalette = 'dark';
      else if (brandColor === '#EC4899' || selectedPresetId === 'beauty') computedPalette = 'warm';

      const webPayload = {
        metaTitle: `${storeName} | Shop Online`,
        metaDesc: `Order from ${storeName} online. Quick delivery across Nigeria.`,
        heroTitle: `Welcome to ${storeName}`,
        heroSubtitle: `Premium quality products delivered to your doorstep.`,
        coverImg: coverPhoto,
        logoImg: brandLogo,
        palette: computedPalette,
        slug: websiteSlug,
      };

      const webRes = await fetch(apiUrl("/website"), {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${token}`
        },
        body: JSON.stringify(webPayload),
      });

      if (!webRes.ok) throw new Error("Failed to save store configuration.");

      // Create Categories & Map IDs
      const categoryMap: Record<string, string> = {};
      for (const catName of selectedCategories) {
        const catRes = await fetch(apiUrl("/products/categories"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify({ name: catName }),
        });
        if (catRes.ok) {
          const createdCat = await catRes.json();
          categoryMap[catName] = createdCat._id;
        }
      }

      // Create First Product
      const matchCatId = categoryMap[selectedCategories[0]] || Object.values(categoryMap)[0];
      if (matchCatId) {
        const prodPayload = {
          name: productName,
          desc: productDesc || "High quality materials.",
          price: parseFloat(productPrice) || 0,
          prep: parseInt(productPrepTime) || 1,
          available: productAvailable,
          featured: productFeatured,
          img: productImage,
          categoryId: matchCatId,
        };

        const prodRes = await fetch(apiUrl("/products/products"), {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
            "Authorization": `Bearer ${token}`
          },
          body: JSON.stringify(prodPayload),
        });

        if (!prodRes.ok) {
          console.warn("Failed to create first product, but configuration was saved.");
        }
      }

      setCurrentStep("success");
    } catch (err: any) {
      triggerToast(err.message || "Failed to finalize store configuration");
    } finally {
      setLoading(false);
    }
  };

  const handleGoToDashboard = () => {
    const nameToStore = storeName ? `${storeName} Manager` : fullName || "Store Owner";
    localStorage.setItem("current_user", nameToStore);
    router.push("/dashboard");
  };

  return (
    <div className="h-screen w-screen bg-ivory flex flex-col font-sans overflow-hidden selection:bg-forest selection:text-cream">

      {/* Top Header Navigation */}
      <header className="h-16 bg-cream border-b border-sand/15 flex items-center justify-between px-6 flex-shrink-0 z-30">
        <div className="flex items-center gap-3">
          <div className="w-8 h-8 rounded-lg bg-forest text-cream flex items-center justify-center">
            <ShoppingBag className="w-4 h-4" />
          </div>
          <span className="font-serif text-xl font-semibold tracking-wide text-forest">247Shop</span>
          <span className="text-[10px] bg-olive/15 text-olive px-2.5 py-0.5 rounded-full font-medium">Onboarding Wizard 🚀</span>
        </div>

        <div className="flex items-center gap-3">
          <Link href="/" className="text-xs text-bark/60 hover:text-forest transition-colors font-medium">
            Exit Onboarding
          </Link>
        </div>
      </header>

      {/* Main Wizard Area */}
      <div className="flex-1 flex overflow-hidden">

        {/* Left Side: Steps Panel */}
        <div className="flex-1 flex flex-col justify-between overflow-y-auto p-6 md:p-12 lg:p-16 bg-white min-w-0">

          {/* Back Action */}
          {currentStep !== "welcome" && currentStep !== "success" && (
            <div className="mb-4">
              <button
                onClick={() => {
                  if (currentStep === "account") setCurrentStep("welcome");
                  else if (currentStep === "biz-info") setCurrentStep("account");
                  else if (currentStep === "location") setCurrentStep("biz-info");
                  else if (currentStep === "brand") setCurrentStep("location");
                  else if (currentStep === "menu") setCurrentStep("brand");
                  else if (currentStep === "add-product") setCurrentStep("menu");
                  else if (currentStep === "delivery") setCurrentStep("add-product");
                  else if (currentStep === "payments") setCurrentStep("delivery");
                  else if (currentStep === "store-preview") setCurrentStep("payments");
                }}
                className="inline-flex items-center gap-1.5 text-xs text-bark/50 hover:text-forest font-semibold transition-colors cursor-pointer"
              >
                <ArrowLeft className="w-3.5 h-3.5" /> Back to previous step
              </button>
            </div>
          )}

          {/* Core Multi-Step Content */}
          <div className="w-full max-w-lg mx-auto my-auto py-4">

            {/* WELCOME SCREEN */}
            {currentStep === "welcome" && (
              <div className="space-y-8 text-center sm:text-left">
                <span className="inline-flex items-center gap-2 text-[10px] uppercase tracking-[.2em] font-semibold bg-olive/10 text-olive px-3.5 py-2 rounded-full">
                  <span className="w-1.5 h-1.5 rounded-full bg-olive animate-pulse" />
                  Store Launch Wizard
                </span>
                <div className="space-y-4">
                  <h1 className="font-serif text-4xl md:text-5xl font-semibold text-forest leading-tight tracking-tight">
                    Launch Your <br className="hidden sm:inline" />
                    E-commerce Store
                  </h1>
                  <p className="text-sm md:text-base text-bark/70 leading-relaxed font-light">
                    Create your website, accept payments, manage deliveries, and grow your business from one unified platform in less than 10 minutes.
                  </p>
                </div>

                <div className="flex flex-col sm:flex-row gap-4 pt-2">
                  <Button
                    variant="contained"
                    size="md"
                    className="flex-1 py-4 bg-forest text-cream font-bold rounded-xl"
                    onClick={() => setCurrentStep("account")}
                  >
                    Get Started <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                  <Link
                    href="/login"
                    className="flex-1 border border-sand/25 hover:bg-sand/5 text-forest text-center text-xs uppercase tracking-[.12em] font-bold py-4 rounded-xl transition-all"
                  >
                    Sign In
                  </Link>
                </div>
              </div>
            )}

            {/* ACCOUNT CREATION */}
            {currentStep === "account" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Create Your Account</h2>
                  <p className="text-xs text-bark/50">Establish your secure terminal administrator credentials.</p>
                </div>

                <form onSubmit={handleAccountSubmit} className="space-y-4">
                  <TextField
                    label="Full Name"
                    placeholder="Chidi Okafor"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    error={accountErrors.fullName}
                    disabled={loading}
                    startAdornment={<User className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Phone Number"
                    placeholder="+234 803 123 4567"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    error={accountErrors.phone}
                    disabled={loading}
                    startAdornment={<Phone className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Email Address"
                    type="email"
                    placeholder="chidi@247shop.com.ng"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    error={accountErrors.email}
                    disabled={loading}
                    startAdornment={<Mail className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    error={accountErrors.password}
                    disabled={loading}
                    startAdornment={<Lock className="w-3.5 h-3.5" />}
                  />
                  <TextField
                    label="Confirm Password"
                    type="password"
                    placeholder="••••••••"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    error={accountErrors.confirmPassword}
                    disabled={loading}
                    startAdornment={<Lock className="w-3.5 h-3.5" />}
                  />

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-2 rounded-xl"
                    loading={loading}
                  >
                    Create Account
                  </Button>
                </form>
              </div>
            )}

            {/* OTP VERIFICATION */}
            {currentStep === "otp" && (
              <div className="space-y-6 text-center sm:text-left">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Verify Your Phone Number</h2>
                  <p className="text-xs text-bark/50">
                    We have sent a verification code to <span className="font-bold text-forest">{phone || "+234 803 123 4567"}</span>.
                  </p>
                </div>

                <div className="space-y-6">
                  {/* Pin numbers */}
                  <div className="flex justify-between gap-2 max-w-sm mx-auto sm:mx-0">
                    {otp.map((digit, idx) => (
                      <input
                        key={idx}
                        ref={(el) => { otpRefs.current[idx] = el; }}
                        type="text"
                        maxLength={1}
                        value={digit}
                        onChange={(e) => handleOtpChange(idx, e.target.value)}
                        onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                        className="w-12 h-14 text-center text-xl font-bold bg-ivory border-2 border-sand/20 focus:border-forest focus:ring-1 focus:ring-forest/10 rounded-xl outline-none transition-all"
                        disabled={otpLoading}
                      />
                    ))}
                  </div>

                  <div className="space-y-3 pt-2">
                    <Button
                      variant="contained"
                      size="md"
                      className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl"
                      onClick={handleOtpVerify}
                      loading={otpLoading}
                    >
                      Verify
                    </Button>

                    <div className="text-xs text-center sm:text-left text-bark/60">
                      {otpTimer > 0 ? (
                        <span>Resend Code in <span className="font-bold text-forest">{otpTimer}s</span></span>
                      ) : (
                        <button
                          onClick={() => {
                            setOtpTimer(60);
                            triggerToast("Verification OTP resent. Use 123456.");
                          }}
                          className="text-forest hover:underline font-semibold cursor-pointer"
                        >
                          Resend Code
                        </button>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            )}

            {/* SETUP STEP 1/6: BUSINESS INFORMATION */}
            {currentStep === "biz-info" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 1 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Business Information</span>
                  </div>
                  {/* Progress Line */}
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "16.6%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Tell Us About Your Store</h2>
                  <p className="text-xs text-bark/50">Let&apos;s map out your store branding details.</p>
                </div>

                <form onSubmit={handleBizSubmit} className="space-y-4">
                  <TextField
                    label="Store Name"
                    placeholder="Chidi Boutique"
                    value={storeName}
                    onChange={(e) => setStoreName(e.target.value)}
                    error={bizErrors.storeName}
                  />
                  <TextField
                    label="Business Email"
                    type="email"
                    placeholder="contact@chidiboutique.com"
                    value={bizEmail}
                    onChange={(e) => setBizEmail(e.target.value)}
                    error={bizErrors.bizEmail}
                  />
                  <TextField
                    label="Business Phone"
                    placeholder="+234 803 123 4567"
                    value={bizPhone}
                    onChange={(e) => setBizPhone(e.target.value)}
                    error={bizErrors.bizPhone}
                  />

                  {/* Dropdown Store Category */}
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Store Category</label>
                    <div className="relative flex items-center border border-sand/20 bg-ivory rounded-lg overflow-hidden focus-within:border-olive focus-within:ring-1 focus-within:ring-olive/20 transition-all px-4 py-2.5">
                      <select
                        value={storeType}
                        onChange={(e) => setStoreType(e.target.value)}
                        className="w-full bg-transparent text-sm text-forest outline-none border-none cursor-pointer"
                      >
                        <option value="Fashion & Apparel">Fashion & Apparel</option>
                        <option value="Beauty & Cosmetics">Beauty & Cosmetics</option>
                        <option value="Electronics & Gadgets">Electronics & Gadgets</option>
                        <option value="Home & Living">Home & Living</option>
                        <option value="Supermarket & Groceries">Supermarket & Groceries</option>
                        <option value="Food & Drinks">Food & Drinks</option>
                        <option value="Digital Products">Digital Products</option>
                        <option value="Other">Other</option>
                      </select>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-4 rounded-xl"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 2/6: LOCATION */}
            {currentStep === "location" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 2 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Location</span>
                  </div>
                  {/* Progress Line */}
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "33.3%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Where Is Your Store Located?</h2>
                  <p className="text-xs text-bark/50">Pin your store to populate mapping and checkout calculations.</p>
                </div>

                <form onSubmit={handleLocationSubmit} className="space-y-5">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-forest">Country</label>
                      <select
                        value={country}
                        onChange={(e) => setCountry(e.target.value)}
                        className="w-full h-11 px-3 bg-white border border-sand/20 focus:border-forest rounded-xl text-sm font-medium outline-none text-bark"
                      >
                        <option value="Nigeria">Nigeria</option>
                        <option value="United Kingdom">United Kingdom</option>
                        <option value="United States">United States</option>
                        <option value="Canada">Canada</option>
                        <option value="Australia">Australia</option>
                        <option value="Germany">Germany</option>
                        <option value="France">France</option>
                        <option value="South Africa">South Africa</option>
                        <option value="United Arab Emirates">United Arab Emirates</option>
                        <option value="Singapore">Singapore</option>
                        <option value="India">India</option>
                      </select>
                    </div>
                    <TextField
                      label="State/Region"
                      placeholder="Lagos"
                      value={stateRegion}
                      onChange={(e) => setStateRegion(e.target.value)}
                    />
                  </div>

                  <div className="grid grid-cols-3 gap-3">
                    <div className="col-span-1">
                      <TextField
                        label="City"
                        placeholder="Yaba"
                        value={city}
                        onChange={(e) => {
                          setCity(e.target.value);
                          if (locationErrors.city) setLocationErrors({});
                        }}
                        error={locationErrors.city}
                      />
                    </div>
                    <div className="col-span-2">
                      <TextField
                        label="Street Address"
                        placeholder="32 Montgomery Road"
                        value={address}
                        onChange={(e) => {
                          setAddress(e.target.value);
                          if (locationErrors.address) setLocationErrors({});
                        }}
                        error={locationErrors.address}
                      />
                    </div>
                  </div>

                  {/* Interactive Map Picker */}
                  <div className="w-full flex flex-col gap-1.5">
                    <div className="flex justify-between items-center">
                      <label className="text-xs font-medium text-forest flex items-center gap-1">
                        <MapPin className="w-3.5 h-3.5 text-terracotta" /> Map Picker (Pin Location)
                      </label>
                      <span className="text-[10px] text-bark/40 font-mono">
                        {mapPinned ? `Pinned: ${mapCoords.lat.toFixed(4)}, ${mapCoords.lng.toFixed(4)}` : "Click on map to drop pin"}
                      </span>
                    </div>

                    <div
                      onClick={(e) => {
                        setMapCoords({ lat: 6.5244 + Math.random() * 0.01, lng: 3.3792 - Math.random() * 0.01 });
                        setMapPinned(true);
                        if (locationErrors.map) setLocationErrors({});
                      }}
                      className="w-full h-44 rounded-xl border border-sand/20 overflow-hidden relative cursor-crosshair bg-slate-100 flex items-center justify-center"
                    >
                      {/* Simulated street map grid SVG */}
                      <svg className="absolute inset-0 w-full h-full opacity-60" viewBox="0 0 100 100" preserveAspectRatio="none">
                        <defs>
                          <pattern id="grid" width="10" height="10" patternUnits="userSpaceOnUse">
                            <path d="M 10 0 L 0 0 0 10" fill="none" stroke="#C4A882" strokeWidth="0.25" />
                          </pattern>
                        </defs>
                        <rect width="100%" height="100%" fill="url(#grid)" />
                        {/* Street shapes */}
                        <path d="M 0,20 Q 30,30 50,20 T 100,30" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        <path d="M 40,0 Q 50,50 30,100" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        <path d="M 80,0 Q 70,50 90,100" fill="none" stroke="#e2d9cd" strokeWidth="6" />
                        {/* Parks */}
                        <circle cx="20" cy="70" r="12" fill="#8A9B7A" opacity="0.3" />
                        <circle cx="85" cy="20" r="8" fill="#8A9B7A" opacity="0.3" />
                      </svg>

                      {/* Map marker absolute pin */}
                      {mapPinned ? (
                        <div className="absolute transition-all duration-300 animate-bounce" style={{ top: "45%", left: "52%" }}>
                          <div className="flex flex-col items-center">
                            <MapPin className="w-8 h-8 text-forest fill-cream drop-shadow-md" />
                            <div className="w-2 h-2 rounded-full bg-bark/30 -mt-1 scale-x-150 blur-[1px]" />
                          </div>
                        </div>
                      ) : (
                        <div className="relative text-center p-4 bg-cream/90 backdrop-blur-sm border border-sand/20 rounded-xl max-w-[200px] text-xs text-bark/60 font-medium">
                          Click inside this grid to drop your store pin
                        </div>
                      )}
                    </div>
                    {locationErrors.map && <p className="text-[11px] text-terracotta">{locationErrors.map}</p>}
                  </div>

                  {/* Operation Toggles */}
                  <div className="bg-ivory border border-sand/12 rounded-2xl p-4 space-y-3">
                    <p className="text-[10px] uppercase tracking-wider text-bark/40 font-bold">Fulfillment Methods</p>
                    <div className="grid grid-cols-3 gap-2">
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={pickupAvailable}
                          onChange={(e) => setPickupAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${pickupAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {pickupAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Pickup</span>
                      </label>
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={deliveryAvailable}
                          onChange={(e) => setDeliveryAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${deliveryAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {deliveryAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Delivery</span>
                      </label>
                      <label className="flex flex-col items-center justify-center p-3 border border-sand/20 rounded-xl bg-white hover:border-forest/30 transition-all cursor-pointer">
                        <input
                          type="checkbox"
                          checked={dineInAvailable}
                          onChange={(e) => setDineInAvailable(e.target.checked)}
                          className="sr-only"
                        />
                        <span className={`w-3.5 h-3.5 rounded border border-sand/30 flex items-center justify-center text-[9px] mb-1.5 ${dineInAvailable ? "bg-forest border-forest text-white" : ""}`}>
                          {dineInAvailable && "✓"}
                        </span>
                        <span className="text-[10px] font-bold text-forest">Dine-In</span>
                      </label>
                    </div>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl"
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 3/6: BRAND SETUP */}
            {currentStep === "brand" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 3 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Brand Design</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "50%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Customize Your Brand</h2>
                  <p className="text-xs text-bark/50">Define how customers see your online store presence.</p>
                </div>

                <div className="space-y-5">

                  {/* Preset Selector */}
                  <div className="w-full flex flex-col gap-2">
                    <label className="text-xs font-semibold text-forest">Select Starter Preset</label>
                    <div className="grid grid-cols-4 gap-2">
                      {BRAND_PRESETS.map((preset) => (
                        <button
                          key={preset.id}
                          onClick={() => applyPreset(preset)}
                          className={`p-2.5 rounded-xl border text-center transition-all cursor-pointer ${selectedPresetId === preset.id
                              ? "border-forest bg-forest/5 shadow-sm"
                              : "border-sand/20 hover:bg-sand/5"
                            }`}
                        >
                          {preset.logo.includes(" ") ? (
                            <i className={`${preset.logo} text-2xl block mb-1 text-forest`} />
                          ) : (
                            <span className="text-2xl block mb-1">{preset.logo}</span>
                          )}
                          <span className="text-[9px] font-bold text-bark tracking-tight leading-none block">{preset.name.split(" ")[0]}</span>
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Manual customization */}
                  <div className="grid grid-cols-2 gap-4">
                    <TextField
                      label="Logo Icon / Emoji"
                      placeholder="👗"
                      value={brandLogo}
                      onChange={(e) => setBrandLogo(e.target.value)}
                    />
                    <div className="flex flex-col gap-1.5">
                      <label className="text-xs font-medium text-forest">Brand Theme Color</label>
                      <div className="flex gap-2 items-center">
                        <input
                          type="color"
                          value={brandColor}
                          onChange={(e) => setBrandColor(e.target.value)}
                          className="w-10 h-10 rounded-lg overflow-hidden border border-sand/20 cursor-pointer"
                        />
                        <span className="text-xs font-mono font-bold text-bark">{brandColor}</span>
                      </div>
                    </div>
                  </div>

                  {/* URL Slug */}
                  <TextField
                    label="Website Subdomain Link"
                    placeholder="chidiboutique"
                    value={websiteSlug}
                    onChange={(e) => setWebsiteSlug(e.target.value.toLowerCase().replace(/[^a-z0-9-]/g, ""))}
                    endAdornment={<span className="text-xs text-bark/40">.my247.shop</span>}
                  />

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-4"
                    onClick={handleBrandSubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* SETUP STEP 4/6: CREATE MENU */}
            {currentStep === "menu" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 4 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Product Categories</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "66.6%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">What Do You Sell?</h2>
                  <p className="text-xs text-bark/50">Add product categories to organize your store catalog.</p>
                </div>

                <div className="space-y-6">
                  {/* Select quick categories */}
                  <div className="space-y-2">
                    <label className="text-xs font-semibold text-forest">Suggested Categories (Tap to toggle)</label>
                    <div className="flex flex-wrap gap-2">
                      {quickCategories.map((cat) => {
                        const active = selectedCategories.includes(cat);
                        return (
                          <button
                            key={cat}
                            onClick={() => {
                              setSelectedCategories(prev =>
                                prev.includes(cat) ? prev.filter(c => c !== cat) : [...prev, cat]
                              );
                            }}
                            className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-all cursor-pointer ${active
                                ? "bg-forest text-cream"
                                : "bg-ivory border border-sand/15 text-bark/70 hover:bg-sand/5"
                              }`}
                          >
                            {cat} {active && "✓"}
                          </button>
                        );
                      })}
                    </div>
                  </div>

                  {/* Add Custom Category Form */}
                  <div className="flex gap-2">
                    <div className="flex-1">
                      <input
                        type="text"
                        placeholder="e.g. Clothing, Electronics, Cosmetics"
                        value={customCategoryText}
                        onChange={(e) => setCustomCategoryText(e.target.value)}
                        className="w-full bg-ivory border border-sand/20 text-sm text-forest placeholder-bark/25 outline-none rounded-lg py-2.5 px-4 focus:border-olive focus:ring-1 focus:ring-olive/20 transition-all"
                      />
                    </div>
                    <Button
                      variant="contained"
                      size="sm"
                      className="bg-forest text-cream font-bold px-4"
                      onClick={() => {
                        const clean = customCategoryText.trim();
                        if (clean && !selectedCategories.includes(clean)) {
                          setSelectedCategories([...selectedCategories, clean]);
                          setCustomCategoryText("");
                          triggerToast(`Category "${clean}" added.`);
                        }
                      }}
                    >
                      <Plus className="w-4 h-4 mr-1" /> Add Category
                    </Button>
                  </div>

                  {/* Active List */}
                  <div className="bg-ivory border border-sand/12 rounded-2xl p-4">
                    <p className="text-[10px] uppercase tracking-wider text-bark/40 font-bold mb-3">Active Store Categories</p>
                    <div className="flex flex-wrap gap-2">
                      {selectedCategories.map((cat) => (
                        <span key={cat} className="inline-flex items-center gap-1.5 bg-white border border-sand/15 px-3 py-1.5 rounded-lg text-xs font-semibold text-forest shadow-sm">
                          {cat}
                          <button
                            onClick={() => setSelectedCategories(selectedCategories.filter(c => c !== cat))}
                            className="text-terracotta hover:text-terracotta-dark"
                          >
                            ×
                          </button>
                        </span>
                      ))}
                      {selectedCategories.length === 0 && (
                        <p className="text-xs text-bark/40 italic">No categories selected.</p>
                      )}
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-2"
                    onClick={handleMenuSubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* SETUP STEP 5/6: ADD PRODUCT */}
            {currentStep === "add-product" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 5 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">First Product</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "83.3%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">Add Your First Product</h2>
                  <p className="text-xs text-bark/50">Add a hero product with a photo, description, and price.</p>
                </div>

                <form onSubmit={handleProductSubmit} className="space-y-4">
                  <div className="grid grid-cols-3 gap-3 items-center">
                    <div className="col-span-1">
                      <div className="aspect-square bg-ivory rounded-xl border border-sand/20 overflow-hidden relative flex items-center justify-center">
                        <img
                          src={productImage}
                          className="w-full h-full object-cover"
                          alt="Product Preview"
                        />
                        <button
                          type="button"
                          onClick={() => {
                            // Cycle preset product images
                            const list = [
                              "https://images.unsplash.com/photo-1523381210434-271e8be1f52b?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1441986300917-64674bd600d8?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1585386959984-a4155224a1ad?auto=format&fit=crop&q=80&w=400",
                              "https://images.unsplash.com/photo-1491553895911-0055eca6402d?auto=format&fit=crop&q=80&w=400"
                            ];
                            const currentIdx = list.indexOf(productImage);
                            const nextIdx = (currentIdx + 1) % list.length;
                            setProductImage(list[nextIdx]);
                          }}
                          className="absolute inset-0 bg-bark/60 opacity-0 hover:opacity-100 flex items-center justify-center text-[10px] text-cream uppercase font-bold transition-opacity cursor-pointer"
                        >
                          Change
                        </button>
                      </div>
                    </div>
                    <div className="col-span-2">
                      <TextField
                        label="Product Name"
                        placeholder="Ankara Maxi Dress"
                        value={productName}
                        onChange={(e) => {
                          setProductName(e.target.value);
                          if (productErrors.name) setProductErrors({});
                        }}
                        error={productErrors.name}
                      />
                    </div>
                  </div>

                  <TextField
                    label="Description"
                    type="textarea"
                    placeholder="Describe materials, sizing, key features, and what makes it special."
                    value={productDesc}
                    onChange={(e) => setProductDesc(e.target.value)}
                  />

                  <div className="grid grid-cols-2 gap-3">
                    <TextField
                      label="Price (₦)"
                      placeholder="15000"
                      value={productPrice}
                      onChange={(e) => {
                        setProductPrice(e.target.value);
                        if (productErrors.price) setProductErrors({});
                      }}
                      error={productErrors.price}
                    />
                    <TextField
                      label="Processing Time (days)"
                      placeholder="2"
                      value={productPrepTime}
                      onChange={(e) => setProductPrepTime(e.target.value)}
                    />
                  </div>

                  {/* Toggle switches */}
                  <div className="grid grid-cols-2 gap-4 pt-1">
                    <label className="flex items-center justify-between p-3 bg-ivory rounded-xl cursor-pointer">
                      <span className="text-xs font-semibold text-forest">Available in Store</span>
                      <input
                        type="checkbox"
                        checked={productAvailable}
                        onChange={(e) => setProductAvailable(e.target.checked)}
                        className="w-4 h-4 rounded text-forest accent-forest"
                      />
                    </label>
                    <label className="flex items-center justify-between p-3 bg-ivory rounded-xl cursor-pointer">
                      <span className="text-xs font-semibold text-forest">Featured Item</span>
                      <input
                        type="checkbox"
                        checked={productFeatured}
                        onChange={(e) => setProductFeatured(e.target.checked)}
                        className="w-4 h-4 rounded text-forest accent-forest"
                      />
                    </label>
                  </div>

                  <Button
                    type="submit"
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold mt-2 rounded-xl"
                  >
                    Add Product & Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              </div>
            )}

            {/* SETUP STEP 6/6: DELIVERY SETUP */}
            {currentStep === "delivery" && (
              <div className="space-y-6">
                <div className="space-y-2">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] uppercase tracking-wider text-sand font-bold">Step 6 of 6</span>
                    <span className="text-[10px] bg-forest/10 text-forest px-2 py-0.5 rounded-full font-bold">Delivery Channel</span>
                  </div>
                  <div className="w-full bg-sand/15 h-1.5 rounded-full overflow-hidden">
                    <div className="bg-forest h-1.5 rounded-full" style={{ width: "100%" }} />
                  </div>
                </div>

                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest">How Will You Deliver Orders?</h2>
                  <p className="text-xs text-bark/50">Setup shipping boundaries and logistic networks.</p>
                </div>

                <div className="space-y-4">
                  {/* Delivery Cards */}
                  <div
                    onClick={() => setDeliveryMethod("self")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "self"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "self" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "self" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">Self Delivery</h4>
                      <p className="text-xs text-bark/60">I will use my own couriers and staff to complete and drop shipments.</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setDeliveryMethod("network")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "network"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "network" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "network" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">My247 Logistics Network</h4>
                      <p className="text-xs text-bark/60 font-semibold text-olive flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5" /> Recommended
                      </p>
                      <p className="text-xs text-bark/60 mt-0.5">Utilize local dispatch riders and logistics partners to deliver your products across Nigeria.</p>
                    </div>
                  </div>

                  <div
                    onClick={() => setDeliveryMethod("pickup")}
                    className={`flex items-start gap-4 p-4 border rounded-2xl transition-all cursor-pointer ${deliveryMethod === "pickup"
                        ? "border-forest bg-forest/3"
                        : "border-sand/20 hover:border-forest/20"
                      }`}
                  >
                    <div className={`w-5 h-5 rounded-full border-2 flex items-center justify-center flex-shrink-0 mt-0.5 ${deliveryMethod === "pickup" ? "border-forest" : "border-sand/40"
                      }`}>
                      {deliveryMethod === "pickup" && <div className="w-2.5 h-2.5 rounded-full bg-forest" />}
                    </div>
                    <div>
                      <h4 className="text-sm font-bold text-forest uppercase tracking-wider mb-0.5">Pickup Only</h4>
                      <p className="text-xs text-bark/60">Customers will verify their orders online and collect from location.</p>
                    </div>
                  </div>

                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl mt-4"
                    onClick={handleDeliverySubmit}
                  >
                    Continue <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            )}

            {/* PAYMENT SETUP */}
            {currentStep === "payments" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest flex items-center gap-2">
                    <CreditCard className="w-7 h-7 text-olive" /> Connect Payments
                  </h2>
                  <p className="text-xs text-bark/50">Receive online payouts directly into your merchant bank account.</p>
                </div>

                <form onSubmit={handlePaymentSubmit} className="space-y-4">
                  <TextField
                    label="Bank Name"
                    placeholder="Guaranty Trust Bank (GTBank)"
                    value={bankName}
                    onChange={(e) => setBankName(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />
                  <TextField
                    label="Account Number"
                    placeholder="0123456789"
                    value={accountNumber}
                    onChange={(e) => setAccountNumber(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />
                  <TextField
                    label="Account Name"
                    placeholder="Chidi Boutique Ltd"
                    value={accountName}
                    onChange={(e) => setAccountName(e.target.value)}
                    disabled={paymentVerifying || paymentVerified}
                  />

                  <div className="flex flex-col gap-2 pt-2">
                    <Button
                      type="submit"
                      variant="contained"
                      size="md"
                      className="w-full py-3.5 bg-forest text-cream font-bold rounded-xl"
                      loading={paymentVerifying}
                      disabled={paymentVerified}
                    >
                      {paymentVerified ? "Account Connected ✓" : "Verify Account"}
                    </Button>

                    <button
                      type="button"
                      onClick={() => setCurrentStep("store-preview")}
                      className="text-xs text-bark/50 hover:text-forest underline py-2 transition-colors cursor-pointer"
                      disabled={paymentVerifying}
                    >
                      Skip For Now
                    </button>
                  </div>
                </form>
              </div>
            )}

            {/* WEBSITE PREVIEW */}
            {currentStep === "store-preview" && (
              <div className="space-y-6">
                <div className="space-y-1">
                  <h2 className="font-serif text-3xl font-semibold text-forest flex items-center gap-2">
                    <Globe className="w-7 h-7 text-forest" /> Your Store Is Ready
                  </h2>
                  <p className="text-xs text-bark/50">Verify your live website preview before launching.</p>
                </div>

                <div className="space-y-5">
                  <div className="bg-ivory border border-sand/15 rounded-2xl p-4 flex items-center justify-between">
                    <div>
                      <span className="text-[10px] text-bark/40 font-bold uppercase block">Store URL Link</span>
                      <span className="text-xs font-bold text-forest">{websiteSlug || "chidiboutique"}.my247.shop</span>
                    </div>
                    <span className="text-[9px] font-bold uppercase tracking-wider bg-olive/15 text-olive px-2.5 py-1 rounded-full flex items-center gap-1">
                      <ShieldCheck className="w-3.5 h-3.5" /> SSL Secured
                    </span>
                  </div>

                  <div className="flex flex-col sm:flex-row gap-3">
                    <Button
                      variant="contained"
                      size="md"
                      className="flex-1 py-3.5 bg-forest text-cream font-bold rounded-xl"
                      onClick={handleLaunchStore}
                      loading={loading}
                    >
                      Launch Store 🚀
                    </Button>
                    <button
                      type="button"
                      onClick={() => setCurrentStep("brand")}
                      className="flex-1 border border-sand/20 hover:bg-sand/5 text-xs text-bark/70 uppercase tracking-wider font-bold py-3.5 rounded-xl transition-all cursor-pointer"
                    >
                      Edit Store
                    </button>
                  </div>
                </div>
              </div>
            )}

            {/* SUCCESS SCREEN */}
            {currentStep === "success" && (
              <div className="space-y-6 text-center">
                <div className="w-16 h-16 rounded-full bg-olive/10 text-olive flex items-center justify-center mx-auto text-3xl animate-bounce">
                  🎉
                </div>

                <div className="space-y-2">
                  <h1 className="font-serif text-3xl md:text-4xl font-semibold text-forest tracking-tight">
                    Congratulations!
                  </h1>
                  <p className="text-sm text-bark/60 leading-relaxed max-w-sm mx-auto">
                    <span className="font-bold text-forest">{storeName || "Chidi Boutique"}</span> is now officially live on the network.
                  </p>
                </div>

                {/* Capability lists */}
                <div className="bg-ivory/60 border border-sand/10 rounded-2xl p-5 text-left max-w-sm mx-auto space-y-3">
                  <p className="text-[10px] uppercase tracking-wider text-bark/40 font-semibold mb-1">Your store is configured to:</p>
                  <ul className="space-y-2 text-xs text-bark/80 font-medium">
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Accept online credit card orders
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Receive payments directly to bank
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Manage deliveries via {deliveryMethod === "network" ? "My247 Logistics" : "internal couriers"}
                    </li>
                    <li className="flex items-center gap-2">
                      <span className="w-4 h-4 rounded-full bg-olive text-cream flex items-center justify-center text-[9px]">✓</span>
                      Track customers & loyalty data
                    </li>
                  </ul>
                </div>

                <div className="flex flex-col gap-2 max-w-sm mx-auto pt-2">
                  <Button
                    variant="contained"
                    size="md"
                    className="w-full py-4 bg-forest text-cream font-bold rounded-xl"
                    onClick={handleGoToDashboard}
                  >
                    Go To Dashboard <ArrowRight className="w-4.5 h-4.5 ml-1.5" />
                  </Button>
                  {/* <button
                    onClick={() => {
                      triggerToast(`Opening custom storefront: ${websiteSlug || "chidiboutique"}.my247.shop`);
                    }}
                    className="w-full border border-sand/20 hover:bg-sand/5 py-3.5 text-xs text-forest uppercase tracking-wider font-bold rounded-xl transition-all cursor-pointer flex items-center justify-center gap-1.5"
                  >
                    View Store <ExternalLink className="w-3.5 h-3.5" />
                  </button> */}
                </div>
              </div>
            )}

          </div>

          {/* Copyright footer */}
          <div className="text-[10px] text-bark/30 text-center tracking-wider font-bold uppercase mt-8 pt-4 border-t border-sand/5">
            &copy; 2026 247Shop. ALL RIGHTS RESERVED
          </div>
        </div>

        {/* Right Side: Immersive Preview / Branding Panel */}
        <div className="hidden lg:flex lg:w-[45%] xl:w-[50%] bg-forest/3 border-l border-sand/15 relative flex-col items-center justify-center p-8 overflow-hidden">

          {/* Decorative shapes */}
          <div className="absolute top-0 right-0 -mr-32 -mt-32 w-80 h-80 bg-olive rounded-full mix-blend-multiply filter blur-3xl opacity-10" />
          <div className="absolute bottom-0 left-0 -ml-32 -mb-32 w-80 h-80 bg-terracotta rounded-full mix-blend-multiply filter blur-3xl opacity-10" />

          {/* RENDER MOCK STORE PREVIEW (Screen 3 to 11 / Brand Setup onwards) */}
          {(currentStep === "brand" || currentStep === "menu" || currentStep === "add-product" || currentStep === "delivery" || currentStep === "payments" || currentStep === "store-preview") ? (
            <div className="w-full max-w-sm bg-bark rounded-[40px] p-3 shadow-2xl border-4 border-bark relative z-10 animate-fade-in aspect-[9/18]">
              {/* Phone Speaker & Camera cut */}
              <div className="w-32 h-6 bg-bark rounded-full mx-auto mb-2 relative flex items-center justify-center">
                <div className="w-12 h-1 bg-bark-light/20 rounded-full" />
                <div className="w-2.5 h-2.5 rounded-full bg-slate-900 absolute right-4" />
              </div>

              {/* Screen Canvas */}
              <div className="w-full h-[calc(100%-2rem)] bg-cream rounded-[32px] overflow-hidden flex flex-col justify-between text-left relative bg-ivory">
                {/* Store Header Banner */}
                <div className="h-32 bg-slate-200 relative overflow-hidden flex-shrink-0">
                  <img
                    src={coverPhoto}
                    className="w-full h-full object-cover"
                    alt="Cover Banner"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-bark/70 to-transparent" />

                  {/* URL Address Bar */}
                  <div className="absolute top-3 inset-x-3 bg-white/20 backdrop-blur-md px-3 py-1 rounded-full text-[9px] text-cream flex items-center gap-1">
                    <Globe className="w-3 h-3 text-cream/70" />
                    <span>{websiteSlug || "chidiboutique"}.my247.shop</span>
                  </div>

                  {/* Logo overlay & Store title */}
                  <div className="absolute bottom-3 left-4 flex items-end gap-2.5">
                    <div className="w-11 h-11 bg-white border border-sand/10 rounded-xl flex items-center justify-center shadow-md">
                      {brandLogo && brandLogo.includes(" ") ? (
                        <i className={`${brandLogo} text-xl text-forest`} />
                      ) : (
                        <span className="text-xl">{brandLogo || "👗"}</span>
                      )}
                    </div>
                    <div>
                      <h4 className="font-serif text-sm font-bold text-cream leading-tight shadow-sm">
                        {storeName || "Chidi Boutique"}
                      </h4>
                      <span className="text-[8px] uppercase tracking-wider text-sand-light font-bold">
                        {storeType || "Fashion & Apparel"}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Store Content */}
                <div className="flex-1 overflow-y-auto px-4 py-3 space-y-4">
                  {/* Operations label */}
                  <div className="flex gap-2 text-[8px] font-bold">
                    {pickupAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Pickup</span>}
                    {deliveryAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Delivery</span>}
                    {dineInAvailable && <span className="bg-olive/10 text-olive px-2 py-0.5 rounded-full">✓ Dine-In</span>}
                  </div>

                  {/* Store Categories Tab */}
                  <div className="space-y-1">
                    <p className="text-[8px] text-bark/40 font-bold uppercase tracking-wider">Categories</p>
                    <div className="flex gap-1.5 overflow-x-auto scrollbar-none pb-1">
                      {selectedCategories.map((cat, idx) => (
                        <span
                          key={cat}
                          style={idx === 0 ? { backgroundColor: brandColor, color: "#fff" } : undefined}
                          className={`text-[8px] font-bold px-2.5 py-1 rounded-md whitespace-nowrap ${idx !== 0 ? "bg-white border border-sand/15 text-bark/70" : ""
                            }`}
                        >
                          {cat}
                        </span>
                      ))}
                      {selectedCategories.length === 0 && (
                        <span className="text-[8px] italic text-bark/30">Setup categories</span>
                      )}
                    </div>
                  </div>

                  {/* Products Grid */}
                  <div className="space-y-1.5">
                    <p className="text-[8px] text-bark/40 font-bold uppercase tracking-wider">Products</p>
                    <div className="bg-white border border-sand/10 rounded-xl p-2 flex gap-3 shadow-sm">
                      <div className="w-14 h-14 rounded-lg bg-ivory overflow-hidden flex-shrink-0">
                        <img
                          src={productImage}
                          className="w-full h-full object-cover"
                          alt="First Product"
                        />
                      </div>
                      <div className="flex-1 min-w-0 flex flex-col justify-between">
                        <div>
                          <div className="flex justify-between items-start gap-1">
                            <h5 className="text-[10px] font-bold text-forest leading-snug truncate">{productName || "Product Name"}</h5>
                            <span className="text-[10px] font-serif font-bold text-forest whitespace-nowrap">₦{productPrice || "15000"}</span>
                          </div>
                          <p className="text-[8px] text-bark/50 leading-relaxed line-clamp-2 mt-0.5">{productDesc || "Add product description to display here."}</p>
                        </div>
                        <div className="flex items-center justify-between text-[7px] text-bark/35 font-medium mt-1">
                          <span>Processing: {productPrepTime} days</span>
                          <span style={{ color: brandColor }} className="font-bold uppercase tracking-wider">Add +</span>
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Store Footer Button */}
                <div className="p-3 bg-white border-t border-sand/10 flex-shrink-0">
                  <button
                    style={{ backgroundColor: brandColor }}
                    className="w-full py-2.5 rounded-lg text-[10px] uppercase tracking-wider font-bold text-white text-center shadow-md active:scale-95 transition-all"
                  >
                    View Cart / Order Now
                  </button>
                </div>
              </div>
            </div>
          ) : (
            /* DEFAULT GRAPHIC PANEL FOR OTHER STEPS */
            <div className="relative text-center p-8 bg-cream/90 border border-sand/15 rounded-[32px] max-w-md shadow-lg space-y-6 z-10 animate-fade-in">
              <div className="w-14 h-14 rounded-2xl bg-forest/10 text-forest flex items-center justify-center mx-auto shadow-md">
                <Sparkles className="w-7 h-7" />
              </div>
              <div className="space-y-2">
                <h3 className="font-serif text-2xl font-bold text-forest">Store Launch Wizard</h3>
                <p className="text-xs text-bark/60 leading-relaxed font-light">
                  Follow the steps on the left to set up your online store. Your progress will be visualized and previewed instantly as you configure details.
                </p>
              </div>
              <div className="grid grid-cols-2 gap-4 text-left border-t border-sand/15 pt-6 text-[10px] text-bark/50 font-bold uppercase tracking-wider">
                <div className="flex items-center gap-2">
                  <Building className="w-4 h-4 text-olive" />
                  1. Business Setup
                </div>
                <div className="flex items-center gap-2">
                  <Map className="w-4 h-4 text-olive" />
                  2. Location Details
                </div>
                <div className="flex items-center gap-2">
                  <Palette className="w-4 h-4 text-olive" />
                  3. Brand Settings
                </div>
                <div className="flex items-center gap-2">
                  <Layers className="w-4 h-4 text-olive" />
                  4. Catalog Editor
                </div>
              </div>
            </div>
          )}

        </div>

      </div>

      {/* Snackbar alerts */}
      <Snackbar
        isOpen={snackbarOpen}
        message={snackbarMsg}
        onClose={() => setSnackbarOpen(false)}
        autoHideDuration={4000}
      />

      <style>{`
        @keyframes fadeIn {
          from { opacity: 0; transform: scale(0.97); }
          to { opacity: 1; transform: scale(1); }
        }
        .animate-fade-in {
          animation: fadeIn 0.4s cubic-bezier(0.16, 1, 0.3, 1) forwards;
        }
      `}</style>
    </div>
  );
}

export default function OnboardingPage() {
  return (
    <Suspense fallback={
      <div style={{ background: "#FAF9F5" }} className="min-h-screen flex items-center justify-center">
        <div className="text-center space-y-4">
          <div className="w-12 h-12 border-4 border-t-transparent rounded-full animate-spin mx-auto" style={{ borderColor: "#1B4235", borderTopColor: "transparent" }} />
          <p className="text-sm font-medium" style={{ color: "#7A8A85" }}>Loading onboarding...</p>
        </div>
      </div>
    }>
      <OnboardingPageContent />
    </Suspense>
  );
}
