"use client";

import React, { useState, Suspense } from "react";
import { Search, Utensils, Plus } from "lucide-react";
import { useStorefront } from "../StorefrontContext";
import FreshMarketShop from "../templates/fresh-market/FreshMarketShop";
import VerdeMarketShop from "../templates/verde-market/VerdeMarketShop";

const imgUrl = (img: string) => {
  if (!img) return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80";
  return img.startsWith("http") || img.startsWith("data:")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontMenuPage() {
  const {
    categories,
    products,
    addToCart,
    selectedTheme,
    currencySymbol,
    merchantIsPremium,
    setSelectedProductForDetails,
    config,
    paymentSettings,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [activeCategory, setActiveCategory] = useState("all");
  const [searchQuery, setSearchQuery] = useState("");

  // Filtering logic
  const filteredProducts = products.filter((prod) => {
    const matchesCategory = activeCategory === "all" || prod.categoryId === activeCategory;
    const matchesSearch = prod.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (prod.desc && prod.desc.toLowerCase().includes(searchQuery.toLowerCase()));
    return matchesCategory && matchesSearch;
  });

  if (config?.template === "fresh-market") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#F7FAF8]" />}>
        <FreshMarketShop />
      </Suspense>
    );
  }
  if (config?.template === "verde-market") {
    return (
      <Suspense fallback={<div className="min-h-screen bg-[#FAF7F0]" />}>
        <VerdeMarketShop />
      </Suspense>
    );
  }

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 md:px-16 space-y-8 sm:space-y-12">
      {/* Title Header */}
      <div className="text-center space-y-4">
        <span style={{ color: selectedTheme.accent }} className="text-xs sm:text-sm font-bold uppercase tracking-wider block">
          Curated for You
        </span>
        <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-3xl sm:text-4xl md:text-6xl font-bold leading-tight">
          Our Special Menu
        </h1>
        <p style={{ color: selectedTheme.textMuted }} className="text-xs sm:text-sm max-w-md mx-auto leading-relaxed">
          Explore delicious offerings crafted by our top chefs. Order now for fast delivery or collection.
        </p>
      </div>

      {/* Search & Categories Bar */}
      <div className="flex flex-col md:flex-row justify-between items-center gap-6 border-b border-gray-100 pb-8">
        {/* Categories list */}
        <div className="flex gap-2 flex-wrap justify-center md:justify-start flex-1">
          <button
            onClick={() => setActiveCategory("all")}
            style={{
              backgroundColor: activeCategory === "all" ? selectedTheme.buttonBg : selectedTheme.cardBg,
              color: activeCategory === "all" ? selectedTheme.buttonText : selectedTheme.textForest,
              borderColor: selectedTheme.border
            }}
            className="px-5 py-2.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer shadow-xs"
          >
            All Items
          </button>
          {categories.map((c) => (
            <button
              key={c._id}
              onClick={() => setActiveCategory(c._id)}
              style={{
                backgroundColor: activeCategory === c._id ? selectedTheme.buttonBg : selectedTheme.cardBg,
                color: activeCategory === c._id ? selectedTheme.buttonText : selectedTheme.textForest,
                borderColor: selectedTheme.border
              }}
              className="px-5 py-2.5 rounded-full text-xs font-bold border transition-all duration-200 cursor-pointer shadow-xs"
            >
              {c.name}
            </button>
          ))}
        </div>

        {/* Search Input Box */}
        <div className="relative w-full md:max-w-xs shrink-0">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search menu..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-2.5 bg-white border border-[#E1DDD0] rounded-full text-xs focus:outline-none focus:border-[#EAA542] text-[#1A3B32] shadow-xs"
          />
        </div>
      </div>

      {/* Premium Campaigns Banners (New Menu Announcement & Seasonal Specials) */}
      {merchantIsPremium && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 animate-fade-in">
          {/* New Menu Announcement Banner */}
          <div 
            style={{ backgroundColor: selectedTheme.tagBg, borderColor: selectedTheme.border }}
            className="border rounded-[2rem] p-6 shadow-xs flex items-center gap-4 relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-emerald-50 border border-emerald-100 flex items-center justify-center text-xl flex-shrink-0">
              🆕
            </div>
            <div className="space-y-1">
              <span style={{ color: selectedTheme.accent }} className="text-[9px] font-bold uppercase tracking-wider block">New menu announcement</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-sm font-bold">Chef's New Creations</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed opacity-90">
                Explore our newly uploaded items! Use code <strong className="font-mono text-emerald-600 bg-white border border-emerald-100 px-1.5 py-0.5 rounded text-[10px]">NEWITEMS</strong> to save on new arrivals.
              </p>
            </div>
          </div>

          {/* Seasonal Promotion Banner */}
          <div 
            style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
            className="border rounded-[2rem] p-6 shadow-xs flex items-center gap-4 relative overflow-hidden"
          >
            <div className="w-12 h-12 rounded-full bg-amber-50 border border-amber-100 flex items-center justify-center text-xl flex-shrink-0">
              🍂
            </div>
            <div className="space-y-1">
              <span style={{ color: selectedTheme.accent }} className="text-[9px] font-bold uppercase tracking-wider block">Seasonal specials</span>
              <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-sm font-bold">Fall Food Festival</h3>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed opacity-90">
                Enjoy seasonal specials curated just for you. Apply code <strong className="font-mono text-[#EAA542] bg-white border border-amber-100 px-1.5 py-0.5 rounded text-[10px]">SEASONAL</strong> at checkout.
              </p>
            </div>
          </div>
        </div>
      )}

      {/* Grid Content */}
      {filteredProducts.length === 0 ? (
        <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="text-center py-24 rounded-[2rem] border">
          <ShoppingBag style={{ color: `${selectedTheme.textForest}40` }} className="w-12 h-12 mx-auto mb-4" />
          <p style={{ color: selectedTheme.textMuted }} className="font-serif text-lg font-medium">
            No dishes found matching your criteria.
          </p>
          <button
            onClick={() => { setActiveCategory("all"); setSearchQuery(""); }}
            style={{ color: selectedTheme.accent }}
            className="mt-2 text-xs font-bold hover:underline cursor-pointer"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 sm:gap-8">
          {filteredProducts.map((prod) => {
            const isFashion = config?.themeType === "fashion";
            const isMinimal = config?.themeType === "minimal";
            return (
              <div
                key={prod._id}
                style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                className={`overflow-hidden border transition-all duration-300 flex flex-col group ${
                  isMinimal ? "rounded-none shadow-none border-b" : "rounded-3xl shadow-sm hover:shadow-xl"
                }`}
              >
                <div 
                  onClick={() => setSelectedProductForDetails(prod)}
                  className={`${isFashion ? "h-64 sm:h-72" : "h-48 sm:h-56"} overflow-hidden relative cursor-pointer`}
                >
                  <img
                    src={imgUrl(prod.img)}
                    alt={prod.name}
                    className="w-full h-full object-cover group-hover:scale-103 transition-transform duration-500"
                  />
                  {prod.featured && (
                    <span
                      style={{ backgroundColor: selectedTheme.accent, color: "#FFF" }}
                      className={`absolute top-4 left-4 text-[9px] font-bold tracking-widest uppercase px-3 py-1 shadow-sm ${
                        isMinimal ? "rounded-none" : "rounded-full"
                      }`}
                    >
                      {isFashion ? "Must Have" : "Top Pick"}
                    </span>
                  )}
                </div>
                <div className="p-4 sm:p-6 flex flex-col flex-1">
                  <h3 
                    onClick={() => setSelectedProductForDetails(prod)}
                    style={{ color: selectedTheme.textForest }} 
                    className={`font-serif text-xl font-bold mb-2 group-hover:opacity-80 transition-opacity cursor-pointer ${
                      isFashion ? "uppercase tracking-wider font-sans text-lg" : ""
                    }`}
                  >
                    {prod.name}
                  </h3>
                  <p 
                    onClick={() => setSelectedProductForDetails(prod)}
                    style={{ color: selectedTheme.textMuted }} 
                    className="text-xs leading-relaxed mb-6 flex-1 cursor-pointer"
                  >
                    {prod.desc || (isFashion ? "Exquisite seasonal designer pick." : "Prepared fresh using locally sourced premium kitchen ingredients.")}
                  </p>
                  <div className="flex items-center justify-between mt-auto">
                    {!showPrices || !prod.price || prod.price === 0 ? (
                      <span style={{ color: selectedTheme.textForest }} className="text-sm font-semibold opacity-75">Chat for Price</span>
                    ) : (
                      <span style={{ color: selectedTheme.textForest }} className="text-xl font-bold">{currencySymbol}{prod.price.toFixed(2)}</span>
                    )}

                    {!showPrices || !prod.price || prod.price === 0 ? (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          const cleanPhone = (chatPhone || paymentSettings?.phone || '').replace(/\D/g, '');
                          const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I am interested in "${prod.name}" and would like to get the price.`)}`;
                          window.open(url, '_blank');
                        }}
                        style={{ backgroundColor: "#25D366", color: "#FFF" }}
                        className={`px-5 py-2 text-xs font-bold hover:opacity-90 transition-all cursor-pointer shadow-sm ${
                          isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                        }`}
                      >
                        Chat to Buy 💬
                      </button>
                    ) : (
                      <button
                        onClick={() => addToCart(prod)}
                        style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                        className={`px-5 py-2 text-xs font-bold hover:opacity-90 transition-all cursor-pointer shadow-sm ${
                          isFashion ? "uppercase tracking-widest font-sans rounded-none" : "rounded-full"
                        }`}
                      >
                        {isFashion ? "ADD" : "Add"}
                      </button>
                    )}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
