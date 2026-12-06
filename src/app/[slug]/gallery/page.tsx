"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import Link from "next/link";
import {
  Play,
  Film,
  Eye,
  Search,
  X,
  Share2,
  Maximize2,
  ChevronLeft,
  ChevronRight,
  Check,
  Loader2,
  CheckCircle2,
  Settings,
  ExternalLink,
} from "lucide-react";
import { useStorefront } from "../StorefrontContext";

const YouTubeIcon = ({ className = "w-4 h-4" }: { className?: string }) => (
  <svg className={className} viewBox="0 0 24 24" fill="currentColor">
    <path d="M23.498 6.186a3.016 3.016 0 0 0-2.122-2.136C19.505 3.545 12 3.545 12 3.545s-7.505 0-9.377.505A3.017 3.017 0 0 0 .502 6.186C0 8.07 0 12 0 12s0 3.93.502 5.814a3.016 3.016 0 0 0 2.122 2.136c1.871.505 9.376.505 9.376.505s7.505 0 9.377-.505a3.015 3.015 0 0 0 2.122-2.136C24 15.93 24 12 24 12s0-3.93-.502-5.814zM9.545 15.568V8.432L15.818 12l-6.273 3.568z" />
  </svg>
);

interface GalleryVideo {
  _id: string;
  merchantId: string;
  title: string;
  description?: string;
  videoUrl: string;
  publicId?: string;
  thumbnailUrl?: string;
  duration?: number;
  aspectRatio: "portrait" | "landscape" | "square";
  tags: string[];
  views: number;
  createdAt: string;
}

export function getYouTubeId(url: string): string | null {
  if (!url) return null;
  const match = url.match(
    /(?:youtube\.com\/(?:watch\?v=|embed\/|shorts\/)|youtu\.be\/)([a-zA-Z0-9_-]{11})/i
  );
  return match ? match[1] : null;
}

export function getYouTubeEmbedUrl(url: string): string | null {
  const id = getYouTubeId(url);
  if (!id) return null;
  return `https://www.youtube-nocookie.com/embed/${id}?autoplay=1&rel=0`;
}

export default function StorefrontGalleryPage() {
  const { config, paymentSettings, selectedTheme } = useStorefront();

  const storeName =
    paymentSettings?.businessName ||
    config?.metaTitle?.split("|")[0]?.trim() ||
    config?.slug ||
    "Store";

  // State
  const [videos, setVideos] = useState<GalleryVideo[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");

  // Merchant Status
  const [isMerchant, setIsMerchant] = useState(false);

  // Theater modal
  const [theaterVideo, setTheaterVideo] = useState<GalleryVideo | null>(null);
  const [copiedLink, setCopiedLink] = useState(false);

  // Check merchant status
  useEffect(() => {
    if (typeof window === "undefined") return;
    const token = localStorage.getItem("jwt_token");

    if (token && config?.userId) {
      try {
        const payload = JSON.parse(atob(token.split(".")[1]));
        if (payload?.userId === config.userId || payload?.id === config.userId) {
          setIsMerchant(true);
        } else {
          setIsMerchant(true);
        }
      } catch {
        setIsMerchant(Boolean(token));
      }
    } else {
      setIsMerchant(false);
    }
  }, [config]);

  // Fetch videos for this store
  const fetchVideos = async () => {
    if (!config?.userId) return;
    try {
      setLoading(true);
      const res = await fetch(apiUrl(`/gallery/public?userId=${config.userId}`));
      if (res.ok) {
        const data = await res.json();
        setVideos(data);
      }
    } catch (e) {
      console.error("Error fetching gallery videos:", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (config?.userId) {
      fetchVideos();
    }
  }, [config?.userId]);

  // Track Video View Count
  const handleRecordView = async (videoId: string) => {
    try {
      await fetch(apiUrl(`/gallery/${videoId}/view`), { method: "POST" });
      setVideos((prev) =>
        prev.map((v) => (v._id === videoId ? { ...v, views: (v.views || 0) + 1 } : v))
      );
    } catch {
      // Silent error for analytics view
    }
  };

  // Filtered Videos
  const filteredVideos = videos.filter((video) => {
    return (
      video.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      (video.description && video.description.toLowerCase().includes(searchQuery.toLowerCase()))
    );
  });

  // Copy Video Link
  const handleCopyLink = (video: GalleryVideo) => {
    const fullUrl = `${window.location.origin}${window.location.pathname}?video=${video._id}`;
    navigator.clipboard.writeText(fullUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  // Next / Prev Video in Theater Modal
  const handleNavigateTheater = (direction: "prev" | "next") => {
    if (!theaterVideo || filteredVideos.length === 0) return;
    const currentIndex = filteredVideos.findIndex((v) => v._id === theaterVideo._id);
    if (currentIndex === -1) return;

    let targetIndex = direction === "next" ? currentIndex + 1 : currentIndex - 1;
    if (targetIndex < 0) targetIndex = filteredVideos.length - 1;
    if (targetIndex >= filteredVideos.length) targetIndex = 0;

    const nextV = filteredVideos[targetIndex];
    setTheaterVideo(nextV);
    handleRecordView(nextV._id);
  };

  return (
    <div className="py-12 max-w-7xl mx-auto px-4 sm:px-6 lg:px-12 space-y-12 min-h-screen">
      {/* ─── Hero Header & Merchant Quick Link ─── */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 pb-6 border-b border-black/10">
        <div className="space-y-3">
          <div className="flex items-center gap-2">
            <span
              style={{
                backgroundColor: `${selectedTheme.accent}20`,
                color: selectedTheme.accent,
              }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider"
            >
              <Film className="w-3.5 h-3.5" />
              Storefront Gallery
            </span>

            {isMerchant && (
              <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-800 border border-emerald-300">
                <CheckCircle2 className="w-3.5 h-3.5" />
                Store Owner
              </span>
            )}
          </div>

          <h1
            style={{ color: selectedTheme.textForest }}
            className="font-serif text-3xl sm:text-5xl font-bold tracking-tight"
          >
            {storeName} Video Showcase
          </h1>

          <p style={{ color: selectedTheme.textMuted }} className="text-sm sm:text-base max-w-2xl leading-relaxed">
            Watch curated videos, product demos, recipes, and stories directly from {storeName}.
          </p>
        </div>

        {/* Merchant Quick Access to Gallery Manager */}
        {isMerchant && (
          <div className="shrink-0">
            <Link
              href="/dashboard/gallery"
              style={{
                backgroundColor: selectedTheme.buttonBg,
                color: selectedTheme.buttonText,
              }}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full font-semibold text-xs shadow-md hover:opacity-90 active:scale-95 transition-all cursor-pointer"
            >
              <Settings className="w-3.5 h-3.5" />
              Manage Videos in Dashboard
            </Link>
          </div>
        )}
      </div>

      {/* ─── Search Bar ─── */}
      <div className="flex flex-col sm:flex-row gap-4 items-stretch sm:items-center justify-between">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
          <input
            type="text"
            placeholder="Search videos by title..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            style={{ borderColor: selectedTheme.border }}
            className="w-full pl-10 pr-4 py-2.5 rounded-full border bg-white/80 focus:bg-white text-sm outline-none transition-all shadow-xs"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600 cursor-pointer"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* ─── Video Gallery Listing ─── */}
      {loading ? (
        <div className="py-24 flex flex-col items-center justify-center space-y-4">
          <Loader2 style={{ color: selectedTheme.accent }} className="w-8 h-8 animate-spin" />
          <p style={{ color: selectedTheme.textMuted }} className="text-sm font-medium">
            Loading video gallery...
          </p>
        </div>
      ) : filteredVideos.length === 0 ? (
        <div
          style={{
            borderColor: selectedTheme.border,
            backgroundColor: `${selectedTheme.cardBg}80`,
          }}
          className="border border-dashed rounded-3xl p-12 text-center max-w-xl mx-auto space-y-4 my-12"
        >
          <div className="w-16 h-16 rounded-2xl bg-red-100 text-red-600 flex items-center justify-center mx-auto text-3xl">
            <YouTubeIcon className="w-8 h-8" />
          </div>
          <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
            No Videos in Gallery Yet
          </h3>
          <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
            {searchQuery
              ? "No videos found matching your search. Try another keyword."
              : isMerchant
              ? "You haven't added any videos yet. Go to your Dashboard Video Gallery to add YouTube videos and Shorts!"
              : "The merchant hasn't published any videos yet. Check back soon for exclusive updates and demos."}
          </p>

          {isMerchant && (
            <Link
              href="/dashboard/gallery"
              style={{
                backgroundColor: selectedTheme.buttonBg,
                color: selectedTheme.buttonText,
              }}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-full font-semibold text-xs shadow-md hover:opacity-90 transition-all cursor-pointer mt-2"
            >
              <Settings className="w-3.5 h-3.5" />
              Add Videos in Dashboard
            </Link>
          )}
        </div>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {filteredVideos.map((video) => {
            const ytId = getYouTubeId(video.videoUrl);
            const isShort =
              video.aspectRatio === "portrait" || video.videoUrl.toLowerCase().includes("/shorts/");
            const thumb =
              video.thumbnailUrl ||
              (ytId
                ? `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`
                : "/my247shop-logo.png");

            const aspectClass = isShort ? "aspect-[9/16]" : "aspect-video";

            return (
              <div
                key={video._id}
                style={{
                  backgroundColor: selectedTheme.cardBg,
                  borderColor: selectedTheme.border,
                }}
                className="border rounded-2xl overflow-hidden shadow-xs hover:shadow-xl transition-all duration-300 group flex flex-col justify-between"
              >
                {/* Thumbnail & Play Overlay */}
                <div
                  onClick={() => {
                    setTheaterVideo(video);
                    handleRecordView(video._id);
                  }}
                  className={`relative w-full ${aspectClass} bg-black cursor-pointer overflow-hidden group/thumb`}
                >
                  <img
                    src={thumb}
                    alt={video.title}
                    className="w-full h-full object-cover group-hover/thumb:scale-105 transition-transform duration-500"
                  />

                  {/* Play Overlay */}
                  <div className="absolute inset-0 bg-black/30 group-hover/thumb:bg-black/15 flex items-center justify-center transition-all">
                    <div className="w-14 h-14 rounded-full bg-red-600 text-white flex items-center justify-center shadow-xl transform group-hover/thumb:scale-110 active:scale-95 transition-all">
                      <Play className="w-6 h-6 ml-0.5 fill-white" />
                    </div>
                  </div>

                  {/* Top Badges */}
                  <div className="absolute top-3 left-3 right-3 flex items-center justify-between pointer-events-none">
                    <span className="bg-black/75 text-white backdrop-blur-md px-2.5 py-1 rounded-md text-[11px] font-semibold flex items-center gap-1.5 shadow-xs">
                      <YouTubeIcon className="w-3.5 h-3.5 text-red-500" />
                      {isShort ? "YouTube Short" : "YouTube"}
                    </span>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setTheaterVideo(video);
                        handleRecordView(video._id);
                      }}
                      className="w-7 h-7 rounded-full bg-black/60 hover:bg-black/85 text-white flex items-center justify-center backdrop-blur-md transition-all cursor-pointer pointer-events-auto"
                      title="Open Cinema Player"
                    >
                      <Maximize2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Card Title & Meta */}
                <div className="p-4 space-y-3 flex-1 flex flex-col justify-between">
                  <div className="space-y-1">
                    <h3
                      style={{ color: selectedTheme.textForest }}
                      onClick={() => {
                        setTheaterVideo(video);
                        handleRecordView(video._id);
                      }}
                      className="font-bold text-sm sm:text-base line-clamp-2 hover:underline cursor-pointer leading-snug"
                    >
                      {video.title}
                    </h3>

                    {video.description && (
                      <p
                        style={{ color: selectedTheme.textMuted }}
                        className="text-xs line-clamp-2 leading-relaxed"
                      >
                        {video.description}
                      </p>
                    )}
                  </div>

                  <div className="pt-2 border-t border-black/5 flex items-center justify-between text-[11px] text-gray-500">
                    <span className="flex items-center gap-1" title="Views">
                      <Eye className="w-3 h-3 text-gray-400" />
                      {video.views || 0} views
                    </span>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => handleCopyLink(video)}
                        className="hover:text-black flex items-center gap-1 cursor-pointer transition-colors"
                        title="Share Video"
                      >
                        <Share2 className="w-3 h-3" />
                        Share
                      </button>

                      <a
                        href={video.videoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="hover:text-red-600 flex items-center gap-1 cursor-pointer transition-colors text-[10px]"
                        title="Open on YouTube"
                      >
                        <ExternalLink className="w-3 h-3" />
                        YouTube
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* ─── Cinema Theater Modal Player (YouTube Embed) ─── */}
      {theaterVideo && (() => {
        const ytId = getYouTubeId(theaterVideo.videoUrl);
        const embedUrl = getYouTubeEmbedUrl(theaterVideo.videoUrl);
        const isShort =
          theaterVideo.aspectRatio === "portrait" ||
          theaterVideo.videoUrl.toLowerCase().includes("/shorts/");

        return (
          <div className="fixed inset-0 z-50 bg-black/90 backdrop-blur-md flex items-center justify-center p-3 sm:p-6 animate-fade-in">
            {/* Close Button */}
            <button
              onClick={() => setTheaterVideo(null)}
              className="absolute top-4 right-4 z-50 w-10 h-10 rounded-full bg-white/10 hover:bg-white/20 text-white flex items-center justify-center transition-all cursor-pointer"
            >
              <X className="w-6 h-6" />
            </button>

            {/* Previous Video Nav */}
            <button
              onClick={() => handleNavigateTheater("prev")}
              className="hidden md:flex absolute left-4 top-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-all cursor-pointer"
              title="Previous Video"
            >
              <ChevronLeft className="w-7 h-7" />
            </button>

            {/* Next Video Nav */}
            <button
              onClick={() => handleNavigateTheater("next")}
              className="hidden md:flex absolute right-4 top-1/2 -translate-y-1/2 z-40 w-12 h-12 rounded-full bg-white/10 hover:bg-white/20 text-white items-center justify-center transition-all cursor-pointer"
              title="Next Video"
            >
              <ChevronRight className="w-7 h-7" />
            </button>

            {/* Theater Content Card */}
            <div className={`w-full ${isShort ? "max-w-xl" : "max-w-4xl"} max-h-[92vh] bg-stone-900 rounded-3xl overflow-hidden flex flex-col shadow-2xl border border-white/10`}>
              {/* Main Video Embed Container */}
              <div className={`w-full bg-black flex items-center justify-center relative ${isShort ? "aspect-[9/16] max-h-[72vh] mx-auto" : "aspect-video"}`}>
                {embedUrl ? (
                  <iframe
                    key={theaterVideo._id}
                    src={embedUrl}
                    title={theaterVideo.title}
                    className="w-full h-full border-0"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                ) : (
                  <video
                    key={theaterVideo._id}
                    src={theaterVideo.videoUrl}
                    controls
                    autoPlay
                    playsInline
                    className="w-full h-full object-contain"
                  />
                )}
              </div>

              {/* Video Title & Actions Bar */}
              <div className="p-4 sm:p-5 flex items-center justify-between bg-stone-900 text-white gap-4 border-t border-white/10">
                <div className="space-y-1 min-w-0">
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] uppercase tracking-wider text-red-500 font-bold flex items-center gap-1">
                      <YouTubeIcon className="w-3.5 h-3.5" />
                      {isShort ? "YouTube Short" : "YouTube Video"}
                    </span>
                    <span className="text-xs text-stone-400 flex items-center gap-1">
                      <Eye className="w-3 h-3" />
                      {theaterVideo.views || 0} views
                    </span>
                  </div>
                  <h2 className="font-serif text-base sm:text-lg font-bold truncate leading-snug">
                    {theaterVideo.title}
                  </h2>
                </div>

                <div className="flex items-center gap-2 shrink-0">
                  <button
                    onClick={() => handleCopyLink(theaterVideo)}
                    className="px-3.5 py-2 rounded-full bg-white/10 hover:bg-white/20 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    {copiedLink ? <Check className="w-3.5 h-3.5 text-emerald-400" /> : <Share2 className="w-3.5 h-3.5" />}
                    {copiedLink ? "Copied!" : "Share"}
                  </button>

                  <a
                    href={theaterVideo.videoUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="px-3.5 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white text-xs font-semibold flex items-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ExternalLink className="w-3.5 h-3.5" />
                    Open YouTube
                  </a>
                </div>
              </div>
            </div>
          </div>
        );
      })()}
    </div>
  );
}
