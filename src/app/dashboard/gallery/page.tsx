"use client";

import React, { useState, useEffect } from "react";
import GalleryManager from "@/components/dashboard/GalleryManager";

export default function DashboardGalleryPage() {
  const [slug, setSlug] = useState("");

  useEffect(() => {
    if (typeof window !== "undefined") {
      const storedSlug = localStorage.getItem("website_slug");
      if (storedSlug) setSlug(storedSlug);
    }
  }, []);

  return (
    <div className="p-6 w-full space-y-6">
      <div className="space-y-1">
        <h1 className="font-serif text-2xl font-semibold text-bark">Storefront Video Gallery</h1>
        <p className="text-xs text-text-secondary">
          Upload and manage videos, product demos, and reels that display on your public storefront gallery.
        </p>
      </div>

      <div className="bg-cream border border-sand/20 rounded-2xl p-6 shadow-xs">
        <GalleryManager storeSlug={slug} />
      </div>
    </div>
  );
}
