"use client";

import React from "react";
import { Clock, MapPin, Phone, Mail, Navigation, MessageCircle, Sparkles } from "lucide-react";
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from "@/lib/maps";

interface ComingSoonScreenProps {
  storeName: string;
  logoImg?: string;
  coverImg?: string;
  message?: string;
  phone?: string;
  email?: string;
  address?: string;
}

const isValidImg = (src?: string): boolean => {
  if (!src) return false;
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:image/") || src.startsWith("/");
};

export default function ComingSoonScreen({
  storeName,
  logoImg,
  coverImg,
  message,
  phone,
  email,
  address,
}: ComingSoonScreenProps) {
  const cleanAddress = (address || "").trim();
  const cleanPhone = (phone || "").replace(/\D/g, "");
  const directionsUrl = cleanAddress ? getGoogleMapsDirectionsUrl(cleanAddress) : "";
  const embedUrl = cleanAddress ? getGoogleMapsEmbedUrl(cleanAddress) : "";

  return (
    <div className="min-h-screen bg-[#071A14] text-white flex flex-col justify-between relative overflow-hidden">
      {/* Background Accent Glow & Optional Cover */}
      {isValidImg(coverImg) && (
        <img
          src={coverImg}
          alt={storeName}
          className="absolute inset-0 w-full h-full object-cover opacity-15 pointer-events-none select-none"
        />
      )}
      <div className="absolute -top-32 -right-32 w-96 h-96 rounded-full bg-emerald-500/20 blur-3xl pointer-events-none" />
      <div className="absolute -bottom-32 -left-32 w-96 h-96 rounded-full bg-amber-400/15 blur-3xl pointer-events-none" />

      {/* Main Centered Content */}
      <main className="relative z-10 flex-1 flex items-center justify-center px-4 sm:px-6 py-12 sm:py-16">
        <div className="max-w-3xl w-full space-y-8 text-center">
          {/* Logo & Brand */}
          <div className="flex flex-col items-center gap-3">
            {isValidImg(logoImg) ? (
              <img
                src={logoImg}
                alt={storeName}
                className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl object-cover border-2 border-emerald-400/40 shadow-xl"
              />
            ) : (
              <div className="w-16 h-16 sm:w-20 sm:h-20 rounded-2xl bg-gradient-to-br from-emerald-500 to-teal-700 border border-emerald-300/30 flex items-center justify-center font-serif text-2xl sm:text-3xl font-bold text-white shadow-xl">
                {storeName.slice(0, 1).toUpperCase()}
              </div>
            )}
            <span className="font-serif text-xl sm:text-2xl font-bold tracking-tight text-white">
              {storeName}
            </span>
          </div>

          {/* Coming Soon Pill */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-amber-400/15 border border-amber-400/40 text-amber-300 text-xs font-extrabold uppercase tracking-widest">
            <Sparkles className="w-3.5 h-3.5 animate-pulse" />
            <span>Coming Soon</span>
          </div>

          {/* Headline & Message */}
          <div className="space-y-4">
            <h1 className="font-serif text-4xl sm:text-5xl md:text-6xl font-bold tracking-tight leading-[1.08] text-white">
              We&apos;re Getting Ready to Launch
            </h1>
            <p className="text-sm sm:text-base text-emerald-100/80 max-w-xl mx-auto leading-relaxed">
              {message?.trim() ||
                `Our online storefront for ${storeName} is currently being prepared. Check back soon to browse and order online — or reach us directly below!`}
            </p>
          </div>

          {/* Contact & Direct Actions */}
          {(phone || email || cleanAddress) && (
            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 text-left">
              {phone && (
                <a
                  href={`https://wa.me/${cleanPhone}?text=${encodeURIComponent(
                    `Hi ${storeName}, I saw your storefront is coming soon and wanted to get in touch!`
                  )}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-start gap-3"
                >
                  <span className="w-9 h-9 rounded-xl bg-[#25D366]/20 text-[#25D366] flex items-center justify-center shrink-0">
                    <MessageCircle className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      WhatsApp / Call
                    </span>
                    <span className="block text-xs font-semibold text-white truncate mt-0.5">
                      {phone}
                    </span>
                  </div>
                </a>
              )}

              {email && (
                <a
                  href={`mailto:${email}`}
                  className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-start gap-3"
                >
                  <span className="w-9 h-9 rounded-xl bg-amber-400/20 text-amber-300 flex items-center justify-center shrink-0">
                    <Mail className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Email Us
                    </span>
                    <span className="block text-xs font-semibold text-white truncate mt-0.5">
                      {email}
                    </span>
                  </div>
                </a>
              )}

              {cleanAddress && (
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="p-4 rounded-2xl bg-white/5 hover:bg-white/10 border border-white/10 transition flex items-start gap-3"
                >
                  <span className="w-9 h-9 rounded-xl bg-emerald-400/20 text-emerald-300 flex items-center justify-center shrink-0">
                    <MapPin className="w-4 h-4" />
                  </span>
                  <div className="min-w-0">
                    <span className="block text-[10px] font-bold uppercase tracking-wider text-emerald-300">
                      Visit Store
                    </span>
                    <span className="block text-xs font-semibold text-white line-clamp-2 mt-0.5">
                      {cleanAddress}
                    </span>
                  </div>
                </a>
              )}
            </div>
          )}

          {/* Embedded Map Card when address is set */}
          {cleanAddress && embedUrl && (
            <div className="rounded-3xl overflow-hidden border border-white/15 bg-white/5 shadow-2xl text-left">
              <div className="px-5 py-3.5 flex flex-wrap items-center justify-between gap-3 border-b border-white/10">
                <div className="flex items-center gap-2 text-xs font-semibold text-emerald-100 min-w-0">
                  <MapPin className="w-4 h-4 text-amber-400 shrink-0" />
                  <span className="truncate">{cleanAddress}</span>
                </div>
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-amber-400 hover:bg-amber-300 text-slate-950 text-xs font-extrabold transition shrink-0"
                >
                  <Navigation className="w-3.5 h-3.5" />
                  <span>Get Directions</span>
                </a>
              </div>
              <iframe
                title={`${storeName} Location Map`}
                src={embedUrl}
                className="w-full h-56 sm:h-64 border-0"
                loading="lazy"
                referrerPolicy="no-referrer-when-downgrade"
                allowFullScreen
              />
            </div>
          )}
        </div>
      </main>

      {/* Footer */}
      <footer className="relative z-10 py-5 px-4 text-center text-xs text-emerald-200/50 border-t border-white/10 flex items-center justify-center gap-2">
        <Clock className="w-3.5 h-3.5" />
        <span>
          &copy; {new Date().getFullYear()} {storeName} · Powered by my247.shop
        </span>
      </footer>
    </div>
  );
}
