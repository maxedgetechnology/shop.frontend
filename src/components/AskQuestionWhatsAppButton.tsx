"use client";

import React from "react";
import { MessageCircle } from "lucide-react";

interface AskQuestionWhatsAppButtonProps {
  storeName: string;
  phone?: string;
}

export default function AskQuestionWhatsAppButton({
  storeName,
  phone,
}: AskQuestionWhatsAppButtonProps) {
  const cleanPhone = (phone || "").replace(/\D/g, "");
  if (!cleanPhone) return null;

  const whatsappUrl = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(
    `Hi ${storeName}, I have a question about your products.`
  )}`;

  return (
    <a
      href={whatsappUrl}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Ask ${storeName} a question on WhatsApp`}
      className="fixed bottom-5 right-5 z-45 inline-flex items-center gap-2.5 px-4 sm:px-5 py-3 rounded-full bg-[#25D366] hover:bg-[#1ebe5d] text-white text-xs sm:text-sm font-extrabold shadow-xl shadow-black/20 hover:scale-105 active:scale-95 transition-all"
    >
      <MessageCircle className="w-4 h-4 sm:w-5 sm:h-5 shrink-0" />
      <span>Ask a Question</span>
    </a>
  );
}
