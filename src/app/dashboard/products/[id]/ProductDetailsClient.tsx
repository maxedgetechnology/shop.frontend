"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { getCurrencySymbol } from "@/lib/currencies";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { 
  ArrowLeft, Edit3, Trash2, Image as ImageIcon, Save,
  TrendingUp, ShoppingBag, Star, Archive, Copy, Loader2,
  Package, Calendar, HelpCircle, LayoutGrid, DollarSign
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Checkbox } from "@/components/ui/Checkbox";
import { Snackbar } from "@/components/ui/Snackbar";

export default function ProductDetailsPage() {
  const params = useParams();
  const router = useRouter();
  const id = params.id as string;
  
  // Toast notifications
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const [loading, setLoading] = useState(true);
  const [isEditing, setIsEditing] = useState(false);
  const [product, setProduct] = useState<any>(null);
  const [categories, setCategories] = useState<any[]>([]);
  const [currencySymbol, setCurrencySymbol] = useState("$");
  const [activeTab, setActiveTab] = useState<"basic" | "inventory" | "advanced">("basic");

  // Helper: Get JWT Request Headers
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  // Helper: Image Source Resolver
  const getProductImageSrc = (img: string) => {
    if (!img) return "https://images.unsplash.com/photo-1546069901-ba9599a7e63c?auto=format&fit=crop&w=600&q=80";
    if (img.startsWith("data:") || img.startsWith("http://") || img.startsWith("https://")) {
      return img;
    }
    return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
  };

  const loadInitialData = async () => {
    setLoading(true);
    const curr = localStorage.getItem("my247_currency") || "NGN";
    setCurrencySymbol(getCurrencySymbol(curr));

    // Load Categories
    try {
      const catRes = await fetch(apiUrl("/products/categories"), { headers: getHeaders() });
      if (catRes.ok) {
        const catData = await catRes.json();
        setCategories(catData);
      }
    } catch (_) {}

    // Load Product
    try {
      const res = await fetch(apiUrl(`/products/products/${id}`), {
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to load catalog details");
      const data = await res.json();
      data.orders = data.orders || 0;
      data.revenue = data.revenue || 0;
      data.rating = data.rating || "5.0";
      data.type = data.type || "product";
      data.status = data.status || "active";
      setProduct(data);
    } catch (err: any) {
      triggerToast(err.message || "Error loading product");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (id) {
      loadInitialData();
    }
  }, [id]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setProduct({ ...product, img: reader.result as string });
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSave = async () => {
    try {
      const res = await fetch(apiUrl(`/products/products/${id}`), {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({
          name: product.name,
          desc: product.desc,
          price: product.price,
          prep: product.prep,
          available: product.available,
          featured: product.featured,
          img: product.img,
          categoryId: product.categoryId,
          type: product.type,
          status: product.status,
          sku: product.sku,
          barcode: product.barcode,
          brand: product.brand,
          manufacturer: product.manufacturer,
          vendor: product.vendor,
          costPrice: product.costPrice,
          discountPrice: product.discountPrice,
          trackInventory: product.trackInventory,
          stockQuantity: product.stockQuantity,
          duration: product.duration,
          bookingRequired: product.bookingRequired,
          walkInAllowed: product.walkInAllowed,
          maxParticipants: product.maxParticipants,
        }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      const updatedData = await res.json();
      // restore mock stats
      updatedData.orders = product.orders;
      updatedData.revenue = product.revenue;
      updatedData.rating = product.rating;
      setProduct(updatedData);
      setIsEditing(false);
      triggerToast("Catalog details saved successfully.");
    } catch (err: any) {
      triggerToast(err.message || "Error saving product");
    }
  };

  const handleDelete = async () => {
    if(confirm("Are you sure you want to completely delete this item?")) {
      try {
        const res = await fetch(apiUrl(`/products/products/${id}`), {
          method: "DELETE",
          headers: getHeaders(),
        });
        if (!res.ok) throw new Error("Failed to delete product");
        triggerToast(`Product "${product.name}" deleted.`);
        setTimeout(() => {
          router.push("/dashboard/products");
        }, 500);
      } catch (err: any) {
        triggerToast(err.message || "Error deleting product");
      }
    }
  };

  const handleDuplicate = async () => {
    try {
      const res = await fetch(apiUrl(`/products/products/${id}/duplicate`), {
        method: "POST",
        headers: getHeaders(),
      });
      if (!res.ok) throw new Error("Failed to duplicate product");
      const newProduct = await res.json();
      triggerToast(`Duplicated "${product.name}" as copy.`);
      setTimeout(() => {
        router.push(`/dashboard/products/${newProduct._id}`);
      }, 500);
    } catch (err: any) {
      triggerToast(err.message || "Error duplicating product");
    }
  };

  const handleArchiveToggle = async () => {
    const nextVal = !product.available;
    setProduct({ ...product, available: nextVal });

    try {
      const res = await fetch(apiUrl(`/products/products/${id}`), {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ available: nextVal }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      triggerToast(nextVal ? "Product restored." : "Product archived.");
    } catch (err: any) {
      triggerToast(err.message || "Error archiving product");
    }
  };

  const handleFeatureToggle = async () => {
    const nextVal = !product.featured;
    setProduct({ ...product, featured: nextVal });

    try {
      const res = await fetch(apiUrl(`/products/products/${id}`), {
        method: "PUT",
        headers: getHeaders(),
        body: JSON.stringify({ featured: nextVal }),
      });
      if (!res.ok) throw new Error("Failed to update product");
      triggerToast(nextVal ? "Product marked as Featured." : "Product unmarked from Featured.");
    } catch (err: any) {
      triggerToast(err.message || "Error featuring product");
    }
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading item details...</p>
      </div>
    );
  }

  if (!product) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <p className="text-sm font-semibold text-terracotta">Catalog item not found.</p>
        <Link href="/dashboard/products" className="mt-4 text-olive hover:underline">Return to Catalog</Link>
      </div>
    );
  }

  return (
    <div className="p-6 w-full space-y-6 font-sans text-forest">
      
      {/* Back link & Actions toolbar */}
      <div className="flex flex-col sm:flex-row justify-between sm:items-center gap-3">
        <Link href="/dashboard/products" className="inline-flex items-center gap-1.5 text-xs font-semibold text-bark/50 hover:text-forest transition-colors">
          <ArrowLeft className="w-4 h-4" /> Back to Catalog
        </Link>
        
        <div className="flex flex-wrap gap-2">
          {!isEditing ? (
            <>
              <Button variant="outlined" size="sm" startIcon={<Edit3 className="w-3.5 h-3.5" />} onClick={() => setIsEditing(true)}>Edit</Button>
              <Button variant="outlined" size="sm" startIcon={<Copy className="w-3.5 h-3.5" />} onClick={handleDuplicate}>Duplicate</Button>
              <Button variant="outlined" size="sm" startIcon={<Archive className="w-3.5 h-3.5" />} onClick={handleArchiveToggle}>
                {product.available ? "Archive" : "Unarchive"}
              </Button>
              <Button variant="outlined" size="sm" startIcon={<Star className="w-3.5 h-3.5" />} onClick={handleFeatureToggle}>
                {product.featured ? "Unfeature" : "Feature"}
              </Button>
              <Button variant="ghost" className="text-terracotta hover:bg-terracotta/10 border-transparent font-bold" size="sm" startIcon={<Trash2 className="w-3.5 h-3.5" />} onClick={handleDelete}>Delete</Button>
            </>
          ) : (
            <>
              <Button variant="ghost" size="sm" onClick={() => {
                setIsEditing(false);
                loadInitialData();
              }}>Cancel</Button>
              <Button variant="contained" size="sm" startIcon={<Save className="w-3.5 h-3.5" />} onClick={handleSave}>Save Changes</Button>
            </>
          )}
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Col: Image & Stats */}
        <div className="space-y-6">
          <div className="bg-cream border border-sand/15 rounded-2xl overflow-hidden shadow-sm">
            <div className="relative w-full h-64 bg-ivory">
              {product.img ? (
                <img src={getProductImageSrc(product.img)} alt={product.name} className="w-full h-full object-cover" />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center text-[#9B9B9B] gap-1 bg-[#F2F4F7]">
                  <ImageIcon className="w-12 h-12 opacity-45" />
                  <span className="text-xs font-medium opacity-60">No image uploaded</span>
                </div>
              )}
              
              {/* Badges overlay */}
              <div className="absolute top-3 left-3 flex flex-wrap gap-1">
                {!product.available && (
                  <span className="text-white font-bold uppercase tracking-wider text-[9px] bg-black/60 px-2.5 py-1 rounded-full flex items-center gap-1 backdrop-blur-[1px]">
                    <Archive className="w-3 h-3" /> Archived
                  </span>
                )}
                {product.featured && (
                  <span className="text-white font-bold uppercase tracking-wider text-[9px] bg-olive px-2.5 py-1 rounded-full flex items-center gap-1">
                    <Star className="w-3 h-3 fill-cream" /> Featured
                  </span>
                )}
                <span className={`text-white font-bold uppercase tracking-wider text-[9px] px-2.5 py-1 rounded-full ${
                  product.type === "service" ? "bg-blue-600" : "bg-forest"
                }`}>
                  {product.type === "service" ? "Service ⚡" : "Product 📦"}
                </span>
              </div>

              {isEditing && (
                <>
                  <input
                    type="file"
                    accept="image/*"
                    id="edit-product-image"
                    className="hidden"
                    onChange={handleFileChange}
                  />
                  <label
                    htmlFor="edit-product-image"
                    className="absolute bottom-3 right-3 bg-white/90 hover:bg-white text-forest p-2 rounded-lg shadow-md transition-colors cursor-pointer"
                  >
                    <ImageIcon className="w-5 h-5" />
                  </label>
                </>
              )}
            </div>
            {!isEditing && (
              <div className="p-5">
                <span className="text-[10px] font-bold uppercase tracking-wider text-bark/40">
                  {product.status === "draft" ? "Draft" : "Active"} Item
                </span>
                <h1 className="font-serif text-xl font-bold text-forest leading-tight mt-1">{product.name}</h1>
                <p className="font-serif text-lg font-bold text-olive mt-1">{currencySymbol}{product.price.toFixed(2)}</p>
              </div>
            )}
          </div>

          {!isEditing && (
            <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm space-y-4">
              <h2 className="text-xs uppercase font-bold tracking-wider text-forest">Performance</h2>
              <div className="space-y-3">
                <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><ShoppingBag className="w-4 h-4 text-olive" /> Total Bookings/Orders</div>
                  <span className="font-bold text-forest text-sm">{product.orders}</span>
                </div>
                <div className="flex items-center justify-between border-b border-sand/10 pb-2">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><TrendingUp className="w-4 h-4 text-olive" /> Total Revenue</div>
                  <span className="font-bold text-forest text-sm">{currencySymbol}{product.revenue.toFixed(2)}</span>
                </div>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-bark/60 text-xs font-semibold"><Star className="w-4 h-4 text-amber-500" /> Avg Rating</div>
                  <span className="font-bold text-forest text-sm">{product.rating} / 5.0</span>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Right Col: Details Tabs & Form */}
        <div className="lg:col-span-2 space-y-6">
          
          {/* Tab Switcher */}
          <div className="bg-cream border border-sand/15 p-1 rounded-xl flex gap-1 shadow-sm">
            <button
              onClick={() => setActiveTab("basic")}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "basic" ? "bg-forest text-cream shadow-sm" : "text-bark/60 hover:bg-sand/10"
              }`}
            >
              Basic Details
            </button>
            <button
              onClick={() => setActiveTab("inventory")}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "inventory" ? "bg-forest text-cream shadow-sm" : "text-bark/60 hover:bg-sand/10"
              }`}
            >
              {product.type === "service" ? "Service Scheduling" : "Inventory & Stock"}
            </button>
            <button
              onClick={() => setActiveTab("advanced")}
              className={`flex-1 py-2 text-xs font-semibold rounded-lg transition-all ${
                activeTab === "advanced" ? "bg-forest text-cream shadow-sm" : "text-bark/60 hover:bg-sand/10"
              }`}
            >
              Advanced Pricing & Brand
            </button>
          </div>

          <div className="bg-cream border border-sand/15 rounded-2xl p-6 shadow-sm">
            {activeTab === "basic" && (
              <div className="space-y-5">
                <h3 className="text-xs uppercase font-bold tracking-wider text-forest pb-2 border-b border-sand/10 flex items-center gap-2">
                  <LayoutGrid className="w-4 h-4 text-olive" /> Core Details
                </h3>

                {isEditing && (
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-semibold text-forest">Item Type</label>
                    <div className="flex gap-2">
                      <button
                        type="button"
                        onClick={() => setProduct({ ...product, type: "product" })}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
                          product.type === "product"
                            ? "bg-forest text-cream shadow-sm"
                            : "bg-ivory border border-sand/20 text-bark/60 hover:bg-sand/10"
                        }`}
                      >
                        Product 📦
                      </button>
                      <button
                        type="button"
                        onClick={() => setProduct({ ...product, type: "service" })}
                        className={`flex-1 py-2 rounded-lg text-xs font-bold uppercase transition-all ${
                          product.type === "service"
                            ? "bg-olive text-cream shadow-sm"
                            : "bg-ivory border border-sand/20 text-bark/60 hover:bg-sand/10"
                        }`}
                      >
                        Service ⚡
                      </button>
                    </div>
                  </div>
                )}

                <TextField 
                  label="Item Name" 
                  value={product.name} 
                  onChange={e => setProduct({...product, name: e.target.value})}
                  disabled={!isEditing}
                  className={!isEditing ? "opacity-90" : ""}
                />
                
                <TextField 
                  label="Description" 
                  type="textarea"
                  rows={4}
                  value={product.desc || ""} 
                  onChange={e => setProduct({...product, desc: e.target.value})}
                  disabled={!isEditing}
                  className={!isEditing ? "opacity-90" : ""}
                />
                
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <TextField 
                    label={`Pricing (${currencySymbol})`} 
                    type="number"
                    value={product.price} 
                    onChange={e => setProduct({...product, price: parseFloat(e.target.value) || 0})}
                    disabled={!isEditing}
                    startAdornment={<span className="text-bark/40 font-serif">{currencySymbol}</span>}
                  />
                  
                  {product.type === "service" ? (
                    <TextField 
                      label="Service Duration (mins)" 
                      type="number"
                      value={product.duration || 30} 
                      onChange={e => setProduct({...product, duration: parseInt(e.target.value) || 30})}
                      disabled={!isEditing}
                      endAdornment={<span className="text-bark/40 text-xs">min</span>}
                    />
                  ) : (
                    <TextField 
                      label="Preparation Time (mins)" 
                      type="number"
                      value={product.prep || 15} 
                      onChange={e => setProduct({...product, prep: parseInt(e.target.value) || 15})}
                      disabled={!isEditing}
                      endAdornment={<span className="text-bark/40 text-xs">min</span>}
                    />
                  )}
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Category</label>
                    <select
                      value={product.categoryId}
                      onChange={e => setProduct({...product, categoryId: e.target.value})}
                      disabled={!isEditing}
                      className="w-full bg-ivory border border-sand/20 rounded-lg text-xs text-forest py-2.5 px-4 outline-none focus:border-olive appearance-none disabled:opacity-90"
                    >
                      {categories.map(c => (
                        <option key={c._id} value={c._id}>{c.name}</option>
                      ))}
                    </select>
                  </div>

                  <div className="w-full flex flex-col gap-1.5">
                    <label className="text-xs font-medium text-forest">Status</label>
                    <select
                      value={product.status || "active"}
                      onChange={e => setProduct({...product, status: e.target.value})}
                      disabled={!isEditing}
                      className="w-full bg-ivory border border-sand/20 rounded-lg text-xs text-forest py-2.5 px-4 outline-none focus:border-olive appearance-none disabled:opacity-90"
                    >
                      <option value="active">Active</option>
                      <option value="draft">Draft</option>
                    </select>
                  </div>
                </div>

                <div className="pt-4 border-t border-sand/10 flex flex-col gap-3">
                  <Checkbox 
                    label="Available for ordering immediately" 
                    checked={product.available} 
                    onChange={(c) => setProduct({...product, available: c})}
                    disabled={!isEditing}
                  />
                  <Checkbox 
                    label="Featured item listing" 
                    checked={product.featured} 
                    onChange={(c) => setProduct({...product, featured: c})}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            )}

            {activeTab === "inventory" && (
              <div className="space-y-5">
                {product.type === "service" ? (
                  <>
                    <h3 className="text-xs uppercase font-bold tracking-wider text-forest pb-2 border-b border-sand/10 flex items-center gap-2">
                      <Calendar className="w-4 h-4 text-olive" /> Service Scheduling Parameters
                    </h3>
                    
                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <TextField
                        label="Max Participants per Slot"
                        type="number"
                        value={product.maxParticipants || 1}
                        onChange={e => setProduct({...product, maxParticipants: parseInt(e.target.value) || 1})}
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="pt-4 border-t border-sand/10 flex flex-col gap-3">
                      <Checkbox 
                        label="Booking Appointment Required" 
                        checked={product.bookingRequired || false} 
                        onChange={(c) => setProduct({...product, bookingRequired: c})}
                        disabled={!isEditing}
                      />
                      <Checkbox 
                        label="Walk-In Appointments Allowed" 
                        checked={product.walkInAllowed !== false} 
                        onChange={(c) => setProduct({...product, walkInAllowed: c})}
                        disabled={!isEditing}
                      />
                    </div>
                  </>
                ) : (
                  <>
                    <h3 className="text-xs uppercase font-bold tracking-wider text-forest pb-2 border-b border-sand/10 flex items-center gap-2">
                      <Package className="w-4 h-4 text-olive" /> Physical Inventory Tracking
                    </h3>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <TextField
                        label="Stock Keeping Unit (SKU)"
                        value={product.sku || ""}
                        onChange={e => setProduct({...product, sku: e.target.value})}
                        disabled={!isEditing}
                      />
                      <TextField
                        label="Barcode / GTIN"
                        value={product.barcode || ""}
                        onChange={e => setProduct({...product, barcode: e.target.value})}
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                      <TextField
                        label="Stock Quantity"
                        type="number"
                        value={product.stockQuantity || 0}
                        onChange={e => setProduct({...product, stockQuantity: parseInt(e.target.value) || 0})}
                        disabled={!isEditing}
                      />
                      <TextField
                        label="Low Stock Alert Threshold"
                        type="number"
                        value={product.lowStockAlert || 5}
                        onChange={e => setProduct({...product, lowStockAlert: parseInt(e.target.value) || 5})}
                        disabled={!isEditing}
                      />
                    </div>

                    <div className="pt-4 border-t border-sand/10 flex flex-col gap-3">
                      <Checkbox 
                        label="Track Inventory Stock Level" 
                        checked={product.trackInventory || false} 
                        onChange={(c) => setProduct({...product, trackInventory: c})}
                        disabled={!isEditing}
                      />
                      <Checkbox 
                        label="Allow Backorders when out of stock" 
                        checked={product.allowBackorders || false} 
                        onChange={(c) => setProduct({...product, allowBackorders: c})}
                        disabled={!isEditing}
                      />
                    </div>
                  </>
                )}
              </div>
            )}

            {activeTab === "advanced" && (
              <div className="space-y-5">
                <h3 className="text-xs uppercase font-bold tracking-wider text-forest pb-2 border-b border-sand/10 flex items-center gap-2">
                  <DollarSign className="w-4 h-4 text-olive" /> Advanced Pricing & Branding
                </h3>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  <TextField 
                    label={`Cost Price (${currencySymbol})`} 
                    type="number"
                    value={product.costPrice || ""} 
                    onChange={e => setProduct({...product, costPrice: parseFloat(e.target.value) || 0})}
                    disabled={!isEditing}
                    startAdornment={<span className="text-bark/40 font-serif">{currencySymbol}</span>}
                  />
                  <TextField 
                    label={`Discount Price (${currencySymbol})`} 
                    type="number"
                    value={product.discountPrice || ""} 
                    onChange={e => setProduct({...product, discountPrice: parseFloat(e.target.value) || 0})}
                    disabled={!isEditing}
                    startAdornment={<span className="text-bark/40 font-serif">{currencySymbol}</span>}
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-5 pt-2">
                  <TextField 
                    label="Brand Name" 
                    value={product.brand || ""} 
                    onChange={e => setProduct({...product, brand: e.target.value})}
                    disabled={!isEditing}
                  />
                  <TextField 
                    label="Manufacturer" 
                    value={product.manufacturer || ""} 
                    onChange={e => setProduct({...product, manufacturer: e.target.value})}
                    disabled={!isEditing}
                  />
                  <TextField 
                    label="Vendor / Supplier" 
                    value={product.vendor || ""} 
                    onChange={e => setProduct({...product, vendor: e.target.value})}
                    disabled={!isEditing}
                  />
                </div>
              </div>
            )}
          </div>
        </div>

      </div>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
