"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { useRouter } from "next/navigation";
import { getCurrencySymbol } from "@/lib/currencies";
import Link from "next/link";
import { ArrowLeft, Save, Sparkles, Upload, X, Loader2, ArrowDown, Check, ChevronRight, ChevronLeft, Calendar, Package, Image as ImageIcon, Plus } from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

interface Category {
  _id: string;
  name: string;
}

export default function CreateProductPage() {
  const router = useRouter();

  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // State fields
  const [loading, setLoading] = useState(false);
  const [categories, setCategories] = useState<Category[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");

  // Flow wizard steps
  const [wizardStep, setWizardStep] = useState(1);

  // Step 1 Selection States
  const [newProdType, setNewProdType] = useState<"product" | "service">("product");
  const [isAdvancedProduct, setIsAdvancedProduct] = useState(false);
  const [isAdvancedService, setIsAdvancedService] = useState(false);
  const [previewTab, setPreviewTab] = useState<"card" | "details" | "specs">("card");

  // Form states (Basic details shared by all)
  const [newProdName, setNewProdName] = useState("");
  const [newProdDesc, setNewProdDesc] = useState("");
  const [newProdPrice, setNewProdPrice] = useState("");
  const [newProdPrep, setNewProdPrep] = useState("15");
  const [newProdCategory, setNewProdCategory] = useState("");
  const [newProdStatus, setNewProdStatus] = useState<"active" | "draft">("active");
  const [newProdFeatured, setNewProdFeatured] = useState(false);
  const [newProdAvailable, setNewProdAvailable] = useState(true);
  const [newProdImageName, setNewProdImageName] = useState("");
  const [newProdImageBase64, setNewProdImageBase64] = useState("");
  const [gallery, setGallery] = useState<string[]>([]);
  const [showAddCategoryModal, setShowAddCategoryModal] = useState(false);
  const [newCategoryName, setNewCategoryName] = useState("");
  const [addCategoryLoading, setAddCategoryLoading] = useState(false);

  // ----------------------------------------------------
  // STANDARD PRODUCT FIELDS
  // ----------------------------------------------------
  const [prodSku, setProdSku] = useState("");
  const [prodBarcode, setProdBarcode] = useState("");
  const [prodSubCategory, setProdSubCategory] = useState("");
  const [prodBrand, setProdBrand] = useState("");
  const [prodShortDesc, setProdShortDesc] = useState("");
  const [prodFullDesc, setProdFullDesc] = useState("");

  const [prodCostPrice, setProdCostPrice] = useState("");
  const [prodDiscountPrice, setProdDiscountPrice] = useState("");
  const [prodTaxClass, setProdTaxClass] = useState("");

  const [prodStockQuantity, setProdStockQuantity] = useState("");
  const [prodLowStockAlert, setProdLowStockAlert] = useState("");
  const [prodTrackInventory, setProdTrackInventory] = useState(true);
  const [prodAllowBackorders, setProdAllowBackorders] = useState(false);

  const [prodVideoUrl, setProdVideoUrl] = useState("");
  const [prodWeight, setProdWeight] = useState("");
  const [prodLength, setProdLength] = useState("");
  const [prodWidth, setProdWidth] = useState("");
  const [prodHeight, setProdHeight] = useState("");
  const [prodShippingClass, setProdShippingClass] = useState("");

  const [prodTags, setProdTags] = useState("");
  const [prodCollections, setProdCollections] = useState("");

  // ----------------------------------------------------
  // ADVANCED PRODUCT FIELDS
  // ----------------------------------------------------
  const [advProdId, setAdvProdId] = useState("");
  const [advProdUpc, setAdvProdUpc] = useState("");
  const [advProdGtin, setAdvProdGtin] = useState("");
  const [advProdManufacturer, setAdvProdManufacturer] = useState("");
  const [advProdVendor, setAdvProdVendor] = useState("");

  const [advComparePrice, setAdvComparePrice] = useState("");
  const [advWholesalePrice, setAdvWholesalePrice] = useState("");
  const [advMemberPrice, setAdvMemberPrice] = useState("");
  const [advDiscountRules, setAdvDiscountRules] = useState("");
  const [advTaxRules, setAdvTaxRules] = useState("");
  const [advCommission, setAdvCommission] = useState("");

  const [advReservedStock, setAdvReservedStock] = useState("");
  const [advAvailableStock, setAdvAvailableStock] = useState("");
  const [advIncomingStock, setAdvIncomingStock] = useState("");
  const [advReorderLevel, setAdvReorderLevel] = useState("");
  const [advWarehouse, setAdvWarehouse] = useState("");
  const [advShelfLocation, setAdvShelfLocation] = useState("");

  const [advSize, setAdvSize] = useState("");
  const [advColor, setAdvColor] = useState("");
  const [advMaterial, setAdvMaterial] = useState("");
  const [advStyle, setAdvStyle] = useState("");
  const [advBundle, setAdvBundle] = useState("");
  const [advCustomAttributes, setAdvCustomAttributes] = useState("");

  const [advSeoTitle, setAdvSeoTitle] = useState("");
  const [advSeoDesc, setAdvSeoDesc] = useState("");
  const [advSeoKeywords, setAdvSeoKeywords] = useState("");
  const [advSlug, setAdvSlug] = useState("");

  const [isDigitalProduct, setIsDigitalProduct] = useState(false);
  const [advDownloadUrl, setAdvDownloadUrl] = useState("");
  const [advLicenseKey, setAdvLicenseKey] = useState("");
  const [advDownloadLimit, setAdvDownloadLimit] = useState("");
  const [advExpiration, setAdvExpiration] = useState("");

  const [isSubscriptionProduct, setIsSubscriptionProduct] = useState(false);
  const [advBillingCycle, setAdvBillingCycle] = useState("monthly");
  const [advTrialPeriod, setAdvTrialPeriod] = useState("");
  const [advRenewalPrice, setAdvRenewalPrice] = useState("");

  // ----------------------------------------------------
  // STANDARD SERVICE SCHEDULING DETAILS
  // ----------------------------------------------------
  const [standardDuration, setStandardDuration] = useState("30");
  const [standardBufferTime, setStandardBufferTime] = useState("5");
  const [standardAvailableDays, setStandardAvailableDays] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri"]);
  const [standardAvailableHours, setStandardAvailableHours] = useState("09:00 - 17:00");
  const [standardBookingRequired, setStandardBookingRequired] = useState(true);
  const [standardWalkInAllowed, setStandardWalkInAllowed] = useState(false);
  const [standardMaxParticipants, setStandardMaxParticipants] = useState("1");

  // ----------------------------------------------------
  // ADVANCED SERVICE FIELDS
  // ----------------------------------------------------
  const [serviceId, setServiceId] = useState("");
  const [sku, setSku] = useState("");
  const [subCategory, setSubCategory] = useState("");
  const [tags, setTags] = useState("");

  const [hourlyPrice, setHourlyPrice] = useState("");
  const [fixedPrice, setFixedPrice] = useState("");
  const [deposit, setDeposit] = useState("");
  const [cancellationFee, setCancellationFee] = useState("");
  const [lateFee, setLateFee] = useState("");

  const [advDuration, setAdvDuration] = useState("60");
  const [prepTime, setPrepTime] = useState("10");
  const [cleanupTime, setCleanupTime] = useState("10");
  const [bufferTime, setBufferTime] = useState("15");
  const [recurringAvailability, setRecurringAvailability] = useState<string[]>(["Mon", "Tue", "Wed", "Thu", "Fri", "Sat"]);
  const [blackoutDates, setBlackoutDates] = useState("");

  const [minCapacity, setMinCapacity] = useState("1");
  const [maxCapacity, setMaxCapacity] = useState("5");
  const [groupBooking, setGroupBooking] = useState(false);

  const [areaOnline, setAreaOnline] = useState(false);
  const [areaInStore, setAreaInStore] = useState(true);
  const [areaOnSite, setAreaOnSite] = useState(false);
  const [areaHybrid, setAreaHybrid] = useState(false);
  const [coverageArea, setCoverageArea] = useState("");

  const [advanceBookingLimit, setAdvanceBookingLimit] = useState("30");
  const [cancellationWindow, setCancellationWindow] = useState("24");
  const [rescheduleWindow, setRescheduleWindow] = useState("12");
  const [approvalRequired, setApprovalRequired] = useState(false);

  const [recurringService, setRecurringService] = useState(false);
  const [subscriptionService, setSubscriptionService] = useState(false);
  const [billingCycle, setBillingCycle] = useState("monthly");
  const [membershipRequired, setMembershipRequired] = useState(false);

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  useEffect(() => {
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));

    const fetchCategories = async () => {
      try {
        const res = await fetch(apiUrl("/products/categories"), { headers: getHeaders() });
        if (res.ok) {
          const data = await res.json();
          setCategories(data);
          if (data.length > 0) {
            setNewProdCategory(data[0]._id);
          }
        }
      } catch (err) {
        triggerToast("Error fetching categories.");
      }
    };
    fetchCategories();
  }, []);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setNewProdImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setNewProdImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGalleryChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files) {
      Array.from(files).forEach(file => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setGallery(prev => [...prev, reader.result as string]);
        };
        reader.readAsDataURL(file);
      });
    }
  };

  const removeGalleryImage = (index: number) => {
    setGallery(gallery.filter((_, i) => i !== index));
  };

  // AI Catalog Writer states
  const [showAiModal, setShowAiModal] = useState(false);
  const [aiProductName, setAiProductName] = useState("");
  const [aiProductType, setAiProductType] = useState<"product" | "service">("product");
  const [aiBrandOrNiche, setAiBrandOrNiche] = useState("");
  const [aiStoreCategoryHint, setAiStoreCategoryHint] = useState("");
  const [aiRequirements, setAiRequirements] = useState("");
  const [aiLoading, setAiLoading] = useState(false);

  // AI Image Optimizer states
  const [showImageOptimizeModal, setShowImageOptimizeModal] = useState(false);
  const [aiImageDescription, setAiImageDescription] = useState("");
  const [imageOptimizeLoading, setImageOptimizeLoading] = useState(false);

  const handleAiGenerate = async () => {
    if (!aiProductName.trim()) {
      triggerToast("Please provide a name for the AI to start generating.");
      return;
    }
    setAiLoading(true);
    try {
      const res = await fetch(apiUrl("/product-content-ai/generate"), {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({
          productName: aiProductName,
          productType: aiProductType,
          storeCategoryHint: aiStoreCategoryHint || undefined,
          brandOrNiche: aiBrandOrNiche || undefined,
          targetAudienceOrRequirements: aiRequirements || undefined,
          currency: localStorage.getItem("my247_currency") || "NGN",
        }),
      });
      if (!res.ok) {
        throw new Error("Failed to generate content");
      }
      const result = await res.json();
      if (result.success && result.data) {
        const d = result.data;
        // Populate standard/advanced fields
        setNewProdName(d.productName);
        setNewProdPrice(d.possiblePrice.toString());
        
        let fullDescription = d.description;
        if (d.featuresOrInclusions && d.featuresOrInclusions.length > 0) {
          fullDescription += "\n\nKey Features / Inclusions:\n" + d.featuresOrInclusions.map((f: string) => `• ${f}`).join("\n");
        }
        if (d.specificationsOrDetails && Object.keys(d.specificationsOrDetails).length > 0) {
          fullDescription += "\n\nSpecifications:\n" + Object.entries(d.specificationsOrDetails).map(([k, v]) => `• ${k}: ${v}`).join("\n");
        }

        setNewProdDesc(fullDescription);
        setProdShortDesc(d.shortDescription);
        setProdFullDesc(fullDescription);
        
        const tagStr = d.tags ? d.tags.join(", ") : "";
        setProdTags(tagStr);
        setTags(tagStr);
        setAdvSeoTitle(d.metaTitle || "");
        setAdvSeoDesc(d.metaDescription || "");

        // Try to match category
        if (d.category) {
          const matched = categories.find(c => c.name.toLowerCase().includes(d.category.toLowerCase()));
          if (matched) {
            setNewProdCategory(matched._id);
          }
        }
        triggerToast("AI content generated and populated successfully!");
        setShowAiModal(false);
      } else {
        throw new Error(result.message || "Failed to parse API response");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error generating product content.");
    } finally {
      setAiLoading(false);
    }
  };

  const handleAiOptimizeImage = async () => {
    if (!newProdImageBase64) {
      triggerToast("Please upload an image first.");
      return;
    }
    setImageOptimizeLoading(true);
    try {
      const resBlob = await fetch(newProdImageBase64);
      const blob = await resBlob.blob();
      const file = new File([blob], newProdImageName || "image.png", { type: blob.type });

      const formData = new FormData();
      formData.append("image", file);
      if (aiImageDescription.trim()) {
        formData.append("description", aiImageDescription);
      }

      const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
      const res = await fetch(apiUrl("/image-generation-ai/optimize"), {
        method: "POST",
        headers: {
          "Authorization": `Bearer ${token}`,
        },
        body: formData,
      });

      if (!res.ok) {
        let errMsg = "Failed to optimize image";
        try {
          const errBody = await res.json();
          errMsg = errBody?.message || errBody?.error || errMsg;
        } catch { /* ignore parse error */ }
        throw new Error(errMsg);
      }
      const result = await res.json();
      if (result.success && result.data?.optimizedImageUrl) {
        setNewProdImageBase64(result.data.optimizedImageUrl);
        setNewProdImageName("optimized_" + (newProdImageName || "image.png"));
        triggerToast("Image optimized by AI successfully!");
        setShowImageOptimizeModal(false);
      } else {
        throw new Error(result.message || "Image optimization failed");
      }
    } catch (err: any) {
      triggerToast(err.message || "Error optimizing image.");
    } finally {
      setImageOptimizeLoading(false);
    }
  };

  const handleAddCategorySubmit = async () => {
    if (!newCategoryName.trim()) {
      triggerToast("Category name is required.");
      return;
    }
    setAddCategoryLoading(true);
    try {
      const res = await fetch(apiUrl("/products/categories"), {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify({ name: newCategoryName.trim() }),
      });
      if (!res.ok) {
        throw new Error("Failed to create category.");
      }
      const newCat = await res.json();
      setCategories(prev => [...prev, newCat]);
      setNewProdCategory(newCat._id);
      triggerToast(`Category "${newCategoryName}" created successfully!`);
      setNewCategoryName("");
      setShowAddCategoryModal(false);
    } catch (err: any) {
      triggerToast(err.message || "Error creating category.");
    } finally {
      setAddCategoryLoading(false);
    }
  };

  const handleSave = async (shouldEditDetails: boolean) => {
    if (!newProdName.trim() || !newProdPrice.trim()) {
      triggerToast("Name and Price are required fields.");
      return;
    }

    if (!newProdCategory) {
      triggerToast("Category is required. Please select or create a category.");
      return;
    }

    setLoading(true);

    const payload = {
      name: newProdName,
      desc: newProdType === "product" ? (prodFullDesc || newProdDesc) : newProdDesc,
      price: parseFloat(newProdPrice || "0"),
      prep: parseInt(newProdPrep || "15", 10),
      available: newProdAvailable,
      featured: newProdFeatured,
      img: newProdImageBase64,
      categoryId: newProdCategory,
      type: newProdType,
      status: newProdStatus,
      galleryImages: gallery,
      // Product specific fields
      sku: newProdType === "product" ? (prodSku || sku) : sku,
      barcode: newProdType === "product" ? prodBarcode : "",
      upc: newProdType === "product" ? advProdUpc : "",
      gtin: newProdType === "product" ? advProdGtin : "",
      brand: newProdType === "product" ? prodBrand : "",
      manufacturer: newProdType === "product" ? advProdManufacturer : "",
      vendor: newProdType === "product" ? advProdVendor : "",
      costPrice: newProdType === "product" && prodCostPrice ? parseFloat(prodCostPrice) : undefined,
      discountPrice: newProdType === "product" && prodDiscountPrice ? parseFloat(prodDiscountPrice) : undefined,
      comparePrice: newProdType === "product" && advComparePrice ? parseFloat(advComparePrice) : undefined,
      wholesalePrice: newProdType === "product" && advWholesalePrice ? parseFloat(advWholesalePrice) : undefined,
      memberPrice: newProdType === "product" && advMemberPrice ? parseFloat(advMemberPrice) : undefined,
      taxClass: newProdType === "product" ? prodTaxClass : "",
      trackInventory: newProdType === "product" ? prodTrackInventory : false,
      stockQuantity: newProdType === "product" && prodStockQuantity ? parseInt(prodStockQuantity, 10) : 0,
      lowStockAlert: newProdType === "product" && prodLowStockAlert ? parseInt(prodLowStockAlert, 10) : 5,
      allowBackorders: newProdType === "product" ? prodAllowBackorders : false,
      weight: newProdType === "product" && prodWeight ? parseFloat(prodWeight) : undefined,
      length: newProdType === "product" && prodLength ? parseFloat(prodLength) : undefined,
      width: newProdType === "product" && prodWidth ? parseFloat(prodWidth) : undefined,
      height: newProdType === "product" && prodHeight ? parseFloat(prodHeight) : undefined,
      shippingClass: newProdType === "product" ? prodShippingClass : "",
      tags: (newProdType === "product" ? (prodTags || tags) : tags).split(",").map(t => t.trim()).filter(Boolean),
      collections: prodCollections.split(",").map(t => t.trim()).filter(Boolean),
      seoTitle: advSeoTitle,
      seoDesc: advSeoDesc,
      seoKeywords: advSeoKeywords.split(",").map(t => t.trim()).filter(Boolean),
      slug: advSlug,
      // Service specific fields
      hourlyPrice: newProdType === "service" && hourlyPrice ? parseFloat(hourlyPrice) : undefined,
      fixedPrice: newProdType === "service" && fixedPrice ? parseFloat(fixedPrice) : undefined,
      deposit: newProdType === "service" && deposit ? parseFloat(deposit) : undefined,
      cancellationFee: newProdType === "service" && cancellationFee ? parseFloat(cancellationFee) : undefined,
      lateFee: newProdType === "service" && lateFee ? parseFloat(lateFee) : undefined,
      duration: newProdType === "service" ? parseInt(standardDuration || advDuration || "30", 10) : undefined,
      prepTime: newProdType === "service" && prepTime ? parseInt(prepTime, 10) : undefined,
      cleanupTime: newProdType === "service" && cleanupTime ? parseInt(cleanupTime, 10) : undefined,
      bufferTime: newProdType === "service" ? parseInt(standardBufferTime || bufferTime || "5", 10) : undefined,
      availableDays: newProdType === "service" ? (isAdvancedService ? recurringAvailability : standardAvailableDays) : [],
      availableHours: newProdType === "service" ? [standardAvailableHours] : [],
      blackoutDates: newProdType === "service" ? blackoutDates.split(",").map(d => d.trim()).filter(Boolean) : [],
      bookingRequired: newProdType === "service" ? (isAdvancedService ? true : standardBookingRequired) : false,
      walkInAllowed: newProdType === "service" ? (isAdvancedService ? false : standardWalkInAllowed) : true,
      maxParticipants: newProdType === "service" ? parseInt(standardMaxParticipants || maxCapacity || "1", 10) : 1,
      groupBooking: newProdType === "service" ? groupBooking : false,
      serviceAreas: newProdType === "service" ? [
        areaOnline && "online",
        areaInStore && "instore",
        areaOnSite && "onsite",
        areaHybrid && "hybrid"
      ].filter(Boolean) as string[] : [],
      coverageArea: newProdType === "service" ? coverageArea : "",
      advanceBookingLimit: newProdType === "service" && advanceBookingLimit ? parseInt(advanceBookingLimit, 10) : undefined,
      cancellationWindow: newProdType === "service" && cancellationWindow ? parseInt(cancellationWindow, 10) : undefined,
      rescheduleWindow: newProdType === "service" && rescheduleWindow ? parseInt(rescheduleWindow, 10) : undefined,
      approvalRequired: newProdType === "service" ? approvalRequired : false,
    };

    try {
      const res = await fetch(apiUrl("/products/products"), {
        method: "POST",
        headers: getHeaders(),
        body: JSON.stringify(payload),
      });

      if (!res.ok) throw new Error("Failed to create product/service");
      const createdItem = await res.json();
      triggerToast(`Added "${newProdName}" successfully!`);

      setTimeout(() => {
        if (shouldEditDetails) {
          router.push(`/dashboard/products/${createdItem._id}`);
        } else {
          router.push("/dashboard/products");
        }
      }, 500);
    } catch (err: any) {
      triggerToast(err.message || "Error creating product/service");
    } finally {
      setLoading(false);
    }
  };

  const getStepsCount = () => {
    if (newProdType === "product") {
      return isAdvancedProduct ? 7 : 5;
    }
    return isAdvancedService ? 6 : 4;
  };

  const getStepName = () => {
    if (wizardStep === 1) return "Item Classification";
    
    if (newProdType === "product") {
      if (isAdvancedProduct) {
        if (wizardStep === 2) return "General & Product IDs";
        if (wizardStep === 3) return "Advanced Pricing Models";
        if (wizardStep === 4) return "Advanced Inventory & Warehouse";
        if (wizardStep === 5) return "Variants & Custom Attributes";
        if (wizardStep === 6) return "SEO Title, Slug & Keywords";
        if (wizardStep === 7) return "Digital Downloads & Subscriptions";
      } else {
        if (wizardStep === 2) return "Basic Product Information";
        if (wizardStep === 3) return "Pricing & Inventory Settings";
        if (wizardStep === 4) return "Media Uploads & Shipping Specs";
        if (wizardStep === 5) return "Product Visibility & Collections";
      }
    } else {
      if (isAdvancedService) {
        if (wizardStep === 2) return "Service Info & Gallery";
        if (wizardStep === 3) return "Advanced Pricing & Fees";
        if (wizardStep === 4) return "Scheduling Slot Parameters";
        if (wizardStep === 5) return "Capacity, Areas & Rules";
        if (wizardStep === 6) return "Subscriptions & Memberships";
      } else {
        if (wizardStep === 2) return "Service Info & Media";
        if (wizardStep === 3) return "Timing & Scheduling";
        if (wizardStep === 4) return "Booking Settings & Save";
      }
    }
    return "";
  };

  const handleNextStep = () => {
    if (wizardStep === 1) {
      setWizardStep(2);
      return;
    }

    // validations
    if (wizardStep === 2 && !newProdName.trim()) {
      triggerToast("Product/Service name is required.");
      return;
    }

    setWizardStep(prev => prev + 1);
  };

  const handlePrevStep = () => {
    setWizardStep(prev => prev - 1);
  };

  const toggleDaySelection = (day: string, stateSetter: React.Dispatch<React.SetStateAction<string[]>>) => {
    stateSetter(prev => prev.includes(day) ? prev.filter(d => d !== day) : [...prev, day]);
  };

  const totalSteps = getStepsCount();

  return (
    <div className="p-6 w-full space-y-6 font-sans text-[#111111]">
      
      {/* Header back navigation */}
      <div className="flex items-center justify-between border-b border-[#EAEAEA] pb-4">
        <div className="space-y-1">
          <Link href="/dashboard/products" className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#6E6E6E] hover:text-[#1769FF] transition-colors">
            <ArrowLeft className="w-4 h-4" /> Back to Catalog
          </Link>
          <h1 className="text-xl font-bold text-[#111111] flex items-center gap-2 mt-1">
            Create Catalog Item
            <span className="text-xs bg-[#1769FF]/10 text-[#1769FF] px-2 py-0.5 rounded-full uppercase tracking-wider font-extrabold">
              {newProdType === "product" ? (isAdvancedProduct ? "Advanced Product Wizard" : "Standard Product Wizard") : (isAdvancedService ? "Advanced Service Wizard" : "Standard Service Wizard")}
            </span>
          </h1>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT COLUMN: Main Form Stepper wizard */}
        <div className="lg:col-span-2 space-y-6">
          <div className="bg-white border border-[#EAEAEA] rounded-2xl p-6 shadow-sm space-y-6">
            
            {/* Wizard Steps Timeline Header */}
            <div className="flex justify-between items-center pb-4 border-b border-[#EAEAEA]">
              <div className="flex items-center gap-2">
                <span className="text-xs bg-[#1769FF]/10 text-[#1769FF] font-bold px-2 py-0.5 rounded-lg">Step {wizardStep} of {totalSteps}</span>
                <span className="text-xs font-bold text-[#6E6E6E]">{getStepName()}</span>
              </div>
              
              {/* Stepper Dots Indicator */}
              <div className="flex items-center gap-1.5">
                {Array.from({ length: totalSteps }, (_, i) => i + 1).map(step => (
                  <div
                    key={step}
                    className={`h-2 rounded-full transition-all duration-300 ${
                      step === wizardStep 
                        ? "w-6 bg-[#1769FF]" 
                        : step < wizardStep 
                          ? "w-2 bg-[#2ECC71]" 
                          : "w-2 bg-[#EAEAEA]"
                    }`}
                  />
                ))}
              </div>
            </div>

            {/* STEP 1: ITEM CLASSIFICATION */}
            {wizardStep === 1 && (
              <div className="space-y-6 animate-fadeIn">
                <div className="text-center space-y-1.5 py-2">
                  <h2 className="text-lg font-bold text-[#111111]">What type of catalog item are you creating?</h2>
                  <p className="text-xs text-[#6E6E6E]">Select item type to launch the tailored multi-step onboarding helper.</p>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  {/* Product Card Option */}
                  <div
                    onClick={() => {
                      setNewProdType("product");
                    }}
                    className={`border-2 rounded-2xl p-5 flex flex-col gap-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden ${
                      newProdType === "product"
                        ? "border-[#1769FF] bg-[#E6EEFF]/25 shadow-sm"
                        : "border-[#EAEAEA] bg-white hover:border-[#6E6E6E]/30"
                    }`}
                  >
                    {newProdType === "product" && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-[#1769FF] rounded-full flex items-center justify-center text-white">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                    <div className="w-10 h-10 bg-[#1769FF]/10 text-[#1769FF] rounded-xl flex items-center justify-center">
                      <Package className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#111111]">Physical Product</h3>
                      <p className="text-[11px] text-[#6E6E6E] mt-1 leading-relaxed">
                        Physical goods, food items, drinks, or standard commodities with inventory counts and shipping weights.
                      </p>
                    </div>
                  </div>

                  {/* Service Card Option */}
                  <div
                    onClick={() => {
                      setNewProdType("service");
                    }}
                    className={`border-2 rounded-2xl p-5 flex flex-col gap-3 cursor-pointer transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md relative overflow-hidden ${
                      newProdType === "service"
                        ? "border-[#2ECC71] bg-emerald-50/25 shadow-sm"
                        : "border-[#EAEAEA] bg-white hover:border-[#6E6E6E]/30"
                    }`}
                  >
                    {newProdType === "service" && (
                      <div className="absolute top-2 right-2 w-4 h-4 bg-[#2ECC71] rounded-full flex items-center justify-center text-white">
                        <Check className="w-2.5 h-2.5" />
                      </div>
                    )}
                    <div className="w-10 h-10 bg-[#2ECC71]/10 text-[#2ECC71] rounded-xl flex items-center justify-center">
                      <Calendar className="w-5 h-5" />
                    </div>
                    <div>
                      <h3 className="text-sm font-bold text-[#111111]">Service or Booking</h3>
                      <p className="text-[11px] text-[#6E6E6E] mt-1 leading-relaxed">
                        Bookable calendar events, salon sessions, hourly consultations, home services, or subscription memberships.
                      </p>
                    </div>
                  </div>
                </div>

                {/* Sub-Selection for Product */}
                {newProdType === "product" && (
                  <div className="p-4 bg-[#F7F7F7] border border-[#EAEAEA] rounded-2xl flex flex-col gap-3 animate-fadeIn">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6E6E]">Select Product Complexity</h4>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAdvancedProduct(false)}
                        className={`flex-1 p-3 rounded-xl border text-left transition-all ${
                          !isAdvancedProduct 
                            ? "bg-white border-[#1769FF] shadow-sm" 
                            : "bg-[#F2F4F7] border-transparent hover:bg-[#EAEAEA]"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#111111]">Standard Product</span>
                        <span className="text-[10px] text-[#6E6E6E] mt-0.5 block leading-normal">
                          Detailed basics: name, SKU, price, stock counts, shipping weight, featured media.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAdvancedProduct(true)}
                        className={`flex-1 p-3 rounded-xl border text-left transition-all ${
                          isAdvancedProduct 
                            ? "bg-white border-[#1769FF] shadow-sm animate-pulse" 
                            : "bg-[#F2F4F7] border-transparent hover:bg-[#EAEAEA]"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#111111]">Advanced Product</span>
                        <span className="text-[10px] text-[#6E6E6E] mt-0.5 block leading-normal">
                          Add variant sizes/colors, member discounts, reorder alerts, SEO settings, digital downloads, or renewal pricing.
                        </span>
                      </button>
                    </div>
                  </div>
                )}

                {/* Sub-Selection for Service */}
                {newProdType === "service" && (
                  <div className="p-4 bg-[#F7F7F7] border border-[#EAEAEA] rounded-2xl flex flex-col gap-3 animate-fadeIn">
                    <h4 className="text-xs font-bold uppercase tracking-wider text-[#6E6E6E]">Select Service Complexity</h4>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setIsAdvancedService(false)}
                        className={`flex-1 p-3 rounded-xl border text-left transition-all ${
                          !isAdvancedService 
                            ? "bg-white border-[#2ECC71] shadow-sm" 
                            : "bg-[#F2F4F7] border-transparent hover:bg-[#EAEAEA]"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#111111]">Standard Service</span>
                        <span className="text-[10px] text-[#6E6E6E] mt-0.5 block leading-normal">
                          Simple slot duration, buffer, available hours, and capacity limits.
                        </span>
                      </button>

                      <button
                        type="button"
                        onClick={() => setIsAdvancedService(true)}
                        className={`flex-1 p-3 rounded-xl border text-left transition-all ${
                          isAdvancedService 
                            ? "bg-white border-[#1769FF] shadow-sm" 
                            : "bg-[#F2F4F7] border-transparent hover:bg-[#EAEAEA]"
                        }`}
                      >
                        <span className="text-xs font-bold block text-[#111111]">Advanced Service</span>
                        <span className="text-[10px] text-[#6E6E6E] mt-0.5 block leading-normal">
                          Multi-tier pricing, hourly deposits, cancellation fees, blackout dates, and recurring billing.
                        </span>
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}

            {/* ==================== STANDARD PRODUCT MULTI-STEP WIZARD ==================== */}
            {newProdType === "product" && !isAdvancedProduct && (
              <>
                {/* Step 2: Basic Info */}
                {wizardStep === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <TextField 
                          label="Product Name *" 
                          placeholder="e.g. Vintage Leather Jacket" 
                          value={newProdName} 
                          onChange={e => setNewProdName(e.target.value)} 
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAiProductName(newProdName);
                          setAiProductType("product");
                          setShowAiModal(true);
                        }}
                        className="h-[42px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-extrabold px-4 rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md mb-0.5 border-none"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Autowrite</span>
                      </button>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="SKU Reference" placeholder="e.g. SKU-JKT-L" value={prodSku} onChange={e => setProdSku(e.target.value)} />
                      <TextField label="Barcode (EAN/UPC)" placeholder="e.g. 501234567890" value={prodBarcode} onChange={e => setProdBarcode(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4">
                      <div className="w-full flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-semibold text-[#111111]">Category *</label>
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryModal(true)}
                            className="text-[10px] font-bold text-[#1769FF] hover:underline cursor-pointer"
                          >
                            + Add
                          </button>
                        </div>
                        {categories.length > 0 ? (
                          <div className="relative flex items-center border rounded-xl overflow-hidden border-[#EAEAEA] bg-[#F2F4F7] focus-within:bg-white focus-within:border-[#1769FF]/40">
                            <select value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)} className="w-full bg-transparent text-xs text-[#111111] outline-none border-none py-2.5 px-4 cursor-pointer appearance-none font-semibold">
                              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#6E6E6E]"><ArrowDown className="w-3.5 h-3.5" /></div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryModal(true)}
                            className="w-full border border-dashed border-[#1769FF]/30 hover:border-[#1769FF] rounded-xl py-2 px-3 bg-white text-center text-[11px] font-bold text-[#1769FF] transition-all cursor-pointer"
                          >
                            + Create Category
                          </button>
                        )}
                      </div>
                      <TextField label="Sub Category" placeholder="e.g. Outerwear" value={prodSubCategory} onChange={e => setProdSubCategory(e.target.value)} />
                      <TextField label="Brand Name" placeholder="e.g. Levi's" value={prodBrand} onChange={e => setProdBrand(e.target.value)} />
                    </div>
                    <TextField label="Short Description" placeholder="One sentence summary..." value={prodShortDesc} onChange={e => setProdShortDesc(e.target.value)} />
                    <TextField label="Full Description" type="textarea" rows={3} placeholder="Detailed product details..." value={prodFullDesc} onChange={e => setProdFullDesc(e.target.value)} />
                  </div>
                )}

                {/* Step 3: Pricing & Inventory */}
                {wizardStep === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label={`Selling Price * (${currencySymbol})`} type="number" placeholder="0.00" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                      <TextField label={`Cost Price (${currencySymbol})`} type="number" placeholder="0.00" value={prodCostPrice} onChange={e => setProdCostPrice(e.target.value)} />
                      <TextField label={`Discount Price (${currencySymbol})`} type="number" placeholder="0.00" value={prodDiscountPrice} onChange={e => setProdDiscountPrice(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="Tax Class / Tier" placeholder="e.g. Standard VAT 20%" value={prodTaxClass} onChange={e => setProdTaxClass(e.target.value)} />
                      <TextField label="Stock Quantity" type="number" placeholder="e.g. 50" value={prodStockQuantity} onChange={e => setProdStockQuantity(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <TextField label="Low Stock Warning Limit" type="number" placeholder="e.g. 5" value={prodLowStockAlert} onChange={e => setProdLowStockAlert(e.target.value)} />
                      <div className="flex flex-col gap-2 pt-6">
                        <Checkbox label="Track Stock Levels" checked={prodTrackInventory} onChange={setProdTrackInventory} />
                        <Checkbox label="Allow Customer Backorders" checked={prodAllowBackorders} onChange={setProdAllowBackorders} />
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Media & Shipping */}
                {wizardStep === 4 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="w-full flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-[#111111]">Featured Product Image</label>
                        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="std-prod-img" />
                        <label htmlFor="std-prod-img" className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-bold rounded-xl cursor-pointer text-center">Upload Image</label>
                        {newProdImageBase64 && (
                          <div className="flex items-center gap-3 mt-1.5 bg-[#F7F7F7] p-2 rounded-xl border border-[#EAEAEA]">
                            <img src={newProdImageBase64} alt="Thumb" className="w-12 h-12 object-cover rounded-lg border border-[#EAEAEA]" />
                            <button
                              type="button"
                              onClick={() => {
                                setAiImageDescription("");
                                setShowImageOptimizeModal(true);
                              }}
                              className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer border-none shadow-sm"
                            >
                              <Sparkles className="w-3 h-3" />
                              <span>AI Optimize Image</span>
                            </button>
                          </div>
                        )}
                      </div>
                      <div className="w-full flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-[#111111]">Product Video URL</label>
                        <TextField placeholder="e.g. https://youtube.com/embed/..." value={prodVideoUrl} onChange={e => setProdVideoUrl(e.target.value)} />
                      </div>
                    </div>

                    <div className="w-full flex flex-col gap-1.5 border-t pt-3">
                      <label className="text-xs font-semibold text-[#111111]">Gallery Images</label>
                      <input type="file" accept="image/*" multiple onChange={handleGalleryChange} className="hidden" id="std-gallery" />
                      <label htmlFor="std-gallery" className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-bold rounded-xl cursor-pointer text-center">Add Photos</label>
                      {gallery.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {gallery.map((img, i) => (
                            <div key={i} className="relative w-12 h-12 rounded-xl overflow-hidden border"><img src={img} className="w-full h-full object-cover" /><button type="button" onClick={() => removeGalleryImage(i)} className="absolute top-0 right-0 bg-red-600 text-white rounded-full p-0.5 text-[8px]">X</button></div>
                          ))}
                        </div>
                      )}
                    </div>

                    <div className="grid grid-cols-4 gap-4 border-t pt-4">
                      <TextField label="Weight (kg)" type="number" placeholder="1.2" value={prodWeight} onChange={e => setProdWeight(e.target.value)} />
                      <TextField label="Length (cm)" type="number" placeholder="30" value={prodLength} onChange={e => setProdLength(e.target.value)} />
                      <TextField label="Width (cm)" type="number" placeholder="20" value={prodWidth} onChange={e => setProdWidth(e.target.value)} />
                      <TextField label="Height (cm)" type="number" placeholder="5" value={prodHeight} onChange={e => setProdHeight(e.target.value)} />
                    </div>
                    <TextField label="Shipping Class Override" placeholder="e.g. Fragile Heavy Handling" value={prodShippingClass} onChange={e => setProdShippingClass(e.target.value)} />
                  </div>
                )}

                {/* Step 5: Visibility & Tags */}
                {wizardStep === 5 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4">
                      <div className="w-full flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-[#111111]">Listing Status</label>
                        <select value={newProdStatus} onChange={e => setNewProdStatus(e.target.value as any)} className="w-full bg-[#F2F4F7] border rounded-xl text-xs py-2.5 px-4 outline-none font-semibold">
                          <option value="active">Active</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                      <div className="flex flex-col gap-2 pt-6">
                        <Checkbox label="Featured item on storefront" checked={newProdFeatured} onChange={setNewProdFeatured} />
                        <Checkbox label="Available immediately for clients" checked={newProdAvailable} onChange={setNewProdAvailable} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <TextField label="Product Tags (Comma separated)" placeholder="e.g. vintage, leather, winter" value={prodTags} onChange={e => setProdTags(e.target.value)} />
                      <TextField label="Product Collections" placeholder="e.g. Winter Sale 2026" value={prodCollections} onChange={e => setProdCollections(e.target.value)} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==================== ADVANCED PRODUCT MULTI-STEP WIZARD ==================== */}
            {newProdType === "product" && isAdvancedProduct && (
              <>
                {/* Step 2: General & IDs */}
                {wizardStep === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4 items-end">
                      <div className="col-span-1">
                        <TextField label="Product Name *" placeholder="e.g. Custom Mechanical Keyboard" value={newProdName} onChange={e => setNewProdName(e.target.value)} />
                      </div>
                      <div className="col-span-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAiProductName(newProdName);
                            setAiProductType("product");
                            setShowAiModal(true);
                          }}
                          className="w-full h-[42px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-extrabold px-3 rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md border-none mb-0.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AI Autowrite</span>
                        </button>
                      </div>
                      <div className="col-span-1">
                        <TextField label="Product Unique ID" placeholder="e.g. PROD-KBD-99" value={advProdId} onChange={e => setAdvProdId(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-4 gap-4">
                      <TextField label="SKU" placeholder="SKU-100" value={sku} onChange={e => setSku(e.target.value)} />
                      <TextField label="Barcode" placeholder="EAN" value={prodBarcode} onChange={e => setProdBarcode(e.target.value)} />
                      <TextField label="UPC Code" placeholder="UPC" value={advProdUpc} onChange={e => setAdvProdUpc(e.target.value)} />
                      <TextField label="GTIN Code" placeholder="GTIN" value={advProdGtin} onChange={e => setAdvProdGtin(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-3">
                      <TextField label="Brand" placeholder="Logitech" value={prodBrand} onChange={e => setProdBrand(e.target.value)} />
                      <TextField label="Manufacturer" placeholder="Manufacturer Inc" value={advProdManufacturer} onChange={e => setAdvProdManufacturer(e.target.value)} />
                      <TextField label="Vendor" placeholder="Wholesale Ltd" value={advProdVendor} onChange={e => setAdvProdVendor(e.target.value)} />
                    </div>
                    <TextField label="General Details Description" type="textarea" rows={2} placeholder="Description..." value={newProdDesc} onChange={e => setNewProdDesc(e.target.value)} />
                  </div>
                )}

                {/* Step 3: Advanced Pricing */}
                {wizardStep === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label={`Selling Price * (${currencySymbol})`} type="number" placeholder="0.00" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                      <TextField label={`Cost Price (${currencySymbol})`} type="number" placeholder="0.00" value={prodCostPrice} onChange={e => setProdCostPrice(e.target.value)} />
                      <TextField label={`Compare Price (${currencySymbol})`} type="number" placeholder="0.00" value={advComparePrice} onChange={e => setAdvComparePrice(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <TextField label={`Wholesale Price (${currencySymbol})`} type="number" placeholder="0.00" value={advWholesalePrice} onChange={e => setAdvWholesalePrice(e.target.value)} />
                      <TextField label={`Membership Portal Price (${currencySymbol})`} type="number" placeholder="0.00" value={advMemberPrice} onChange={e => setAdvMemberPrice(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                      <TextField label="Custom Discount Rules" placeholder="e.g. Buy 2 get 10% off" value={advDiscountRules} onChange={e => setAdvDiscountRules(e.target.value)} />
                      <TextField label="Tax Code/Rules Override" placeholder="e.g. TAX_CODE_VAT_EXEMPT" value={advTaxRules} onChange={e => setAdvTaxRules(e.target.value)} />
                      <TextField label="Commission Rate (%)" type="number" placeholder="10" value={advCommission} onChange={e => setAdvCommission(e.target.value)} />
                    </div>
                  </div>
                )}

                {/* Step 4: Advanced Inventory */}
                {wizardStep === 4 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label="Total Stock Quantity" type="number" placeholder="100" value={prodStockQuantity} onChange={e => setProdStockQuantity(e.target.value)} />
                      <TextField label="Reserved Stock" type="number" placeholder="5" value={advReservedStock} onChange={e => setAdvReservedStock(e.target.value)} />
                      <TextField label="Available Stock" type="number" placeholder="95" value={advAvailableStock} onChange={e => setAdvAvailableStock(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                      <TextField label="Incoming Shipment Stock" type="number" placeholder="25" value={advIncomingStock} onChange={e => setAdvIncomingStock(e.target.value)} />
                      <TextField label="Reorder Threshold Alert Limit" type="number" placeholder="10" value={advReorderLevel} onChange={e => setAdvReorderLevel(e.target.value)} />
                      <div className="flex items-center pt-6"><Checkbox label="Track Stock Levels" checked={prodTrackInventory} onChange={setProdTrackInventory} /></div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <TextField label="Fulfillment Warehouse" placeholder="Warehouse A - East Wing" value={advWarehouse} onChange={e => setAdvWarehouse(e.target.value)} />
                      <TextField label="Shelf Location Bin Reference" placeholder="Aisle 4 - Shelf B - Bin 12" value={advShelfLocation} onChange={e => setAdvShelfLocation(e.target.value)} />
                    </div>
                  </div>
                )}

                {/* Step 5: Variants & Attributes */}
                {wizardStep === 5 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="Size Variants (Comma separated)" placeholder="S, M, L, XL" value={advSize} onChange={e => setAdvSize(e.target.value)} />
                      <TextField label="Color Variants (Comma separated)" placeholder="Red, Blue, Matte Black" value={advColor} onChange={e => setAdvColor(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-3">
                      <TextField label="Material Type" placeholder="Aluminium, PBT Plastic" value={advMaterial} onChange={e => setAdvMaterial(e.target.value)} />
                      <TextField label="Weight (kg)" placeholder="1.5" value={prodWeight} onChange={e => setProdWeight(e.target.value)} />
                      <TextField label="Product Design/Style" placeholder="Cyberpunk Aesthetic" value={advStyle} onChange={e => setAdvStyle(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-3">
                      <TextField label="Bundle Contents Included" placeholder="e.g. Keycap puller, USB-C Cable" value={advBundle} onChange={e => setAdvBundle(e.target.value)} />
                      <TextField label="Custom Attributes Metadata (JSON or comma tags)" placeholder="e.g. switchType: linear, layout: ANSI" value={advCustomAttributes} onChange={e => setAdvCustomAttributes(e.target.value)} />
                    </div>
                  </div>
                )}

                {/* Step 6: SEO Settings */}
                {wizardStep === 6 && (
                  <div className="space-y-4 animate-fadeIn">
                    <TextField label="SEO Meta Title" placeholder="Custom Mechanical Keyboard - Premium Shop" value={advSeoTitle} onChange={e => setAdvSeoTitle(e.target.value)} />
                    <TextField label="SEO Meta Description" type="textarea" rows={2} placeholder="Buy the ultimate custom mechanical keyboard with hot-swappable switches..." value={advSeoDesc} onChange={e => setAdvSeoDesc(e.target.value)} />
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="SEO Focus Keywords (Comma separated)" placeholder="keyboard, mechanical, custom keys" value={advSeoKeywords} onChange={e => setAdvSeoKeywords(e.target.value)} />
                      <TextField label="Custom URL Slug Path" placeholder="custom-mechanical-keyboard-premium" value={advSlug} onChange={e => setAdvSlug(e.target.value)} />
                    </div>
                  </div>
                )}

                {/* Step 7: Digital & Subscription settings */}
                {wizardStep === 7 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex gap-4 p-4 bg-[#F2F4F7] rounded-2xl border border-[#EAEAEA]">
                      <Checkbox label="Is this a Digital Download Product?" checked={isDigitalProduct} onChange={setIsDigitalProduct} />
                      <Checkbox label="Is this a Recurring Subscription Product?" checked={isSubscriptionProduct} onChange={setIsSubscriptionProduct} />
                    </div>

                    {isDigitalProduct && (
                      <div className="p-4 border border-[#EAEAEA] rounded-2xl space-y-3 bg-white animate-fadeIn">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Digital File Parameters</h4>
                        <TextField label="Secure File Download URL" placeholder="https://secure-downloads.my247.shop/file.zip" value={advDownloadUrl} onChange={e => setAdvDownloadUrl(e.target.value)} />
                        <div className="grid grid-cols-3 gap-4">
                          <TextField label="Unlock License Key Generator" placeholder="e.g. LICENSE-KEY-AUTO" value={advLicenseKey} onChange={e => setAdvLicenseKey(e.target.value)} />
                          <TextField label="Maximum Download Limit" type="number" placeholder="5" value={advDownloadLimit} onChange={e => setAdvDownloadLimit(e.target.value)} />
                          <TextField label="Expiration Period (e.g. 30 days)" placeholder="30 days" value={advExpiration} onChange={e => setAdvExpiration(e.target.value)} />
                        </div>
                      </div>
                    )}

                    {isSubscriptionProduct && (
                      <div className="p-4 border border-[#EAEAEA] rounded-2xl space-y-3 bg-white animate-fadeIn">
                        <h4 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Subscription Rules</h4>
                        <div className="grid grid-cols-3 gap-4">
                          <div className="flex flex-col gap-1.5">
                            <label className="text-xs font-semibold text-[#111111]">Billing Cycle *</label>
                            <select value={advBillingCycle} onChange={e => setAdvBillingCycle(e.target.value)} className="w-full bg-[#F2F4F7] border rounded-xl text-xs py-2.5 px-4 outline-none font-semibold">
                              <option value="weekly">Weekly</option>
                              <option value="monthly">Monthly</option>
                              <option value="quarterly">Quarterly</option>
                              <option value="yearly">Yearly</option>
                            </select>
                          </div>
                          <TextField label="Trial Period Days" placeholder="e.g. 7 days trial" value={advTrialPeriod} onChange={e => setAdvTrialPeriod(e.target.value)} />
                          <TextField label={`Renewal Price (${currencySymbol})`} type="number" placeholder="0.00" value={advRenewalPrice} onChange={e => setAdvRenewalPrice(e.target.value)} />
                        </div>
                      </div>
                    )}

                    <div className="flex flex-col gap-2 pt-2 border-t border-[#EAEAEA]">
                      <Checkbox label="Featured item on storefront banner" checked={newProdFeatured} onChange={setNewProdFeatured} />
                      <Checkbox label="Available immediately for clients online" checked={newProdAvailable} onChange={setNewProdAvailable} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==================== STANDARD SERVICE MULTI-STEP WIZARD ==================== */}
            {newProdType === "service" && !isAdvancedService && (
              <>
                {/* Step 2: Info */}
                {wizardStep === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="flex gap-2 items-end">
                      <div className="flex-1">
                        <TextField 
                          label="Service Name *" 
                          placeholder="e.g. Standard Haircut" 
                          value={newProdName} 
                          onChange={e => setNewProdName(e.target.value)} 
                        />
                      </div>
                      <button
                        type="button"
                        onClick={() => {
                          setAiProductName(newProdName);
                          setAiProductType("service");
                          setShowAiModal(true);
                        }}
                        className="h-[42px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-extrabold px-4 rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center gap-1.5 cursor-pointer shadow-md mb-0.5"
                      >
                        <Sparkles className="w-3.5 h-3.5" />
                        <span>AI Autowrite</span>
                      </button>
                    </div>
                    <TextField 
                      label="Description" 
                      type="textarea"
                      rows={3}
                      placeholder="Write a brief overview of the standard service scope..." 
                      value={newProdDesc} 
                      onChange={e => setNewProdDesc(e.target.value)} 
                    />

                    <div className="w-full flex flex-col gap-1.5">
                      <div className="flex justify-between items-center">
                        <label className="text-xs font-semibold text-[#111111]">Category *</label>
                        <button
                          type="button"
                          onClick={() => setShowAddCategoryModal(true)}
                          className="text-[10px] font-bold text-[#1769FF] hover:underline cursor-pointer"
                        >
                          + Add
                        </button>
                      </div>
                      {categories.length > 0 ? (
                        <div className="relative flex items-center border rounded-xl overflow-hidden border-[#EAEAEA] bg-[#F2F4F7] focus-within:bg-white focus-within:border-[#1769FF]/40">
                          <select value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)} className="w-full bg-transparent text-xs text-[#111111] outline-none border-none py-2.5 px-4 cursor-pointer appearance-none font-semibold">
                            {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                          </select>
                          <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#6E6E6E]"><ArrowDown className="w-3.5 h-3.5" /></div>
                        </div>
                      ) : (
                        <button
                          type="button"
                          onClick={() => setShowAddCategoryModal(true)}
                          className="w-full border border-dashed border-[#1769FF]/30 hover:border-[#1769FF] rounded-xl py-2 px-3 bg-white text-center text-[11px] font-bold text-[#1769FF] transition-all cursor-pointer"
                        >
                          + Create Category
                        </button>
                      )}
                    </div>

                    <div className="w-full flex flex-col gap-1.5 pt-2">
                      <label className="text-xs font-semibold text-[#111111]">Featured Service Image</label>
                      <div className="flex items-center gap-3">
                        <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="srv-img" />
                        <label htmlFor="srv-img" className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-bold rounded-xl cursor-pointer transition-colors border border-transparent">
                          Choose File
                        </label>
                        {newProdImageName && <span className="text-[10px] text-[#6E6E6E] truncate max-w-[200px]">{newProdImageName}</span>}
                      </div>
                      {newProdImageBase64 && (
                        <div className="flex items-center gap-3 mt-1.5 bg-[#F7F7F7] p-2 rounded-xl border border-[#EAEAEA] w-fit">
                          <div className="relative w-16 h-16 rounded-lg overflow-hidden border border-[#EAEAEA]">
                            <img src={newProdImageBase64} alt="Preview" className="w-full h-full object-cover" />
                            <button type="button" onClick={() => { setNewProdImageName(""); setNewProdImageBase64(""); }} className="absolute top-1 right-1 bg-black/60 text-white rounded-full p-0.5"><X className="w-2.5 h-2.5" /></button>
                          </div>
                          <button
                            type="button"
                            onClick={() => {
                              setAiImageDescription("");
                              setShowImageOptimizeModal(true);
                            }}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer border-none shadow-sm h-fit"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>AI Optimize Image</span>
                          </button>
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Slots & Hours */}
                {wizardStep === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label={`Base Price * (${currencySymbol})`} type="number" placeholder="0.00" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                      <TextField label="Duration (mins)" type="number" placeholder="30" value={standardDuration} onChange={e => setStandardDuration(e.target.value)} />
                      <TextField label="Buffer Time (mins)" type="number" placeholder="5" value={standardBufferTime} onChange={e => setStandardBufferTime(e.target.value)} />
                    </div>

                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="Available Hours" placeholder="e.g. 09:00 - 17:00" value={standardAvailableHours} onChange={e => setStandardAvailableHours(e.target.value)} />
                      <div className="w-full flex flex-col gap-1.5">
                        <label className="text-xs font-semibold text-[#111111]">Status</label>
                        <select value={newProdStatus} onChange={e => setNewProdStatus(e.target.value as any)} className="w-full bg-[#F2F4F7] border rounded-xl text-xs py-2.5 px-4 outline-none font-semibold">
                          <option value="active">Active</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                    </div>

                    <div className="w-full flex flex-col gap-2">
                      <label className="text-xs font-semibold text-[#111111]">Available Days</label>
                      <div className="flex flex-wrap gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => {
                          const isSelected = standardAvailableDays.includes(day);
                          return (
                            <button key={day} type="button" onClick={() => toggleDaySelection(day, setStandardAvailableDays)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${isSelected ? "bg-[#2ECC71] border-transparent text-white shadow-sm font-bold" : "bg-white border-[#EAEAEA] text-[#6E6E6E] hover:bg-[#F2F4F7]"}`}>{day}</button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 4: Settings */}
                {wizardStep === 4 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="Maximum Participants" type="number" placeholder="1" value={standardMaxParticipants} onChange={e => setStandardMaxParticipants(e.target.value)} />
                      <div className="flex flex-col gap-2 pt-5">
                        <Checkbox label="Booking Required" checked={standardBookingRequired} onChange={setStandardBookingRequired} />
                        <Checkbox label="Walk-In Appointments Allowed" checked={standardWalkInAllowed} onChange={setStandardWalkInAllowed} />
                      </div>
                    </div>

                    <div className="flex flex-col gap-2 pt-2 border-t border-[#EAEAEA]">
                      <Checkbox label="Featured item listing" checked={newProdFeatured} onChange={setNewProdFeatured} />
                      <Checkbox label="Available immediately online" checked={newProdAvailable} onChange={setNewProdAvailable} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* ==================== ADVANCED SERVICE MULTI-STEP WIZARD ==================== */}
            {newProdType === "service" && isAdvancedService && (
              <>
                {/* Step 2: Info & Media */}
                {wizardStep === 2 && (
                  <div className="space-y-4 animate-fadeIn">
                    <div className="grid grid-cols-3 gap-4 items-end">
                      <div className="col-span-1">
                        <TextField label="Service Name *" placeholder="e.g. VIP Consultation" value={newProdName} onChange={e => setNewProdName(e.target.value)} />
                      </div>
                      <div className="col-span-1">
                        <button
                          type="button"
                          onClick={() => {
                            setAiProductName(newProdName);
                            setAiProductType("service");
                            setShowAiModal(true);
                          }}
                          className="w-full h-[42px] bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white font-extrabold px-3 rounded-xl text-[10px] uppercase tracking-wider transition-all flex items-center justify-center gap-1.5 cursor-pointer shadow-md border-none mb-0.5"
                        >
                          <Sparkles className="w-3.5 h-3.5" />
                          <span>AI Autowrite</span>
                        </button>
                      </div>
                      <div className="col-span-1">
                        <TextField label="Service ID" placeholder="e.g. SRV-VIP-100" value={serviceId} onChange={e => setServiceId(e.target.value)} />
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="SKU / Barcode Reference" placeholder="e.g. SKU-VIP-99" value={sku} onChange={e => setSku(e.target.value)} />
                      <div className="w-full flex flex-col gap-1.5">
                        <div className="flex justify-between items-center">
                          <label className="text-xs font-semibold text-[#111111]">Category *</label>
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryModal(true)}
                            className="text-[10px] font-bold text-[#1769FF] hover:underline cursor-pointer"
                          >
                            + Add
                          </button>
                        </div>
                        {categories.length > 0 ? (
                          <div className="relative flex items-center border rounded-xl overflow-hidden border-[#EAEAEA] bg-[#F2F4F7] focus-within:bg-white focus-within:border-[#1769FF]/40">
                            <select value={newProdCategory} onChange={e => setNewProdCategory(e.target.value)} className="w-full bg-transparent text-xs text-[#111111] outline-none border-none py-2.5 px-4 cursor-pointer appearance-none font-semibold">
                              {categories.map(c => <option key={c._id} value={c._id}>{c.name}</option>)}
                            </select>
                            <div className="absolute right-3 top-1/2 -translate-y-1/2 pointer-events-none text-[#6E6E6E]"><ArrowDown className="w-3.5 h-3.5" /></div>
                          </div>
                        ) : (
                          <button
                            type="button"
                            onClick={() => setShowAddCategoryModal(true)}
                            className="w-full border border-dashed border-[#1769FF]/30 hover:border-[#1769FF] rounded-xl py-2 px-3 bg-white text-center text-[11px] font-bold text-[#1769FF] transition-all cursor-pointer"
                          >
                            + Create Category
                          </button>
                        )}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4">
                      <TextField label="Sub Category" placeholder="e.g. Corporate Consulting" value={subCategory} onChange={e => setSubCategory(e.target.value)} />
                      <TextField label="Tags (Comma separated)" placeholder="e.g. premium, consulting" value={tags} onChange={e => setTags(e.target.value)} />
                    </div>
                    <TextField label="Description" type="textarea" rows={3} placeholder="Detailed service description..." value={newProdDesc} onChange={e => setNewProdDesc(e.target.value)} />
                    
                    {/* Featured Image */}
                    <div className="w-full flex flex-col gap-1.5 border-t pt-3">
                      <label className="text-xs font-bold text-[#111111]">Featured Service Image</label>
                      <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" id="adv-srv-img" />
                      <label htmlFor="adv-srv-img" className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-bold rounded-xl cursor-pointer text-center">Upload Image</label>
                      {newProdImageBase64 && (
                        <div className="flex items-center gap-3 mt-1.5 bg-[#F7F7F7] p-2 rounded-xl border border-[#EAEAEA] w-fit">
                          <img src={newProdImageBase64} alt="Thumb" className="w-12 h-12 object-cover rounded-lg border border-[#EAEAEA]" />
                          <button
                            type="button"
                            onClick={() => {
                              setAiImageDescription("");
                              setShowImageOptimizeModal(true);
                            }}
                            className="bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white font-extrabold px-3 py-1.5 rounded-lg text-[9px] uppercase tracking-wider transition-all flex items-center gap-1 cursor-pointer border-none shadow-sm"
                          >
                            <Sparkles className="w-3 h-3" />
                            <span>AI Optimize Image</span>
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Gallery Images */}
                    <div className="w-full flex flex-col gap-1.5 border-t pt-3">
                      <label className="text-xs font-bold text-[#111111]">Service Gallery Images</label>
                      <input type="file" accept="image/*" multiple onChange={handleGalleryChange} className="hidden" id="adv-gallery-img" />
                      <label htmlFor="adv-gallery-img" className="px-4 py-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] text-[#111111] text-xs font-bold rounded-xl cursor-pointer text-center">Add Photos</label>
                      {gallery.length > 0 && (
                        <div className="flex flex-wrap gap-2 mt-2">
                          {gallery.map((img, i) => (
                            <div key={i} className="relative w-12 h-12 rounded-xl overflow-hidden border"><img src={img} className="w-full h-full object-cover" /><button type="button" onClick={() => removeGalleryImage(i)} className="absolute top-0 right-0 bg-red-600 text-white rounded-full p-0.5 text-[8px]">X</button></div>
                          ))}
                        </div>
                      )}
                    </div>
                  </div>
                )}

                {/* Step 3: Pricing */}
                {wizardStep === 3 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Pricing Models & Fee Structure</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label={`Base Price * (${currencySymbol})`} type="number" placeholder="0.00" value={newProdPrice} onChange={e => setNewProdPrice(e.target.value)} />
                      <TextField label={`Hourly Rate (${currencySymbol}/hr)`} type="number" placeholder="e.g. 50.00" value={hourlyPrice} onChange={e => setHourlyPrice(e.target.value)} />
                      <TextField label={`Fixed Price Total (${currencySymbol})`} type="number" placeholder="e.g. 150.00" value={fixedPrice} onChange={e => setFixedPrice(e.target.value)} />
                    </div>
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                      <TextField label={`Booking Deposit Required (${currencySymbol})`} type="number" placeholder="0.00" value={deposit} onChange={e => setDeposit(e.target.value)} />
                      <TextField label={`Cancellation Fee (${currencySymbol})`} type="number" placeholder="0.00" value={cancellationFee} onChange={e => setCancellationFee(e.target.value)} />
                      <TextField label={`No-Show / Late Fee (${currencySymbol})`} type="number" placeholder="0.00" value={lateFee} onChange={e => setLateFee(e.target.value)} />
                    </div>
                  </div>
                )}

                {/* Step 4: Scheduling Slots */}
                {wizardStep === 4 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Duration & Scheduling Rules</h3>
                    <div className="grid grid-cols-4 gap-4">
                      <TextField label="Duration (mins)" type="number" placeholder="60" value={advDuration} onChange={e => setAdvDuration(e.target.value)} />
                      <TextField label="Prep Time (mins)" type="number" placeholder="10" value={prepTime} onChange={e => setPrepTime(e.target.value)} />
                      <TextField label="Cleanup Time (mins)" type="number" placeholder="10" value={cleanupTime} onChange={e => setCleanupTime(e.target.value)} />
                      <TextField label="Buffer Time (mins)" type="number" placeholder="15" value={bufferTime} onChange={e => setBufferTime(e.target.value)} />
                    </div>
                    <div className="w-full flex flex-col gap-2 border-t pt-4">
                      <label className="text-xs font-semibold text-[#111111]">Weekly Availability Days</label>
                      <div className="flex flex-wrap gap-2">
                        {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map(day => {
                          const isSelected = recurringAvailability.includes(day);
                          return (
                            <button key={day} type="button" onClick={() => toggleDaySelection(day, setRecurringAvailability)} className={`px-3 py-1.5 rounded-lg text-xs font-semibold border transition-all ${isSelected ? "bg-[#1769FF] border-transparent text-white shadow-sm font-bold" : "bg-white border-[#EAEAEA] text-[#6E6E6E] hover:bg-[#F2F4F7]"}`}>{day}</button>
                          );
                        })}
                      </div>
                    </div>
                    <div className="grid grid-cols-2 gap-4 border-t pt-4">
                      <TextField label="Blackout Dates (Comma separated dates)" placeholder="e.g. 2026-12-25" value={blackoutDates} onChange={e => setBlackoutDates(e.target.value)} />
                      <div className="flex flex-col gap-1">
                        <label className="text-xs font-semibold text-[#111111]">Fulfillment Status</label>
                        <select value={newProdStatus} onChange={e => setNewProdStatus(e.target.value as any)} className="w-full bg-[#F2F4F7] border border-[#EAEAEA] rounded-xl text-xs py-2.5 px-4 outline-none appearance-none font-semibold cursor-pointer">
                          <option value="active">Active</option>
                          <option value="draft">Draft</option>
                        </select>
                      </div>
                    </div>
                  </div>
                )}

                {/* Step 5: Capacity, Areas & Rules */}
                {wizardStep === 5 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Capacity, Area & Booking Rules</h3>
                    <div className="grid grid-cols-3 gap-4">
                      <TextField label="Minimum Capacity" type="number" placeholder="1" value={minCapacity} onChange={e => setMinCapacity(e.target.value)} />
                      <TextField label="Maximum Capacity" type="number" placeholder="5" value={maxCapacity} onChange={e => setMaxCapacity(e.target.value)} />
                      <div className="flex flex-col justify-center pt-4"><Checkbox label="Allow Group Bookings" checked={groupBooking} onChange={setGroupBooking} /></div>
                    </div>
                    <div className="w-full flex flex-col gap-2 border-t pt-4">
                      <label className="text-xs font-semibold text-[#111111]">Service Locations / Areas</label>
                      <div className="grid grid-cols-4 gap-2">
                        <label className={`flex items-center gap-2 border p-3 rounded-xl cursor-pointer transition-all ${areaOnline ? "border-[#1769FF] bg-[#E6EEFF]/40" : "border-[#EAEAEA] bg-white"}`}><input type="checkbox" checked={areaOnline} onChange={e => setAreaOnline(e.target.checked)} /> <span className="text-xs font-bold">Online</span></label>
                        <label className={`flex items-center gap-2 border p-3 rounded-xl cursor-pointer transition-all ${areaInStore ? "border-[#1769FF] bg-[#E6EEFF]/40" : "border-[#EAEAEA] bg-white"}`}><input type="checkbox" checked={areaInStore} onChange={e => setAreaInStore(e.target.checked)} /> <span className="text-xs font-bold">In-Store</span></label>
                        <label className={`flex items-center gap-2 border p-3 rounded-xl cursor-pointer transition-all ${areaOnSite ? "border-[#1769FF] bg-[#E6EEFF]/40" : "border-[#EAEAEA] bg-white"}`}><input type="checkbox" checked={areaOnSite} onChange={e => setAreaOnSite(e.target.checked)} /> <span className="text-xs font-bold">On-Site</span></label>
                        <label className={`flex items-center gap-2 border p-3 rounded-xl cursor-pointer transition-all ${areaHybrid ? "border-[#1769FF] bg-[#E6EEFF]/40" : "border-[#EAEAEA] bg-white"}`}><input type="checkbox" checked={areaHybrid} onChange={e => setAreaHybrid(e.target.checked)} /> <span className="text-xs font-bold">Hybrid</span></label>
                      </div>
                    </div>
                    <TextField label="Coverage Area Description" placeholder="e.g. Within 15km" value={coverageArea} onChange={e => setCoverageArea(e.target.value)} disabled={!areaOnSite && !areaHybrid} />
                    <div className="grid grid-cols-3 gap-4 border-t pt-4">
                      <TextField label="Advance Booking Limit (Days)" type="number" value={advanceBookingLimit} onChange={e => setAdvanceBookingLimit(e.target.value)} />
                      <TextField label="Cancellation Window (Hours)" type="number" value={cancellationWindow} onChange={e => setCancellationWindow(e.target.value)} />
                      <TextField label="Reschedule Window (Hours)" type="number" value={rescheduleWindow} onChange={e => setRescheduleWindow(e.target.value)} />
                    </div>
                    <div className="pt-2"><Checkbox label="Manual Admin Approval Required" checked={approvalRequired} onChange={setApprovalRequired} /></div>
                  </div>
                )}

                {/* Step 6: Subscriptions */}
                {wizardStep === 6 && (
                  <div className="space-y-4 animate-fadeIn">
                    <h3 className="text-xs font-bold uppercase tracking-wider text-[#1769FF]">Recurring Service Configuration</h3>
                    <div className="flex flex-col gap-3 p-4 bg-[#F2F4F7] rounded-2xl border border-[#EAEAEA]">
                      <Checkbox label="Is this a Recurring Service?" checked={recurringService} onChange={setRecurringService} />
                      <Checkbox label="Is this a Subscription Service? (Billed repeatedly)" checked={subscriptionService} onChange={setSubscriptionService} />
                      <Checkbox label="Store Membership Required to Purchase" checked={membershipRequired} onChange={setMembershipRequired} />
                    </div>
                    {subscriptionService && (
                      <div className="w-full flex flex-col gap-1.5 border-t pt-4">
                        <label className="text-xs font-semibold text-[#111111]">Billing Cycle</label>
                        <select value={billingCycle} onChange={e => setBillingCycle(e.target.value)} className="w-full bg-[#F2F4F7] border rounded-xl text-xs py-2.5 px-4 outline-none font-semibold">
                          <option value="weekly">Weekly</option>
                          <option value="monthly">Monthly</option>
                          <option value="quarterly">Quarterly</option>
                          <option value="yearly">Yearly</option>
                        </select>
                      </div>
                    )}
                    <div className="flex flex-col gap-2 pt-2 border-t border-[#EAEAEA]">
                      <Checkbox label="Highlight as Featured Service" checked={newProdFeatured} onChange={setNewProdFeatured} />
                      <Checkbox label="Available immediately online" checked={newProdAvailable} onChange={setNewProdAvailable} />
                    </div>
                  </div>
                )}
              </>
            )}

            {/* Wizard Footer Controls */}
            <div className="flex justify-between items-center pt-4 border-t border-[#EAEAEA]">
              <button
                type="button"
                onClick={handlePrevStep}
                disabled={wizardStep === 1}
                className="flex items-center gap-1 text-xs font-bold uppercase tracking-wider text-[#6E6E6E] hover:text-[#111111] disabled:opacity-30 cursor-pointer"
              >
                <ChevronLeft className="w-4 h-4" /> Previous
              </button>
              
              <div className="flex gap-2">
                <Button variant="ghost" onClick={() => router.push("/dashboard/products")}>Cancel</Button>
                
                {wizardStep < totalSteps ? (
                  <Button
                    variant="contained"
                    className="bg-[#1769FF] hover:bg-[#0F57E5] flex items-center gap-1.5"
                    onClick={handleNextStep}
                  >
                    Next <ChevronRight className="w-4 h-4" />
                  </Button>
                ) : (
                  <>
                    <Button
                      variant="outlined"
                      className="border-[#1769FF] text-[#1769FF] hover:bg-[#E6EEFF]"
                      onClick={() => handleSave(false)}
                      disabled={loading}
                    >
                      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save & Exit"}
                    </Button>
                    <Button
                      variant="contained"
                      className="bg-[#1769FF] hover:bg-[#0F57E5]"
                      onClick={() => handleSave(true)}
                      disabled={loading}
                    >
                      {loading ? <Loader2 className="w-3.5 h-3.5 animate-spin" /> : "Save & Edit Details"}
                    </Button>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>

        {/* RIGHT COLUMN: Live Catalog Card & Technical Specs Sheet Preview */}
        <div className="lg:col-span-1 space-y-4 lg:sticky lg:top-6">
          <div className="bg-[#F7F7F7] border border-[#EAEAEA] rounded-2xl p-5 shadow-inner flex flex-col gap-4">
            
            {/* Redesigned Tab Switcher */}
            <div className="flex flex-col gap-2 pb-1 border-b border-[#EAEAEA]">
              <div className="flex justify-between items-center">
                <h2 className="text-xs font-extrabold uppercase tracking-wider text-[#6E6E6E]">Storefront Preview</h2>
                <span className="inline-flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-[#2ECC71] animate-pulse" />
                  <span className="text-[10px] text-[#2ECC71] font-bold">Live Synced</span>
                </span>
              </div>
              
              <div className="bg-[#EAEAEA] p-1 rounded-xl flex gap-1 mt-1">
                {(["card", "details", "specs"] as const).map(tab => (
                  <button
                    key={tab}
                    type="button"
                    onClick={() => setPreviewTab(tab)}
                    className={`flex-1 py-1.5 text-center text-[10px] font-bold rounded-lg transition-all capitalize ${
                      previewTab === tab
                        ? "bg-white text-[#1769FF] shadow-sm"
                        : "text-[#6E6E6E] hover:text-[#111111]"
                    }`}
                  >
                    {tab === "card" ? "Grid Card" : tab === "details" ? "Product Page" : "Specs Sheet"}
                  </button>
                ))}
              </div>
            </div>

            {/* View renders */}
            {previewTab === "specs" ? (
              /* Spec sheet view */
              <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-col gap-3 shadow-sm font-sans text-[11px] text-[#6E6E6E] animate-fadeIn">
                <div className="border-b pb-1.5 flex items-center justify-between">
                  <span className="font-bold text-[#111111] uppercase tracking-wider text-[10px]">Specifications Sheet</span>
                  <span className="text-[9px] text-[#1769FF] font-bold">Metadata Summary</span>
                </div>
                
                {newProdType === "product" ? (
                  /* Product Specs Summary */
                  <div className="space-y-1.5">
                    <div className="flex justify-between border-b pb-1">
                      <span>Classification:</span>
                      <span className="font-bold text-[#1769FF] uppercase text-[9px]">{isAdvancedProduct ? "Advanced Product 📦" : "Standard Product 📦"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SKU:</span>
                      <span className="font-bold text-[#111111]">{sku || prodSku || "None"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Barcode:</span>
                      <span className="font-bold text-[#111111]">{prodBarcode || "None"}</span>
                    </div>
                    {isAdvancedProduct ? (
                      <>
                        <div className="flex justify-between">
                          <span>Product ID:</span>
                          <span className="font-bold text-[#111111]">{advProdId || "None"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>GTIN/UPC:</span>
                          <span className="font-bold text-[#111111]">{advProdGtin || advProdUpc || "None"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Brand / Manufacturer:</span>
                          <span className="font-bold text-[#111111] truncate max-w-[120px]">{prodBrand || advProdManufacturer || "None"}</span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5">
                          <span>Compare Price:</span>
                          <span className="font-bold text-[#111111]">{advComparePrice ? `${currencySymbol}${advComparePrice}` : "None"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Wholesale / Member Price:</span>
                          <span className="font-bold text-[#111111]">
                            {advWholesalePrice ? `${currencySymbol}${advWholesalePrice}` : "No"} / {advMemberPrice ? `${currencySymbol}${advMemberPrice}` : "No"}
                          </span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5">
                          <span>Track Stock / Qty:</span>
                          <span className="font-bold text-[#111111]">{prodTrackInventory ? "Yes" : "No"} ({prodStockQuantity || "0"})</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Reserved / Available:</span>
                          <span className="font-bold text-[#111111]">{advReservedStock || "0"} / {advAvailableStock || "0"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Warehouse bin:</span>
                          <span className="font-bold text-[#111111] truncate max-w-[120px]">{advWarehouse ? `${advWarehouse} - ${advShelfLocation}` : "None"}</span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5">
                          <span>Variants (Size/Color):</span>
                          <span className="font-bold text-[#111111] truncate max-w-[120px]">{advSize || advColor ? `${advSize || "-"} / ${advColor || "-"}` : "None"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>SEO URL Slug:</span>
                          <span className="font-bold text-[#111111] truncate max-w-[120px]">{advSlug || "None"}</span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5">
                          <span>Digital Delivery:</span>
                          <span className="font-bold text-[#111111]">{isDigitalProduct ? "Yes (Download file)" : "No"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Subscription Billing:</span>
                          <span className="font-bold text-[#111111]">{isSubscriptionProduct ? `Yes (${advBillingCycle})` : "No"}</span>
                        </div>
                      </>
                    ) : (
                      <>
                        <div className="flex justify-between">
                          <span>Sub Category:</span>
                          <span className="font-bold text-[#111111]">{prodSubCategory || "None"}</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Brand:</span>
                          <span className="font-bold text-[#111111]">{prodBrand || "None"}</span>
                        </div>
                        <div className="flex justify-between border-t pt-1.5">
                          <span>Stock Quantity:</span>
                          <span className="font-bold text-[#111111]">{prodStockQuantity || "0"} (Alert: {prodLowStockAlert || "0"})</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Dimensions (LxWxH):</span>
                          <span className="font-bold text-[#111111]">{prodLength || "0"} x {prodWidth || "0"} x {prodHeight || "0"} cm</span>
                        </div>
                        <div className="flex justify-between">
                          <span>Weight:</span>
                          <span className="font-bold text-[#111111]">{prodWeight || "0"} kg</span>
                        </div>
                      </>
                    )}
                  </div>
                ) : (
                  /* Service Specs Summary */
                  <div className="space-y-1.5">
                    <div className="flex justify-between border-b pb-1">
                      <span>Classification:</span>
                      <span className="font-bold text-[#2ECC71] uppercase text-[9px]">{isAdvancedService ? "Advanced Service ⚡" : "Standard Service ⚡"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Service ID:</span>
                      <span className="font-bold text-[#111111]">{serviceId || "None"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>SKU:</span>
                      <span className="font-bold text-[#111111]">{sku || "None"}</span>
                    </div>
                    <div className="flex justify-between border-t pt-1.5">
                      <span>Hourly Price:</span>
                      <span className="font-bold text-[#111111]">{hourlyPrice ? `${currencySymbol}${hourlyPrice}/hr` : "None"}</span>
                    </div>
                    <div className="flex justify-between">
                      <span>Deposit:</span>
                      <span className="font-bold text-[#111111]">{deposit ? `${currencySymbol}${deposit}` : "No"}</span>
                    </div>
                    <div className="flex justify-between border-t pt-1.5">
                      <span>Fulfillment Locations:</span>
                      <span className="font-bold text-[#111111] truncate max-w-[120px]">
                        {[areaOnline && "Online", areaInStore && "Store", areaOnSite && "OnSite", areaHybrid && "Hybrid"].filter(Boolean).join(", ") || "None Selected"}
                      </span>
                    </div>
                    <div className="flex justify-between">
                      <span>Subscription Model:</span>
                      <span className="font-bold text-[#111111]">
                        {subscriptionService ? `Yes (${billingCycle})` : "No"}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ) : (
              /* NATIVE RENDER AREA (NO DEVICE WRAPPER) */
              <div className="w-full space-y-4 animate-fadeIn">
                {previewTab === "card" ? (
                  /* Premium Storefront Card View */
                  <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-col gap-3 shadow-md relative overflow-hidden transition-all duration-300">
                    {/* Badges overlay */}
                    <div className="absolute top-6 left-6 z-10 flex flex-wrap gap-1">
                      {newProdFeatured && (
                        <span className="text-[9px] font-bold text-white bg-[#FF9F1C] px-2 py-0.5 rounded shadow-sm">
                          ★ Featured
                        </span>
                      )}
                      <span className={`text-[9px] font-bold px-2 py-0.5 rounded shadow-sm border ${
                        newProdType === 'service' 
                          ? 'bg-purple-50 text-purple-600 border-purple-150' 
                          : 'bg-[#E6EEFF] text-[#1769FF] border-blue-150'
                      }`}>
                        {newProdType === 'service' 
                          ? (isAdvancedService ? 'Adv Service ⚡' : 'Service ⚡')
                          : (isAdvancedProduct ? 'Adv Product 📦' : 'Product 📦')}
                      </span>
                    </div>

                    {/* Card Image Area */}
                    <div className="relative w-full h-36 rounded-xl overflow-hidden bg-[#F2F4F7]">
                      {newProdImageBase64 ? (
                        <img 
                          src={newProdImageBase64} 
                          alt="Preview" 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#9B9B9B] gap-1">
                          <ImageIcon className="w-8 h-8 opacity-45" />
                          <span className="text-[10px] font-medium opacity-60">No image uploaded</span>
                        </div>
                      )}
                      {!newProdAvailable && (
                        <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1.5px]">
                          <span className="text-white font-bold uppercase tracking-wider text-[9px] bg-[#FF3B30] px-2 py-0.5 rounded">Archived</span>
                        </div>
                      )}
                    </div>

                    {/* Title & Desc */}
                    <div className="flex flex-col gap-1.5">
                      <h3 className="font-serif text-sm font-bold text-[#111111] truncate">
                        {newProdName.trim() || "Untitled Catalog Item"}
                      </h3>
                      <p className="text-[11px] text-[#6E6E6E] line-clamp-2 leading-relaxed">
                        {newProdDesc.trim() || prodShortDesc.trim() || "Add a description to see it appear here in the card layout."}
                      </p>

                      <div className="flex items-center justify-between mt-2 pt-2.5 border-t border-[#EAEAEA] w-full">
                        <div className="flex flex-col">
                          <span className="text-[9px] uppercase tracking-wider text-[#9B9B9B] font-bold">Price</span>
                          <span className="text-sm font-extrabold text-[#111111]">
                            {currencySymbol}{parseFloat(newProdPrice || "0").toFixed(2)}
                          </span>
                        </div>
                        <span className="text-[10px] font-semibold text-[#6E6E6E]">
                          {newProdType === 'product' ? `${newProdPrep || "15"}m prep` : `${standardDuration || advDuration || "30"}m slot`}
                        </span>
                      </div>
                    </div>
                  </div>
                ) : (
                  /* Premium Customer Detailed View Page Layout */
                  <div className="bg-white rounded-2xl border border-[#EAEAEA] overflow-hidden flex flex-col gap-3 shadow-md">
                    {/* Header Image */}
                    <div className="relative w-full h-44 bg-[#F2F4F7]">
                      {newProdImageBase64 ? (
                        <img 
                          src={newProdImageBase64} 
                          alt="Store Detail" 
                          className="w-full h-full object-cover" 
                        />
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center text-[#9B9B9B] gap-1">
                          <ImageIcon className="w-10 h-10 opacity-45" />
                          <span className="text-[10px] font-medium opacity-60">No image uploaded</span>
                        </div>
                      )}
                    </div>

                    {/* Details Info Content */}
                    <div className="p-4 space-y-3">
                      <div className="space-y-1">
                        <div className="flex justify-between items-start gap-2">
                          <h2 className="font-serif text-base font-extrabold text-[#111111] leading-snug">
                            {newProdName.trim() || "Untitled Product"}
                          </h2>
                          <span className="text-base font-extrabold text-[#1769FF] whitespace-nowrap">
                            {currencySymbol}{parseFloat(newProdPrice || "0").toFixed(2)}
                          </span>
                        </div>
                        
                        <div className="flex flex-wrap gap-1.5">
                          {newProdFeatured && <span className="text-[8px] font-extrabold bg-amber-100 text-amber-800 px-1.5 py-0.5 rounded">Featured ★</span>}
                          <span className="text-[8px] font-extrabold bg-[#E6EEFF] text-[#1769FF] px-1.5 py-0.5 rounded">
                            {newProdType === "product" ? "Physical Product" : "Booking Service"}
                          </span>
                          {newProdType === "product" && prodBrand && (
                            <span className="text-[8px] font-bold bg-neutral-100 text-neutral-600 px-1.5 py-0.5 rounded">{prodBrand}</span>
                          )}
                        </div>
                      </div>

                      {/* Info Panel Rows */}
                      <div className="bg-[#F8F9FA] p-3 rounded-xl space-y-1.5 text-xs text-[#6E6E6E]">
                        {newProdType === "service" ? (
                          <>
                            <div className="flex justify-between"><span>Duration:</span><span className="font-bold text-[#111111]">{standardDuration || advDuration || "30"} mins</span></div>
                            <div className="flex justify-between"><span>Locations:</span><span className="font-bold text-[#111111]">{areaOnline ? "Online" : areaOnSite ? "On-Site" : "In-Store"}</span></div>
                          </>
                        ) : (
                          <>
                            <div className="flex justify-between"><span>Stock Availability:</span><span className="font-bold text-[#2ECC71]">In Stock ({prodStockQuantity || "Available"})</span></div>
                            <div className="flex justify-between"><span>Fulfillment:</span><span className="font-bold text-[#111111]">Ready in {newProdPrep || "15"} mins</span></div>
                          </>
                        )}
                      </div>

                      {/* Description Text */}
                      <div className="space-y-1">
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-[#9B9B9B]">Item Description</h4>
                        <p className="text-xs text-[#6E6E6E] leading-relaxed">
                          {newProdDesc.trim() || prodFullDesc.trim() || "Add a full description to read details here."}
                        </p>
                      </div>

                      {/* Call To Action Buttons */}
                      <button type="button" className="w-full bg-[#1769FF] text-white py-2.5 rounded-xl text-xs font-bold tracking-wider hover:bg-[#0F57E5] transition-colors mt-2 uppercase shadow-sm">
                        {newProdType === "product" ? "🛒 Add to Cart" : "⚡ Book Appointment"}
                      </button>
                    </div>
                  </div>
                )}
              </div>
            )}
            
            <p className="text-[9px] text-[#6E6E6E] text-center italic mt-1 leading-relaxed">
              Toggle between the feed Card, the Customer Product Details Page, and the Specs Summary.
            </p>
          </div>
        </div>
      </div>

      {/* AI Autowrite Modal */}
      {showAiModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white border border-[#EAEAEA] w-full max-w-lg rounded-2xl p-6 shadow-2xl space-y-4 relative">
            <button 
              type="button" 
              onClick={() => setShowAiModal(false)}
              className="absolute top-4 right-4 text-[#6E6E6E] hover:text-[#111111] transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pb-2 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111111]">AI Catalog Copywriter</h3>
                <p className="text-[10px] text-[#6E6E6E]">Provide context below to let AI automatically generate marketing copy and details.</p>
              </div>
            </div>
            <div className="space-y-3">
              <TextField 
                label="Product / Service Name" 
                placeholder="e.g. Premium Wireless Headphones" 
                value={aiProductName} 
                onChange={e => setAiProductName(e.target.value)} 
              />
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="text-[11px] font-semibold text-[#111111] mb-1 block">Catalog Item Type</label>
                  <select 
                    value={aiProductType} 
                    onChange={e => setAiProductType(e.target.value as any)} 
                    className="w-full bg-[#F2F4F7] border rounded-xl text-xs py-2 px-3 outline-none font-semibold cursor-pointer"
                  >
                    <option value="product">Physical Product</option>
                    <option value="service">Booking Service</option>
                  </select>
                </div>
                <TextField 
                  label="Brand Name (Optional)" 
                  placeholder="e.g. Sony, Local Salon" 
                  value={aiBrandOrNiche} 
                  onChange={e => setAiBrandOrNiche(e.target.value)} 
                />
              </div>
              <TextField 
                label="Store Category / Niche Hint" 
                placeholder="e.g. Tech Electronics, Bridal Cosmetics" 
                value={aiStoreCategoryHint} 
                onChange={e => setAiStoreCategoryHint(e.target.value)} 
              />
              <TextField 
                label="Target Audience / Tone / Instructions" 
                placeholder="e.g. Trendy Gen Z tone, highlight 10hr battery life, organic materials only" 
                type="textarea"
                rows={2}
                value={aiRequirements} 
                onChange={e => setAiRequirements(e.target.value)} 
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAiModal(false)}
                className="flex-1 border border-[#EAEAEA] text-[#111111] text-xs font-bold py-2.5 rounded-xl hover:bg-[#F2F4F7] transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                disabled={aiLoading}
                onClick={handleAiGenerate}
                className="flex-1 bg-gradient-to-r from-indigo-500 via-purple-500 to-pink-500 hover:from-indigo-600 hover:via-purple-600 hover:to-pink-600 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {aiLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Generating...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Generate Copy</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* AI Image Optimize Modal */}
      {showImageOptimizeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white border border-[#EAEAEA] w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 relative">
            <button 
              type="button" 
              onClick={() => setShowImageOptimizeModal(false)}
              className="absolute top-4 right-4 text-[#6E6E6E] hover:text-[#111111] transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pb-2 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-lg bg-gradient-to-r from-purple-500 to-pink-500 flex items-center justify-center text-white">
                <Sparkles className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111111]">AI Product Photo Studio</h3>
                <p className="text-[10px] text-[#6E6E6E]">Describe the background setting/scene to transform and polish this image.</p>
              </div>
            </div>
            <div className="space-y-3">
              <TextField 
                label="Studio Presentation Scene" 
                placeholder="e.g. Sleek modern studio setting, pure white table backdrop, high-end commercial photo lighting" 
                type="textarea"
                rows={3}
                value={aiImageDescription} 
                onChange={e => setAiImageDescription(e.target.value)} 
              />
              <p className="text-[9px] text-[#6E6E6E] leading-relaxed bg-[#F8F9FA] p-2.5 rounded-lg border border-[#EAEAEA]">
                <strong>Pro Tip:</strong> Describe details like backdrop color, lighting style, table material, and visual theme (e.g. flat-lay, minimal, organic, luxury).
              </p>
            </div>
            <div className="flex gap-2.5 pt-2">
              <button 
                type="button" 
                onClick={() => setShowImageOptimizeModal(false)}
                className="flex-1 border border-[#EAEAEA] text-[#111111] text-xs font-bold py-2.5 rounded-xl hover:bg-[#F2F4F7] transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                disabled={imageOptimizeLoading}
                onClick={handleAiOptimizeImage}
                className="flex-1 bg-gradient-to-r from-purple-500 to-pink-500 hover:from-purple-600 hover:to-pink-600 text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {imageOptimizeLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Optimizing...</span>
                  </>
                ) : (
                  <>
                    <Sparkles className="w-3.5 h-3.5" />
                    <span>Optimize Photo</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Add Category Modal */}
      {showAddCategoryModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4 animate-fadeIn">
          <div className="bg-white border border-[#EAEAEA] w-full max-w-md rounded-2xl p-6 shadow-2xl space-y-4 relative">
            <button 
              type="button" 
              onClick={() => setShowAddCategoryModal(false)}
              className="absolute top-4 right-4 text-[#6E6E6E] hover:text-[#111111] transition-colors p-1"
            >
              <X className="w-5 h-5" />
            </button>
            <div className="flex items-center gap-2 pb-2 border-b border-[#EAEAEA]">
              <div className="w-8 h-8 rounded-lg bg-[#1769FF]/10 flex items-center justify-center text-[#1769FF]">
                <Plus className="w-4 h-4" />
              </div>
              <div>
                <h3 className="text-sm font-bold text-[#111111]">Create New Category</h3>
                <p className="text-[10px] text-[#6E6E6E]">Add a new category folder to organize your items.</p>
              </div>
            </div>
            <div className="space-y-3">
              <TextField 
                label="Category Name *" 
                placeholder="e.g. Outerwear, Coffee, Spa Services" 
                value={newCategoryName} 
                onChange={e => setNewCategoryName(e.target.value)} 
                autoFocus
              />
            </div>
            <div className="flex gap-2.5 pt-2">
              <button 
                type="button" 
                onClick={() => setShowAddCategoryModal(false)}
                className="flex-1 border border-[#EAEAEA] text-[#111111] text-xs font-bold py-2.5 rounded-xl hover:bg-[#F2F4F7] transition-colors"
              >
                Cancel
              </button>
              <button 
                type="button" 
                disabled={addCategoryLoading}
                onClick={handleAddCategorySubmit}
                className="flex-1 bg-[#1769FF] hover:bg-[#0F57E5] text-white text-xs font-bold py-2.5 rounded-xl transition-all shadow-md flex items-center justify-center gap-1.5 disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {addCategoryLoading ? (
                  <>
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                    <span>Creating...</span>
                  </>
                ) : (
                  <>
                    <span>Create Category</span>
                  </>
                )}
              </button>
            </div>
          </div>
        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
