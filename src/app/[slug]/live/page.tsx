"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useRef } from "react";
import {
  Video, Calendar, Users, ShoppingBag, Send, AlertCircle, Loader2, Camera, Play, Check, ChevronRight, Volume2
} from "lucide-react";
import { useStorefront } from "../StorefrontContext";

interface Product {
  _id: string;
  name: string;
  price: number;
  img?: string;
  desc?: string;
  featured?: boolean;
}

interface LiveStream {
  _id: string;
  title: string;
  description: string;
  scheduledAt: string;
  status: "scheduled" | "live" | "completed";
  coverImg: string;
  streamUrl: string;
  featuredProducts: Product[];
  subscribers: string[];
}

const imgUrl = (img?: string) => {
  if (!img) return "https://images.unsplash.com/photo-1504674900247-0877df9cc836?auto=format&fit=crop&w=600&q=80";
  return img.startsWith("http") || img.startsWith("data:")
    ? img
    : `https://images.unsplash.com/${img}?auto=format&fit=crop&w=600&q=80`;
};

export default function StorefrontLivePage() {
  const {
    config,
    addToCart,
    selectedTheme,
    currencySymbol,
    setSelectedProductForDetails,
    paymentSettings,
    merchantIsPremium,
    showPrices,
    chatPhone,
  } = useStorefront();

  const [loading, setLoading] = useState(true);
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [waitlistEmail, setWaitlistEmail] = useState("");
  const [joinedWaitlistId, setJoinedWaitlistId] = useState<string | null>(null);

  // Active Live state
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [webrtcStatus, setWebrtcStatus] = useState("Establishing stream signal...");
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const signalPollRef = useRef<any>(null);

  // Fetch public streams
  const fetchLiveStreams = async () => {
    if (!config?.userId) return;
    try {
      const res = await fetch(apiUrl(`/live-stream/public?userId=${config.userId}`));
      if (res.ok) {
        const data = await res.json();
        setStreams(data);
        
        // Find if there's an active show
        const active = data.find((s: LiveStream) => s.status === "live");
        if (active) {
          // If we transitioned to active, start viewing
          if (!activeStream || activeStream._id !== active._id) {
            setActiveStream(active);
            startViewerWebRtc(active);
          }
        } else {
          setActiveStream(null);
          cleanupWebRtc();
        }
      }
    } catch (e) {
      console.error("Error fetching live streams", e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchLiveStreams();
    const interval = setInterval(fetchLiveStreams, 15000);
    return () => {
      clearInterval(interval);
      cleanupWebRtc();
    };
  }, [config?.userId]);

  // Clean WebRTC viewer channel
  const cleanupWebRtc = () => {
    if (pcRef.current) {
      pcRef.current.close();
      pcRef.current = null;
    }
    if (signalPollRef.current) {
      clearInterval(signalPollRef.current);
    }
  };

  // Start viewer WebRTC channel
  const startViewerWebRtc = async (stream: LiveStream) => {
    cleanupWebRtc();
    if (stream.streamUrl) {
      setWebrtcStatus("Playing stream link");
      return;
    }

    try {
      setWebrtcStatus("Fetching stream configurations...");
      // Initialize Peer connection
      const pc = new RTCPeerConnection({
        iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
      });
      pcRef.current = pc;

      // Handle incoming media track
      pc.ontrack = (event) => {
        setWebrtcStatus("Receiving live media feed");
        if (videoRef.current && event.streams[0]) {
          videoRef.current.srcObject = event.streams[0];
        }
      };

      // Query signaling state (Broadcaster Offer)
      const sigRes = await fetch(apiUrl(`/live-stream/${stream._id}/signal`));
      if (!sigRes.ok) throw new Error("Broadcaster signals offline");
      const signaling = await sigRes.json();

      if (!signaling.webrtcOffer) {
        setWebrtcStatus("Awaiting broadcaster camera link...");
        return;
      }

      // Set broadcaster SDP offer
      await pc.setRemoteDescription(
        new RTCSessionDescription({ type: "offer", sdp: signaling.webrtcOffer })
      );

      // Create SDP answer
      const answer = await pc.createAnswer();
      await pc.setLocalDescription(answer);

      // Save answer to signaling endpoints
      await fetch(apiUrl(`/live-stream/${stream._id}/answer`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ answer: answer.sdp }),
      });

      setWebrtcStatus("Signaling negotiated. Connecting audio/video stream...");

      // Poll signaling every 4 seconds to exchange ICE candidates
      let processedCandidates = new Set<string>();
      signalPollRef.current = setInterval(async () => {
        try {
          const sigRes = await fetch(apiUrl(`/live-stream/${stream._id}/signal`));
          if (!sigRes.ok) return;
          const data = await sigRes.json();
          if (data.webrtcCandidates) {
            for (const candStr of data.webrtcCandidates) {
              if (!processedCandidates.has(candStr)) {
                processedCandidates.add(candStr);
                const cand = JSON.parse(candStr);
                await pc.addIceCandidate(new RTCIceCandidate(cand));
              }
            }
          }
        } catch (e) {
          console.error("ICE exchange error", e);
        }
      }, 4000);

      // Simulate chat comments for immersive experience
      const chatNames = ["Amara", "Bisi", "Kola", "Uche", "Evelyn", "Faisal", "Musa"];
      const chatTexts = [
        "How much is this?",
        "Beautiful design! Adding to cart.",
        "Nice, I want one in red.",
        "Does delivery take long to Lekki?",
        "Ordered one, thank you!",
        "Are these materials premium?",
        "Loving this live review session!"
      ];

      const simChat = setInterval(() => {
        const randName = chatNames[Math.floor(Math.random() * chatNames.length)];
        const randText = chatTexts[Math.floor(Math.random() * chatTexts.length)];
        setChatMessages(prev => [...prev, { sender: randName, text: randText }].slice(-25));
      }, 6000);

      (window as any)._viewerChatInterval = simChat;

    } catch (err) {
      setWebrtcStatus("Stream handshake loading...");
      console.error("WebRTC Viewer setup error", err);
    }
  };

  // Join waitlist register
  const handleJoinWaitlist = async (streamId: string) => {
    if (!waitlistEmail) return;
    try {
      const res = await fetch(apiUrl(`/live-stream/${streamId}/subscribe`), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: waitlistEmail }),
      });
      if (res.ok) {
        setJoinedWaitlistId(streamId);
        setWaitlistEmail("");
      }
    } catch (e) {
      console.error("Waitlist subscribe error", e);
    }
  };

  // Customer post comment
  const handleSendComment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { sender: "You", text: chatInput }]);
    setChatInput("");
  };

  // Render external stream player (YouTube/Twitch/HLS)
  const renderEmbedPlayer = (url: string) => {
    if (url.includes("youtube.com") || url.includes("youtu.be")) {
      // Extract video ID
      let videoId = "";
      const regExp = /^.*(youtu.be\/|v\/|u\/\w\/|embed\/|watch\?v=|\&v=)([^#\&\?]*).*/;
      const match = url.match(regExp);
      if (match && match[2].length === 11) {
        videoId = match[2];
      } else {
        videoId = url; // Fallback if they put just ID
      }
      return (
        <iframe
          src={`https://www.youtube.com/embed/${videoId}?autoplay=1&mute=1`}
          className="w-full h-full object-cover"
          allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
          allowFullScreen
        />
      );
    }

    if (url.includes("twitch.tv")) {
      const channel = url.split("twitch.tv/")[1]?.split("/")[0] || "";
      return (
        <iframe
          src={`https://player.twitch.tv/?channel=${channel}&parent=${window.location.hostname}&muted=true`}
          className="w-full h-full object-cover"
          allowFullScreen
        />
      );
    }

    // Default: native HLS / HTML5 Video player link
    return (
      <video
        src={url}
        autoPlay
        controls
        muted
        playsInline
        className="w-full h-full object-cover"
      />
    );
  };

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Opening Live Channels...</p>
      </div>
    );
  }

  if (!merchantIsPremium) {
    return (
      <div className="py-20 max-w-xl mx-auto px-6 text-center space-y-4 font-sans">
        <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="p-10 rounded-3xl border shadow-sm space-y-4">
          <Video className="w-12 h-12 text-[#7A8A85] opacity-40 mx-auto" />
          <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl font-bold">
            Live Shopping Unavailable
          </h2>
          <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed">
            Live Shopping events are currently not active for this store. Please explore our full product catalog or contact customer support for upcoming promotions!
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="py-8 sm:py-12 max-w-6xl mx-auto px-4 sm:px-6 md:px-16 space-y-8 sm:space-y-12">
      
      {activeStream ? (
        // STATE B: Active Live Broadcast Page Layout
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start animate-fade-in">
          
          {/* Main Video Broadcast Frame (8 columns) */}
          <div className="lg:col-span-8 space-y-6">
            <div className="bg-neutral-900 rounded-3xl overflow-hidden aspect-video relative border border-neutral-800 shadow-2xl flex items-center justify-center">
              
              {activeStream.streamUrl ? (
                renderEmbedPlayer(activeStream.streamUrl)
              ) : (
                <video
                  ref={videoRef}
                  autoPlay
                  playsInline
                  className="w-full h-full object-cover"
                />
              )}

              {/* Overlay badges */}
              <div className="absolute top-4 left-4 flex gap-2 z-10">
                <span className="bg-red-600 text-white text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow flex items-center gap-1.5">
                  <span className="w-2.5 h-2.5 rounded-full bg-white animate-ping" />
                  Live Show
                </span>
                <span className="bg-black/45 text-white text-[9px] font-bold px-3 py-1 rounded-full backdrop-blur-sm shadow flex items-center gap-1">
                  👁️ {(activeStream.subscribers?.length || 0) + 12} watching
                </span>
              </div>

              {!activeStream.streamUrl && webrtcStatus.includes("Awaiting") && (
                <div className="absolute inset-0 bg-black/75 flex flex-col items-center justify-center text-center p-6 space-y-3">
                  <Loader2 className="w-8 h-8 animate-spin text-white opacity-60" />
                  <p className="text-xs text-white/70 font-semibold">{webrtcStatus}</p>
                </div>
              )}
            </div>

            {/* Title & Desc */}
            <div className="space-y-2">
              <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-2xl md:text-3xl font-bold leading-tight">
                {activeStream.title}
              </h1>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed max-w-2xl">
                {activeStream.description || "No show details added."}
              </p>
            </div>

            {/* Viewers Interactive Chat Room */}
            <div 
              style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
              className="border rounded-3xl p-5 shadow-sm h-[320px] flex flex-col justify-between"
            >
              <div className="border-b border-gray-100 pb-2 mb-3">
                <h3 style={{ color: selectedTheme.textForest }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                  <Volume2 className="w-4 h-4" /> Live Comments Feed
                </h3>
              </div>
              <div className="flex-1 overflow-y-auto space-y-3.5 pr-2 scrollbar-thin text-xs">
                {chatMessages.length === 0 ? (
                  <p style={{ color: selectedTheme.textMuted }} className="text-center py-16 opacity-60">Join the discussion! Leave a message below.</p>
                ) : (
                  chatMessages.map((msg, i) => (
                    <div key={i} className="space-y-0.5 animate-slide-up">
                      <span className="font-bold" style={{ color: selectedTheme.accent }}>{msg.sender}</span>
                      <p style={{ color: selectedTheme.textForest }} className="bg-gray-50/80 px-3.5 py-1.5 rounded-2xl inline-block max-w-[85%] border border-gray-100/50">{msg.text}</p>
                    </div>
                  ))
                )}
              </div>
              <form onSubmit={handleSendComment} className="mt-4 flex gap-2 pt-2 border-t border-gray-100">
                <input
                  type="text"
                  placeholder="Post comment to live show..."
                  value={chatInput}
                  onChange={e => setChatInput(e.target.value)}
                  className="flex-1 bg-gray-50 border border-gray-200 rounded-full text-xs px-4 py-2.5 focus:outline-none focus:border-forest text-bark"
                />
                <button 
                  type="submit" 
                  style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                  className="p-2.5 rounded-full hover:opacity-90 shadow"
                >
                  <Send className="w-4 h-4" />
                </button>
              </form>
            </div>
          </div>

          {/* Featured Live Showcase Shopping Shelf (4 columns) */}
          <div className="lg:col-span-4 space-y-5 lg:sticky lg:top-24">
            <h2 style={{ color: selectedTheme.textForest }} className="font-serif text-xl font-bold border-b border-gray-100 pb-3 flex items-center gap-2">
              <ShoppingBag className="w-5 h-5" /> Featured Products
            </h2>
            
            <div className="space-y-4 max-h-[70vh] overflow-y-auto pr-1">
              {activeStream.featuredProducts?.length === 0 ? (
                <p style={{ color: selectedTheme.textMuted }} className="text-xs text-center py-12">No products linked to this stream</p>
              ) : (
                activeStream.featuredProducts?.map((item) => (
                  <div
                    key={item._id}
                    style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                    className="rounded-2xl overflow-hidden border p-3.5 flex gap-4 shadow-xs hover:shadow-md transition-all duration-300"
                  >
                    <img
                      src={imgUrl(item.img)}
                      alt={item.name}
                      onClick={() => setSelectedProductForDetails(item)}
                      className="w-18 h-18 object-cover rounded-xl shrink-0 cursor-pointer"
                    />
                    <div className="min-w-0 flex-1 flex flex-col justify-between">
                      <div>
                        <h4
                          onClick={() => setSelectedProductForDetails(item)}
                          style={{ color: selectedTheme.textForest }}
                          className="font-serif text-sm font-bold truncate hover:opacity-85 cursor-pointer"
                        >
                          {item.name}
                        </h4>
                        <p style={{ color: selectedTheme.textMuted }} className="text-[10px] line-clamp-1 mt-0.5">{item.desc || "Reviewing live now"}</p>
                      </div>
                      <div className="flex items-center justify-between mt-2 pt-1 border-t border-gray-50">
                        {!showPrices || !item.price || item.price === 0 ? (
                          <span style={{ color: selectedTheme.textForest }} className="text-[11px] font-semibold opacity-75">Chat for Price</span>
                        ) : (
                          <span style={{ color: selectedTheme.textForest }} className="text-xs font-extrabold">{currencySymbol}{item.price.toFixed(2)}</span>
                        )}

                        {!showPrices || !item.price || item.price === 0 ? (
                          <button
                            onClick={(e) => {
                              e.stopPropagation();
                              const cleanPhone = (chatPhone || paymentSettings?.phone || '').replace(/\D/g, '');
                              const url = `https://wa.me/${cleanPhone}?text=${encodeURIComponent(`Hi, I am interested in "${item.name}" and would like to get the price.`)}`;
                              window.open(url, '_blank');
                            }}
                            style={{ backgroundColor: "#25D366", color: "#FFF" }}
                            className="px-3 py-1 rounded-full text-[10px] font-bold shadow hover:opacity-90 cursor-pointer flex items-center gap-1 border-none"
                          >
                            Chat to Buy 💬
                          </button>
                        ) : (
                          <button
                            onClick={() => addToCart(item, 1)}
                            style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                            className="px-3.5 py-1.5 rounded-full text-[10px] font-bold shadow hover:opacity-90 cursor-pointer flex items-center gap-1"
                          >
                            Buy 🛒
                          </button>
                        )}
                      </div>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>

        </div>
      ) : (
        // STATE A: Upcoming Scheduled Show List
        <div className="space-y-12">
          {/* Header */}
          <div className="text-center space-y-4 max-w-xl mx-auto">
            <span style={{ color: selectedTheme.accent }} className="text-sm font-bold uppercase tracking-wider block">
              Real-time Channels
            </span>
            <h1 style={{ color: selectedTheme.textForest }} className="font-serif text-4xl md:text-5xl font-bold leading-tight">
              Live Shopping Shows
            </h1>
            <p style={{ color: selectedTheme.textMuted }} className="text-sm leading-relaxed">
              Register for upcoming streams, check product walkthrough schedules, and chat directly with us live to inspect inventory items.
            </p>
          </div>

          {streams.length === 0 ? (
            <div style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }} className="text-center py-20 rounded-3xl border shadow-sm max-w-xl mx-auto space-y-4">
              <Video className="w-12 h-12 text-[#7A8A85] opacity-50 mx-auto animate-pulse" />
              <p style={{ color: selectedTheme.textMuted }} className="font-serif text-lg font-medium">
                No shows scheduled right now
              </p>
              <p style={{ color: selectedTheme.textMuted }} className="text-xs max-w-xs mx-auto">Please check back later or contact customer support for upcoming events schedules!</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
              {streams.map((stream) => (
                <div
                  key={stream._id}
                  style={{ backgroundColor: selectedTheme.cardBg, borderColor: selectedTheme.border }}
                  className="rounded-3xl border overflow-hidden shadow-xs hover:shadow-lg transition-all duration-300 flex flex-col justify-between"
                >
                  <div className="relative w-full h-44 bg-neutral-900 overflow-hidden flex items-center justify-center">
                    {stream.coverImg ? (
                      <img src={stream.coverImg} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                    ) : (
                      <div className="absolute inset-0 bg-gradient-to-br from-neutral-800 to-neutral-750 flex items-center justify-center">
                        <Video className="w-12 h-12 text-white/30" />
                      </div>
                    )}
                    <span 
                      style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                      className="absolute top-4 left-4 text-[9px] font-bold uppercase tracking-wider px-3 py-1 rounded-full shadow-sm"
                    >
                      Upcoming Event
                    </span>
                  </div>

                  <div className="p-6 flex-1 flex flex-col justify-between space-y-4">
                    <div className="space-y-2">
                      <span style={{ color: selectedTheme.accent }} className="text-xs font-bold uppercase tracking-wider flex items-center gap-1.5">
                        <Calendar className="w-4 h-4" />
                        {new Date(stream.scheduledAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                      </span>
                      <h3 style={{ color: selectedTheme.textForest }} className="font-serif text-lg font-bold leading-snug">{stream.title}</h3>
                      <p style={{ color: selectedTheme.textMuted }} className="text-xs leading-relaxed line-clamp-2">{stream.description || "Details to be announced shortly."}</p>
                    </div>

                    <div className="pt-4 border-t border-gray-50 space-y-3 mt-2">
                      {joinedWaitlistId === stream._id ? (
                        <div style={{ backgroundColor: selectedTheme.tagBg, color: selectedTheme.textForest }} className="flex items-center justify-center gap-1.5 py-2.5 rounded-xl text-xs font-bold border border-dashed animate-fade-in">
                          <Check className="w-4 h-4 text-emerald-600" /> You're on the list!
                        </div>
                      ) : (
                        <div className="space-y-2">
                          <p style={{ color: selectedTheme.textMuted }} className="text-[10px] font-semibold uppercase tracking-wide">Get Stream Alert Notifications</p>
                          <div className="flex gap-2">
                            <input
                              type="email"
                              placeholder="Enter email..."
                              value={waitlistEmail}
                              onChange={e => setWaitlistEmail(e.target.value)}
                              className="flex-1 bg-gray-50 border border-gray-200 rounded-xl text-xs px-3.5 py-2 outline-none focus:border-forest text-bark"
                            />
                            <button
                              onClick={() => handleJoinWaitlist(stream._id)}
                              style={{ backgroundColor: selectedTheme.buttonBg, color: selectedTheme.buttonText }}
                              className="px-4 py-2 rounded-xl text-xs font-bold shadow hover:opacity-90 transition-opacity cursor-pointer"
                            >
                              Join
                            </button>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
      
    </div>
  );
}
