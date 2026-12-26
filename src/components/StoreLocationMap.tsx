"use client";

import React from "react";
import { MapPin, Navigation, Phone, Mail, ExternalLink } from "lucide-react";
import { getGoogleMapsDirectionsUrl, getGoogleMapsEmbedUrl } from "@/lib/maps";

interface StoreLocationMapProps {
  storeName: string;
  address?: string;
  phone?: string;
  email?: string;
  variant?: "fresh-market" | "default";
  theme?: {
    bg?: string;
    cardBg?: string;
    textForest?: string;
    textMuted?: string;
    buttonBg?: string;
    buttonText?: string;
    border?: string;
    tagBg?: string;
    accent?: string;
  };
}

export default function StoreLocationMap({
  storeName,
  address,
  phone,
  email,
  variant = "default",
  theme,
}: StoreLocationMapProps) {
  const cleanAddress = (address || "").trim();
  if (!cleanAddress) return null;

  const directionsUrl = getGoogleMapsDirectionsUrl(cleanAddress);
  const embedUrl = getGoogleMapsEmbedUrl(cleanAddress);

  if (variant === "fresh-market") {
    return (
      <section id="store-location" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="bg-white rounded-[2rem] border border-slate-200/90 shadow-sm overflow-hidden grid grid-cols-1 lg:grid-cols-12">
          {/* Left Store Address & Directions Card */}
          <div className="lg:col-span-5 p-6 sm:p-8 lg:p-10 flex flex-col justify-between gap-6 bg-gradient-to-br from-emerald-50/70 via-white to-amber-50/40">
            <div className="space-y-4">
              <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-[11px] font-extrabold uppercase tracking-wider">
                <MapPin className="w-3.5 h-3.5" /> Visit Our Store
              </span>
              <h2 className="fm-display text-2xl sm:text-3xl font-bold text-slate-900 leading-tight">
                Find {storeName}
              </h2>
              <p className="text-xs sm:text-sm text-slate-600 leading-relaxed">
                Drop by in person or tap below for turn-by-turn Google Maps directions right from your current location.
              </p>

              <div className="pt-2 space-y-3 text-sm">
                <a
                  href={directionsUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="group flex items-start gap-3 p-3.5 rounded-2xl bg-white border border-slate-200/90 hover:border-emerald-400 hover:shadow-sm transition"
                >
                  <span className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center shrink-0">
                    <MapPin className="w-5 h-5" />
                  </span>
                  <div className="min-w-0 flex-1">
                    <span className="block text-[10px] font-extrabold uppercase tracking-wider text-emerald-700">
                      Shop Address
                    </span>
                    <span className="block text-sm font-bold text-slate-900 group-hover:text-emerald-700 transition mt-0.5">
                      {cleanAddress}
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] font-semibold text-emerald-600 mt-1">
                      Open in Google Maps <ExternalLink className="w-3 h-3" />
                    </span>
                  </div>
                </a>

                {phone && (
                  <a
                    href={`tel:${phone}`}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/80 border border-slate-200/70 hover:border-emerald-300 text-xs font-bold text-slate-700 transition"
                  >
                    <Phone className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span>{phone}</span>
                  </a>
                )}

                {email && (
                  <a
                    href={`mailto:${email}`}
                    className="flex items-center gap-3 px-3.5 py-2.5 rounded-2xl bg-white/80 border border-slate-200/70 hover:border-emerald-300 text-xs font-bold text-slate-700 transition truncate"
                  >
                    <Mail className="w-4 h-4 text-emerald-600 shrink-0" />
                    <span className="truncate">{email}</span>
                  </a>
                )}
              </div>
            </div>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="fm-accent-bg w-full py-3.5 px-6 rounded-2xl bg-emerald-600 hover:bg-emerald-700 text-white text-sm font-extrabold transition shadow-lg shadow-emerald-600/20 inline-flex items-center justify-center gap-2"
            >
              <Navigation className="w-4 h-4" />
              <span>Get Directions on Google Maps</span>
            </a>
          </div>

          {/* Right Interactive Map View */}
          <div className="lg:col-span-7 relative min-h-[300px] sm:min-h-[380px] bg-slate-100">
            <iframe
              title={`${storeName} Location Map`}
              src={embedUrl}
              className="w-full h-full min-h-[300px] sm:min-h-[380px] border-0"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      id="store-location"
      style={{ borderTopColor: theme?.border }}
      className="px-4 sm:px-6 md:px-16 py-12 sm:py-20 border-t max-w-6xl mx-auto"
    >
      <div
        style={{ backgroundColor: theme?.cardBg || "#FFFFFF", borderColor: theme?.border || "#E1DDD0" }}
        className="border rounded-2xl sm:rounded-[2.5rem] overflow-hidden shadow-sm grid grid-cols-1 lg:grid-cols-12"
      >
        <div className="lg:col-span-5 p-6 sm:p-8 flex flex-col justify-between gap-6">
          <div className="space-y-3">
            <span
              style={{ backgroundColor: theme?.tagBg, color: theme?.textForest }}
              className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-[10px] font-bold uppercase tracking-wider"
            >
              <MapPin className="w-3.5 h-3.5" /> Store Location
            </span>
            <h2
              style={{ color: theme?.textForest }}
              className="font-serif text-2xl sm:text-3xl font-bold leading-tight"
            >
              Visit {storeName}
            </h2>
            <p style={{ color: theme?.textMuted }} className="text-xs sm:text-sm leading-relaxed">
              Find us on the map or launch Google Maps for turn-by-turn directions from your current location.
            </p>

            <a
              href={directionsUrl}
              target="_blank"
              rel="noopener noreferrer"
              style={{ borderColor: theme?.border, backgroundColor: theme?.tagBg }}
              className="mt-2 flex items-start gap-3 p-3.5 rounded-2xl border hover:opacity-90 transition"
            >
              <MapPin className="w-4 h-4 mt-0.5 shrink-0" style={{ color: theme?.accent || theme?.textForest }} />
              <div className="min-w-0">
                <span style={{ color: theme?.textForest }} className="block text-xs sm:text-sm font-bold">
                  {cleanAddress}
                </span>
                <span style={{ color: theme?.accent || theme?.textMuted }} className="inline-flex items-center gap-1 text-[11px] font-semibold mt-1">
                  Open in Google Maps <ExternalLink className="w-3 h-3" />
                </span>
              </div>
            </a>
          </div>

          <a
            href={directionsUrl}
            target="_blank"
            rel="noopener noreferrer"
            style={{ backgroundColor: theme?.buttonBg, color: theme?.buttonText }}
            className="w-full py-3 px-5 rounded-full text-xs font-bold hover:opacity-90 transition-all shadow-md inline-flex items-center justify-center gap-2"
          >
            <Navigation className="w-4 h-4" />
            <span>Get Directions</span>
          </a>
        </div>

        <div className="lg:col-span-7 min-h-[280px] sm:min-h-[340px] bg-slate-100">
          <iframe
            title={`${storeName} Location Map`}
            src={embedUrl}
            className="w-full h-full min-h-[280px] sm:min-h-[340px] border-0"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        </div>
      </div>
    </section>
  );
}
