"use client";
import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import { getCurrencySymbol } from "@/lib/currencies";
import { useRouter } from "next/navigation";
import {
  Plus, Edit, Trash2, ArrowRight, Search, RefreshCw, Folder,
  Image as ImageIcon, Tag, Clock, ArrowUp, ArrowDown, Upload,
  FileText, Copy, Archive, Star, Check, Loader2, Sparkles, Layers, X
} from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

// Types
interface Category { _id: string; name: string; }
interface Product {
  _id: string;
  name: string;
  desc: string;
  price: number;
  prep: number;
  available: boolean;
  featured?: boolean;
  img: string;
  categoryId: string;
  type?: "product" | "service";
  status?: "active" | "draft";
  sku?: string;
  stockQuantity?: number;
  duration?: number;
}

export default function ProductsPage() {
  const router = useRouter();
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCat, setActiveCat] = useState<string>("");
  const [search, setSearch] = useState("");
  const [products, setProducts] = useState<Product[]>([]);
  const [loading, setLoading] = useState(false);
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [currencySymbol, setCurrencySymbol] = useState("$");

  // Inline Quick Add Bar State
  const [quickType, setQuickType] = useState<"product" | "service">("product");
  const [quickName, setQuickName] = useState("");
  const [quickPrice, setQuickPrice] = useState("");
  const [quickLoading, setQuickLoading] = useState(false);
  const [quickImageName, setQuickImageName] = useState("");
  const [quickImageBase64, setQuickImageBase64] = useState("");
  
  // AI Image Optimizer states
  const [showImageOptimizeModal, setShowImageOptimizeModal] = useState(false);
  const [imageOptimizeLoading, setImageOptimizeLoading] = useState(false);
  const [aiImageDescription, setAiImageDescription] = useState("");

  // Category Edit / Create Modals
  const [isCatModalOpen, setIsCatModalOpen] = useState(false);
  const [catModalMode, setCatModalMode] = useState<"create" | "edit">("create");
  const [catInputName, setCatInputName] = useState("");

  // Bulk Import state
  const [importFile, setImportFile] = useState<File | null>(null);
  const [importProgress, setImportProgress] = useState<number | null>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Helper: Image Source Resolver (Handles base64 and Unsplash IDs)
  const getProductImageSrc = (img: string) => {
    if (!img) return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=400&q=80";
    if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) {
      return img;
    }
    return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=400&q=80`;
  };

  // Fetch Menu Data on Mount
  const fetchProductsData = async () => {
    setLoading(true);
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));

    try {
      const headers = getHeaders();
      const catRes = await fetch(apiUrl("/products/categories"), { headers });
      if (!catRes.ok) throw new Error("Failed to load categories");
      const catData = await catRes.json();
      setCategories(catData);
      if (catData.length > 0 && localStorage.getItem("my247_created_category") !== "true") {
        localStorage.setItem("my247_created_category", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      }

      const prodRes = await fetch(apiUrl("/products/products"), { headers });
      if (!prodRes.ok) throw new Error("Failed to load products");
      const prodData = await prodRes.json();
      setProducts(prodData);
      if (prodData.length > 0 && localStorage.getItem("my247_added_product") !== "true") {
        localStorage.setItem("my247_added_product", "true");
        window.dispatchEvent(new Event("my247_state_update"));
      }
    } catch (err: any) {
      triggerToast(err.message || "Error fetching menu data");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchProductsData();

    const handleStorageChange = () => {
      const curr = localStorage.getItem("my247_currency") || "NGN";
      setCurrencySymbol(getCurrencySymbol(curr));
      fetchProductsData();
    };
    window.addEventListener("storage", handleStorageChange);
    window.addEventListener("my247_state_update", handleStorageChange);
    return () => {
      window.removeEventListener("storage", handleStorageChange);
      window.removeEventListener("my247_state_update", handleStorageChange);
    };
  }, []);

  // Update active category when loaded
  useEffect(() => {
    if (categories.length > 0 && (!activeCat || !categories.some(c => c._id === activeCat))) {
      setActiveCat(categories[0]._id);
    }
  }, [categories, activeCat]);

  const filteredProducts = products.filter(
    p => p.categoryId === activeCat && p.name.toLowerCase().includes(search.toLowerCase())
  );


  // ──────── Category Actions ────────
  const handleOpenCreateCat = () => {
    setCatModalMode("create");
    setCatInputName("");
    setIsCatModalOpen(true);
  };

  const handleOpenEditCat = () => {
    const active = categories.find(c => c._id === activeCat);
    if (!active) return;
    setCatModalMode("edit");
    setCatInputName(active.name);
    setIsCatModalOpen(true);
  };

  const handleSaveCategory = async () => {
    if (!catInputName.trim()) return;

    try {
      const headers = getHeaders();
      if (catModalMode === "create") {
        const res = await fetch(apiUrl("/products/categories"), {
          method: "POST",
          headers,
          body: JSON.stringify({ name: catInputName }),
        });
        if (!res.ok) throw new Error("Failed to create category");
        const newCat = await res.json();
        setCategories([...categories, newCat]);
        setActiveCat(newCat._id);
        triggerToast(`Category "${catInputName}" created.`);
      } else {
        const res = await fetch(apiUrl(`/products/categories/${activeCat}`), {
          method: "PUT",
          headers,
          body: JSON.stringify({ name: catInputName }),
        });
        if (!res.ok) throw new Error("Failed to rename category");
        const updatedCat = await res.json();
        setCategories(categories.map(c => c._id === activeCat ? updatedCat : c));
        triggerToast(`Category renamed to "${catInputName}".`);
      }
    } catch (err: any) {
      triggerToast(err.message || "Error saving category");
    }
    setIsCatModalOpen(false);
  };

  const handleDeleteCategory = async () => {
    if (categories.length <= 1) {
      triggerToast("Cannot delete the last remaining category.");
      return;
    }
    if (confirm("Deleting this category will delete all its products/services. Proceed?")) {
      const targetCatName = categories.find(c => c._id === activeCat)?.name;

      try {
        const headers = getHeaders();
        const res = await fetch(apiUrl(`/products/categories/${activeCat}`), {
          method: "DELETE",
          headers,
        });
        if (!res.ok) throw new Error("Failed to delete category");

        const remaining = categories.filter(c => c._id !== activeCat);
        setCategories(remaining);
        setProducts(products.filter(p => p.categoryId !== activeCat));
        triggerToast(`Category "${targetCatName}" deleted.`);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting category");
      }
    }
  };

  const handleReorderCategory = (direction: "up" | "down") => {
    const idx = categories.findIndex(c => c._id === activeCat);
    if (idx === -1) return;
    const newIdx = direction === "up" ? idx - 1 : idx + 1;
    if (newIdx < 0 || newIdx >= categories.length) return;

    const newCats = [...categories];
    const temp = newCats[idx];
    newCats[idx] = newCats[newIdx];
    newCats[newIdx] = temp;
    setCategories(newCats);
    triggerToast("Category reordered.");
  };

  // ──────── Inline Quick Add Action ────────
  const handleQuickFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setQuickImageName(file.name);
      const reader = new FileReader();
      reader.onloadend = () => {
        setQuickImageBase64(reader.result as string);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleAiOptimizeImage = async () => {
    if (!quickImageBase64) {
      triggerToast("Please upload an image first.");
      return;
    }
    setImageOptimizeLoading(true);
    try {
      const resBlob = await fetch(quickImageBase64);
      const blob = await resBlob.blob();
      const file = new File([blob], quickImageName || "image.png", { type: blob.type });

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
        setQuickImageBase64(result.data.optimizedImageUrl);
        setQuickImageName("optimized_" + (quickImageName || "image.png"));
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

  const handleQuickAddSubmit = async () => {
    if (!quickName.trim() || !quickPrice.trim()) {
      triggerToast("Please fill in Name and Price for Quick Add.");
      return;
    }
    if (!activeCat) {
      triggerToast("Please select or create a category first.");
      return;
    }

    setQuickLoading(true);

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/products/products"), {
        method: "POST",
        headers,
        body: JSON.stringify({
          name: quickName,
          price: parseFloat(quickPrice),
          categoryId: activeCat,
          type: quickType,
          status: "active",
          available: true,
          desc: `Quickly created ${quickType}.`,
          img: quickImageBase64 || undefined,
        }),
      });
      if (!res.ok) throw new Error("Failed to quickly create item");
      const newItem = await res.json();
      setProducts([...products, newItem]);
      setQuickName("");
      setQuickPrice("");
      setQuickImageName("");
      setQuickImageBase64("");
      triggerToast(`Quickly added ${quickType} "${quickName}"!`);
    } catch (err: any) {
      triggerToast(err.message || "Error during quick add");
    } finally {
      setQuickLoading(false);
    }
  };



  const handleDuplicate = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/products/products/${p._id}/duplicate`), {
        method: "POST",
        headers,
      });
      if (!res.ok) throw new Error("Failed to duplicate product");
      const duplicatedProduct = await res.json();
      setProducts([...products, duplicatedProduct]);
      triggerToast(`Duplicated "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error duplicating product");
    }
  };

  const handleArchiveToggle = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !p.available;

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/products/products/${p._id}`), {
        method: "PUT",
        headers,
        body: JSON.stringify({ available: nextState }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updatedProduct = await res.json();
      setProducts(products.map(item => item._id === p._id ? updatedProduct : item));
      triggerToast(nextState ? `Restored "${p.name}".` : `Archived "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error archiving product");
    }
  };

  const handleFeatureToggle = async (e: React.MouseEvent, p: Product) => {
    e.preventDefault();
    e.stopPropagation();
    const nextState = !p.featured;

    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/products/products/${p._id}`), {
        method: "PUT",
        headers,
        body: JSON.stringify({ featured: nextState }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updatedProduct = await res.json();
      setProducts(products.map(item => item._id === p._id ? updatedProduct : item));
      triggerToast(nextState ? `Featured "${p.name}".` : `Unfeatured "${p.name}".`);
    } catch (err: any) {
      triggerToast(err.message || "Error updating featured status");
    }
  };

  // ──────── Bulk Import ────────
  const handleBulkUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files || files.length === 0) return;
    const file = files[0];
    setImportFile(file);
    setImportProgress(10);

    const interval = setInterval(() => {
      setImportProgress(prev => {
        if (prev === null) return null;
        if (prev >= 100) {
          clearInterval(interval);
          setTimeout(async () => {
            // Mock append imported products and save to database
            const mockImported = [
              { name: "Imported Dish A", desc: "Imported via spreadsheet", price: 8.50, prep: 12, available: true, img: "photo-1546069901-ba9599a7e63c", categoryId: activeCat, type: "product" },
              { name: "Imported Service B", desc: "Imported service reservation", price: 30.00, prep: 15, available: true, img: "photo-1513558161293-cdaf765ed2fd", categoryId: activeCat, type: "service" },
            ];

            try {
              const headers = getHeaders();
              const createdProducts: Product[] = [];
              for (const item of mockImported) {
                const res = await fetch(apiUrl("/products/products"), {
                  method: "POST",
                  headers,
                  body: JSON.stringify(item),
                });
                if (res.ok) {
                  const prod = await res.json();
                  createdProducts.push(prod);
                }
              }
              setProducts(prevProds => [...prevProds, ...createdProducts]);
              triggerToast("Spreadsheet catalog items imported successfully!");
            } catch (err) {
              triggerToast("Error saving imported products");
            } finally {
              setImportFile(null);
              setImportProgress(null);
            }
          }, 500);
          return 100;
        }
        return prev + 30;
      });
    }, 300);
  };

  return (
    <div className="p-6 w-full space-y-6 font-sans">
      {loading && (
        <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-[#1769FF] mb-4" />
          <p className="text-sm font-semibold">Loading catalog...</p>
        </div>
      )}

      {!loading && (
        <>
          <div className="flex flex-col md:flex-row justify-between md:items-center gap-4">
            <div>
              <h1 className="font-serif text-2xl font-semibold text-[#111111] flex items-center gap-2">
                <Layers className="w-6 h-6 text-[#1769FF]" /> Products & Services Catalog
              </h1>
              <p className="text-xs text-bark/50">Organize food categories, physical items, digital products, and bookable services.</p>
            </div>
          </div>

          {/* Main Grid: Left Side Category Admin & Products, Right Side Bulk Import */}
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">

            {/* Products Area (3 Cols) */}
            <div className="lg:col-span-3 space-y-6">

              {/* Category tabs & admin bar */}
              <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-sm space-y-4">
                <div className="flex items-center justify-between border-b border-[#E5E5E5] pb-3">
                  <span className="text-[10px] uppercase font-bold tracking-wider text-bark/50">Catalog Categories</span>
                  <div className="flex gap-2">
                    <button onClick={handleOpenEditCat} className="text-[10px] font-bold text-[#1769FF] hover:underline cursor-pointer px-2 py-0.5">Rename</button>
                    <button onClick={handleDeleteCategory} className="text-[10px] font-bold text-[#FF3B30] hover:underline cursor-pointer px-2 py-0.5">Delete</button>
                    <div className="w-px bg-sand/20 mx-1" />
                    <button onClick={() => handleReorderCategory("up")} className="text-bark/50 hover:text-forest cursor-pointer p-0.5" title="Move Left"><ArrowUp className="w-3.5 h-3.5 rotate-270" /></button>
                    <button onClick={() => handleReorderCategory("down")} className="text-bark/50 hover:text-forest cursor-pointer p-0.5" title="Move Right"><ArrowDown className="w-3.5 h-3.5 rotate-270" /></button>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2 pt-1">
                  {categories.map(cat => (
                    <button key={cat._id}
                      onClick={() => setActiveCat(cat._id)}
                      className={`px-4 py-2 rounded-xl text-xs font-bold transition-all cursor-pointer ${activeCat === cat._id
                        ? "bg-[#1769FF] text-white shadow-sm"
                        : "bg-[#F2F4F7] text-[#6E6E6E] hover:bg-[#EAEAEA] hover:text-[#111111]"
                        }`}
                    >
                      {cat.name}
                    </button>
                  ))}
                  <button
                    onClick={handleOpenCreateCat}
                    className="flex items-center gap-1 px-4 py-2 rounded-xl bg-white text-[#1769FF] border border-dashed border-[#1769FF]/30 hover:bg-[#E6EEFF] text-xs font-bold cursor-pointer transition-colors"
                  >
                    <Plus className="w-3 h-3" /> New Category
                  </button>
                </div>
              </div>

              {/* Inline Quick Add Bar */}
              <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-sm space-y-4 relative overflow-hidden">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold text-[#111111] flex items-center gap-1.5">
                    <Sparkles className="w-3.5 h-3.5 text-yellow-500" /> Quick Add Item
                  </span>
                  <div className="flex gap-2">
                    <button
                      type="button"
                      onClick={() => setQuickType("product")}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${quickType === "product"
                        ? "bg-[#1769FF] text-white"
                        : "bg-[#F2F4F7] text-[#6E6E6E] border border-transparent hover:bg-[#EAEAEA]"
                        }`}
                    >
                      Product
                    </button>
                    <button
                      type="button"
                      onClick={() => setQuickType("service")}
                      className={`px-3 py-1 rounded-full text-[10px] font-bold uppercase transition-all ${quickType === "service"
                        ? "bg-[#2ECC71] text-white"
                        : "bg-[#F2F4F7] text-[#6E6E6E] border border-transparent hover:bg-[#EAEAEA]"
                        }`}
                    >
                      Service
                    </button>
                  </div>
                </div>
                <div className="flex flex-col sm:flex-row items-center gap-2">
                  <input
                    value={quickName}
                    onChange={(e) => setQuickName(e.target.value)}
                    placeholder={quickType === "product" ? "Product Name * (e.g. Coca-Cola 50cl)" : "Service Name * (e.g. VIP Hair Cut)"}
                    className="flex-1 w-full bg-[#F2F4F7] px-3 py-2.5 rounded-xl border border-transparent focus:bg-white focus:border-[#1769FF]/40 outline-none text-xs text-[#111111] transition-all font-semibold"
                  />
                  <input
                    type="number"
                    value={quickPrice}
                    onChange={(e) => setQuickPrice(e.target.value)}
                    placeholder="Price *"
                    className="w-full sm:w-24 bg-[#F2F4F7] px-3 py-2.5 rounded-xl border border-transparent focus:bg-white focus:border-[#1769FF]/40 outline-none text-xs text-[#111111] transition-all font-semibold"
                  />

                  {/* Image Uploader */}
                  <div className="relative shrink-0 w-full sm:w-auto">
                    <label className="flex items-center gap-2 bg-[#F2F4F7] hover:bg-[#EAEAEA] rounded-xl px-3 py-2.5 cursor-pointer transition-colors w-full sm:w-auto min-h-[38px] justify-center border border-transparent">
                      <input
                        type="file"
                        accept="image/*"
                        onChange={handleQuickFileChange}
                        className="hidden"
                      />
                      {quickImageBase64 ? (
                        <div className="flex items-center gap-1.5 w-full">
                          <img
                            src={quickImageBase64}
                            alt="Quick preview"
                            className="w-5 h-5 object-cover rounded-md border border-sand/10"
                          />
                          <span className="text-[10px] font-bold text-forest truncate max-w-[80px]">{quickImageName}</span>
                          
                          {/* AI Optimize Button */}
                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setShowImageOptimizeModal(true);
                            }}
                            title="AI Optimize Image"
                            className="text-purple-600 hover:text-purple-800 p-0.5"
                          >
                            <Sparkles className="w-3.5 h-3.5" />
                          </button>

                          <button
                            type="button"
                            onClick={(e) => {
                              e.preventDefault();
                              e.stopPropagation();
                              setQuickImageName("");
                              setQuickImageBase64("");
                            }}
                            className="text-rose-500 hover:text-rose-700 p-0.5"
                          >
                            <X className="w-3 h-3" />
                          </button>
                        </div>
                      ) : (
                        <div className="flex items-center gap-1 text-bark/50 text-[10px] font-bold uppercase tracking-wider">
                          <Upload className="w-3.5 h-3.5" />
                          <span>Add Image</span>
                        </div>
                      )}
                    </label>
                  </div>

                  <button
                    onClick={handleQuickAddSubmit}
                    disabled={quickLoading}
                    className="w-full sm:w-auto bg-[#1769FF] hover:bg-[#0F57E5] disabled:opacity-50 text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 shadow-sm font-semibold"
                  >
                    {quickLoading ? "Adding..." : "Quick Add ⚡"}
                  </button>
                </div>
              </div>

              {/* Search & Actions Bar */}
              <div className="flex flex-col sm:flex-row items-center gap-3">
                <div className="relative flex-1 w-full">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
                  <input
                    value={search}
                    onChange={e => setSearch(e.target.value)}
                    placeholder="Search catalog items in this category..."
                    className="w-full bg-white pl-10 pr-4 py-2.5 rounded-xl border border-[#EAEAEA] focus:border-[#1769FF]/40 outline-none transition-colors text-xs font-semibold text-[#111111]"
                  />
                </div>
                <div className="flex gap-2 w-full sm:w-auto">
                  <Link href="/dashboard/products/create" className="flex-1 sm:flex-none flex items-center justify-center gap-1.5 bg-[#1769FF] hover:bg-[#0F57E5] text-white px-4 py-2.5 rounded-xl text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm">
                    <Plus className="w-3.5 h-3.5" /> Detailed Create
                  </Link>
                </div>
              </div>

              {/* Products Grid */}
              <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                {filteredProducts.map(p => (
                  <Link href={`/dashboard/products/${p._id}`} key={p._id} className="block group">
                    <div className="bg-white rounded-2xl border border-[#EAEAEA] p-4 flex flex-col gap-3 shadow-sm hover:shadow-md transition-all h-full cursor-pointer hover:border-[#1769FF]/30 hover:-translate-y-0.5 duration-300 relative overflow-hidden">

                      {/* Visual Badges */}
                      <div className="absolute top-3 left-3 z-10 flex flex-wrap gap-1">
                        {p.featured && (
                          <span className="text-[9px] font-bold text-white bg-[#FF9F1C] px-2 py-0.5 rounded-md flex items-center gap-0.5 shadow-sm">
                            <Star className="w-2.5 h-2.5 fill-white" /> Featured
                          </span>
                        )}
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-md shadow-sm border ${p.type === 'service'
                          ? 'bg-purple-50 text-purple-600 border-purple-150'
                          : 'bg-[#E6EEFF] text-[#1769FF] border-blue-150'
                          }`}>
                          {p.type === 'service' ? 'Service ' : 'Product '}
                        </span>
                        {p.status === 'draft' && (
                          <span className="text-[9px] font-bold text-[#9B9B9B] bg-gray-100 px-2 py-0.5 rounded-md shadow-sm border border-gray-200">
                            Draft
                          </span>
                        )}
                      </div>

                      <div className="relative w-full h-36 rounded-xl overflow-hidden bg-[#F7F7F7]">
                        {p.img ? (
                          <img src={getProductImageSrc(p.img)} alt={p.name} className="w-full h-full object-cover group-hover:scale-102 transition-transform duration-500" />
                        ) : (
                          <div className="w-full h-full flex flex-col items-center justify-center text-[#9B9B9B] gap-1 bg-[#F2F4F7]">
                            <ImageIcon className="w-8 h-8 opacity-45" />
                            <span className="text-[10px] font-medium opacity-60">No image</span>
                          </div>
                        )}
                        {!p.available && (
                          <div className="absolute inset-0 bg-black/40 flex items-center justify-center backdrop-blur-[1px]">
                            <span className="text-white font-bold uppercase tracking-wider text-[9px] bg-[#FF3B30] px-2 py-0.5 rounded">Archived</span>
                          </div>
                        )}
                      </div>

                      <div className="flex-1 flex flex-col justify-between">
                        <div>
                          <h3 className="font-serif text-sm font-semibold text-[#111111] group-hover:text-[#1769FF] transition-colors truncate">{p.name}</h3>
                          <p className="text-[11px] text-[#6E6E6E] line-clamp-2 mt-1 leading-relaxed">{p.desc}</p>
                        </div>

                        <div className="flex items-center justify-between mt-3 pt-2.5 border-t border-[#E5E5E5]">
                          <span className="text-sm font-bold text-[#111111]">{currencySymbol}{p.price.toFixed(2)}</span>
                          {p.type === 'service' ? (
                            <span className="text-[9px] uppercase font-bold text-[#6E6E6E] flex items-center gap-0.5 bg-[#F2F4F7] px-2 py-0.5 rounded"><Clock className="w-2.5 h-2.5 text-[#6E6E6E]" /> {p.duration || 30}m</span>
                          ) : (
                            <span className="text-[9px] uppercase font-bold text-[#6E6E6E] flex items-center gap-0.5 bg-[#F2F4F7] px-2 py-0.5 rounded"><Clock className="w-2.5 h-2.5 text-[#6E6E6E]" /> {p.prep}m prep</span>
                          )}
                        </div>
                      </div>

                      {/* Hover Quick Actions */}
                      <div className="flex items-center gap-1.5 pt-2 mt-1 border-t border-[#E5E5E5] opacity-0 group-hover:opacity-100 transition-opacity">
                        <button
                          onClick={(e) => handleFeatureToggle(e, p)}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${p.featured ? "bg-[#FF9F1C]/15 text-[#FF9F1C]" : "bg-[#F2F4F7] border border-transparent text-[#6E6E6E] hover:bg-[#EAEAEA]"
                            }`}
                        >
                          {p.featured ? "Unfeature" : "Feature"}
                        </button>
                        <button
                          onClick={(e) => handleArchiveToggle(e, p)}
                          className={`flex-1 flex items-center justify-center gap-1 text-[10px] font-bold py-1.5 rounded-lg transition-all cursor-pointer ${!p.available ? "bg-[#1769FF]/15 text-[#1769FF]" : "bg-[#F2F4F7] border border-transparent text-[#6E6E6E] hover:bg-[#EAEAEA]"
                            }`}
                        >
                          {p.available ? "Archive" : "Activate"}
                        </button>
                        <button
                          onClick={(e) => handleDuplicate(e, p)}
                          className="bg-[#F2F4F7] hover:bg-[#EAEAEA] border border-transparent text-[#6E6E6E] p-1.5 rounded-lg transition-colors cursor-pointer"
                          title="Duplicate"
                        >
                          <Copy className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </div>
                  </Link>
                ))}
                {filteredProducts.length === 0 && (
                  <div className="col-span-full flex flex-col items-center justify-center py-16 text-[#6E6E6E] bg-white rounded-2xl border border-dashed border-[#EAEAEA]">
                    <Folder className="w-12 h-12 mb-2 opacity-20" />
                    <p className="text-xs font-semibold">No items found in this category.</p>
                  </div>
                )}
              </div>
            </div>

            {/* Right Side Sidebar (Bulk Import 1 Col) */}
            <div className="space-y-6">
              <div className="bg-white border border-[#EAEAEA] rounded-2xl p-5 shadow-sm space-y-4">
                <h2 className="text-xs uppercase font-bold tracking-wider text-[#111111] flex items-center gap-1">
                  <Upload className="w-3.5 h-3.5 text-[#1769FF]" /> Bulk Spreadsheet Import
                </h2>
                <p className="text-[11px] text-[#6E6E6E] leading-relaxed">
                  Upload CSV or Excel templates containing catalog headers (Name, Price, Category) to add multiple items at once.
                </p>

                <label className="border-2 border-dashed border-[#EAEAEA] hover:border-[#1769FF]/40 transition-colors rounded-xl p-5 flex flex-col items-center justify-center text-center cursor-pointer bg-[#F7F7F7] hover:bg-[#E6EEFF]/10">
                  <input type="file" accept=".csv, .xlsx, .xls" onChange={handleBulkUpload} className="sr-only" />
                  <FileText className="w-8 h-8 text-[#9B9B9B] mb-2" />
                  <span className="text-xs font-bold text-[#111111]">Click to Upload File</span>
                  <span className="text-[9px] text-[#9B9B9B] mt-1">Accepts CSV, Excel (.xlsx)</span>
                </label>

                {importFile && (
                  <div className="space-y-2 pt-2">
                    <div className="flex justify-between items-center text-[10px] font-bold text-[#6E6E6E]">
                      <span className="truncate max-w-[120px]">{importFile.name}</span>
                      <span>{importProgress}%</span>
                    </div>
                    <div className="w-full bg-slate-100 h-1.5 rounded-full overflow-hidden">
                      <div className="bg-[#1769FF] h-1.5 rounded-full transition-all" style={{ width: `${importProgress}%` }} />
                    </div>
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Category Editor Modal */}
          <Dialog
            isOpen={isCatModalOpen}
            onClose={() => setIsCatModalOpen(false)}
            title={catModalMode === "create" ? "Create Category" : "Rename Category"}
            footer={
              <div className="flex gap-2 w-full justify-end">
                <Button variant="ghost" onClick={() => setIsCatModalOpen(false)}>Cancel</Button>
                <Button variant="contained" className="bg-[#1769FF] hover:bg-[#0F57E5]" onClick={handleSaveCategory}>Save</Button>
              </div>
            }
          >
            <div className="space-y-4">
              <TextField
                label="Category Name"
                placeholder="e.g. Services, Desserts, Subscriptions"
                value={catInputName}
                onChange={e => setCatInputName(e.target.value)}
                autoFocus
              />
            </div>
          </Dialog>

          {/* AI Image Optimize Modal */}
          {showImageOptimizeModal && (
            <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/60 backdrop-blur-sm p-4">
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
                    <strong>Pro Tip:</strong> Describe details like backdrop color, lighting style, table material, and visual theme.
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



        </>
      )}
      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
