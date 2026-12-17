"use client";

import React from "react";
import {
  Apple,
  Croissant,
  Egg,
  Fish,
  Soup,
  CupSoda,
  Wheat,
  Flame,
  Snowflake,
  Candy,
  Package,
  Droplets,
  Store,
  Sparkles,
} from "lucide-react";

export interface AisleVisual {
  Icon: React.ComponentType<{ className?: string }>;
  iconBg: string;
  iconColor: string;
  hoverBg: string;
  hoverBorder: string;
  hoverIconBg: string;
  subColor: string;
}

const STYLES: AisleVisual[] = [
  {
    Icon: Apple,
    iconBg: "bg-emerald-100",
    iconColor: "text-emerald-700",
    hoverBg: "hover:bg-emerald-50/70",
    hoverBorder: "hover:border-emerald-300",
    hoverIconBg: "group-hover:bg-emerald-600",
    subColor: "text-emerald-700",
  },
  {
    Icon: Croissant,
    iconBg: "bg-amber-100",
    iconColor: "text-amber-700",
    hoverBg: "hover:bg-amber-50/70",
    hoverBorder: "hover:border-amber-300",
    hoverIconBg: "group-hover:bg-amber-500",
    subColor: "text-amber-700",
  },
  {
    Icon: Wheat,
    iconBg: "bg-yellow-100",
    iconColor: "text-yellow-700",
    hoverBg: "hover:bg-yellow-50/70",
    hoverBorder: "hover:border-yellow-300",
    hoverIconBg: "group-hover:bg-yellow-600",
    subColor: "text-yellow-700",
  },
  {
    Icon: CupSoda,
    iconBg: "bg-orange-100",
    iconColor: "text-orange-600",
    hoverBg: "hover:bg-orange-50/70",
    hoverBorder: "hover:border-orange-300",
    hoverIconBg: "group-hover:bg-orange-500",
    subColor: "text-orange-600",
  },
  {
    Icon: Fish,
    iconBg: "bg-rose-100",
    iconColor: "text-rose-600",
    hoverBg: "hover:bg-rose-50/70",
    hoverBorder: "hover:border-rose-300",
    hoverIconBg: "group-hover:bg-rose-500",
    subColor: "text-rose-600",
  },
  {
    Icon: Flame,
    iconBg: "bg-red-100",
    iconColor: "text-red-600",
    hoverBg: "hover:bg-red-50/70",
    hoverBorder: "hover:border-red-300",
    hoverIconBg: "group-hover:bg-red-500",
    subColor: "text-red-600",
  },
  {
    Icon: Droplets,
    iconBg: "bg-lime-100",
    iconColor: "text-lime-700",
    hoverBg: "hover:bg-lime-50/70",
    hoverBorder: "hover:border-lime-300",
    hoverIconBg: "group-hover:bg-lime-600",
    subColor: "text-lime-700",
  },
  {
    Icon: Snowflake,
    iconBg: "bg-sky-100",
    iconColor: "text-sky-700",
    hoverBg: "hover:bg-sky-50/70",
    hoverBorder: "hover:border-sky-300",
    hoverIconBg: "group-hover:bg-sky-600",
    subColor: "text-sky-700",
  },
  {
    Icon: Candy,
    iconBg: "bg-pink-100",
    iconColor: "text-pink-600",
    hoverBg: "hover:bg-pink-50/70",
    hoverBorder: "hover:border-pink-300",
    hoverIconBg: "group-hover:bg-pink-500",
    subColor: "text-pink-600",
  },
  {
    Icon: Package,
    iconBg: "bg-teal-100",
    iconColor: "text-teal-700",
    hoverBg: "hover:bg-teal-50/70",
    hoverBorder: "hover:border-teal-300",
    hoverIconBg: "group-hover:bg-teal-600",
    subColor: "text-teal-700",
  },
];

export function getAisleVisual(name: string, index = 0): AisleVisual {
  const n = (name || "").toLowerCase();
  if (n.includes("fruit") || n.includes("veg") || n.includes("produce") || n.includes("fresh")) {
    return STYLES[0];
  }
  if (n.includes("baker") || n.includes("bread") || n.includes("pastry") || n.includes("cake")) {
    return STYLES[1];
  }
  if (n.includes("rice") || n.includes("grain") || n.includes("flour") || n.includes("staple") || n.includes("pasta")) {
    return STYLES[2];
  }
  if (n.includes("drink") || n.includes("beverag") || n.includes("juice") || n.includes("tea") || n.includes("coffee")) {
    return STYLES[3];
  }
  if (n.includes("meat") || n.includes("fish") || n.includes("seafood") || n.includes("poultry")) {
    return STYLES[4];
  }
  if (n.includes("spice") || n.includes("herb") || n.includes("season") || n.includes("pepper")) {
    return STYLES[5];
  }
  if (n.includes("oil") || n.includes("sauce") || n.includes("condiment") || n.includes("pantry")) {
    return STYLES[6];
  }
  if (n.includes("frozen") || n.includes("chill") || n.includes("cold") || n.includes("dairy") || n.includes("egg")) {
    return {
      ...STYLES[7],
      Icon: n.includes("dairy") || n.includes("egg") ? Egg : Snowflake,
    };
  }
  if (n.includes("snack") || n.includes("sweet") || n.includes("confection") || n.includes("biscuit")) {
    return STYLES[8];
  }
  if (n.includes("can") || n.includes("tin") || n.includes("preserv") || n.includes("jar")) {
    return { ...STYLES[9], Icon: Soup };
  }
  if (n.includes("all")) {
    return { ...STYLES[0], Icon: Store };
  }
  return { ...STYLES[index % STYLES.length], Icon: Sparkles };
}

export const freshImgUrl = (img?: string) => {
  if (!img) {
    return "https://images.unsplash.com/photo-1542838132-92c53300491e?auto=format&fit=crop&w=800&q=80";
  }
  if (img.startsWith("http") || img.startsWith("data:") || img.startsWith("/")) {
    return img;
  }
  return `https://images.unsplash.com/${img}?auto=format&fit=crop&w=800&q=80`;
};

export const isValidFreshImageSrc = (src?: string): boolean => {
  if (!src) return false;
  return src.startsWith("http://") || src.startsWith("https://") || src.startsWith("data:image/") || src.startsWith("/");
};

export const buildWhatsAppInquiryUrl = (phone: string, productName: string, storeName?: string) => {
  const cleanPhone = (phone || "").replace(/\D/g, "");
  const msg = storeName
    ? `Hi ${storeName}, I'm interested in "${productName}" and would like to know the price and availability.`
    : `Hi, I am interested in "${productName}" and would like to get the price.`;
  return `https://wa.me/${cleanPhone}?text=${encodeURIComponent(msg)}`;
};
