"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useRef } from "react";
import {
  Video, Calendar, Play, Check, Trash2, Users, ShoppingBag, Send, AlertCircle, Loader2, Camera, StopCircle, RefreshCw, Plus, Sparkles, Lock
} from "lucide-react";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

interface Product {
  _id: string;
  name: string;
  price: number;
  img?: string;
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

export default function LiveShoppingPage() {
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Plan State
  const [isPremium, setIsPremium] = useState(false);
  const [checkingPlan, setCheckingPlan] = useState(true);

  // Data lists
  const [streams, setStreams] = useState<LiveStream[]>([]);
  const [products, setProducts] = useState<Product[]>([]);

  // Show schedule form toggle
  const [showScheduleForm, setShowScheduleForm] = useState(false);

  // Form inputs
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [scheduledAt, setScheduledAt] = useState("");
  const [coverImg, setCoverImg] = useState("");
  const [streamUrl, setStreamUrl] = useState("");
  const [selectedProducts, setSelectedProducts] = useState<string[]>([]);

  // Active Live Broadcasting States
  const [activeStream, setActiveStream] = useState<LiveStream | null>(null);
  const [cameraStream, setCameraStream] = useState<MediaStream | null>(null);
  const [webrtcStatus, setWebrtcStatus] = useState<string>("Initializing camera...");
  const [chatMessages, setChatMessages] = useState<{ sender: string; text: string }[]>([]);
  const [chatInput, setChatInput] = useState("");

  const videoRef = useRef<HTMLVideoElement>(null);
  const pcRef = useRef<RTCPeerConnection | null>(null);
  const signalIntervalRef = useRef<any>(null);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  // Auth Header helper
  const getHeaders = () => {
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    return {
      "Content-Type": "application/json",
      "Authorization": `Bearer ${token}`,
    };
  };

  const checkMerchantPlan = async () => {
    setCheckingPlan(true);
    const token = typeof window !== "undefined" ? localStorage.getItem("jwt_token") : null;
    if (!token) {
      setCheckingPlan(false);
      return;
    }
    try {
      const res = await fetch(apiUrl("/settings"), {
        headers: {
          Authorization: `Bearer ${token}`,
          "Content-Type": "application/json",
        },
      });
      if (res.ok) {
        const settings = await res.json();
        setIsPremium(settings.plan === "Premium");
      }
    } catch (err) {
      console.error("Error checking merchant plan", err);
    } finally {
      setCheckingPlan(false);
    }
  };

  // Fetch initial data
  const fetchData = async () => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const streamsRes = await fetch(apiUrl("/live-stream"), { headers });
      if (!streamsRes.ok) throw new Error("Failed to load live channels");
      const streamsData = await streamsRes.json();
      setStreams(streamsData);

      const productsRes = await fetch(apiUrl("/products/products"), { headers });
      if (productsRes.ok) {
        const productsData = await productsRes.json();
        setProducts(productsData);
      }
    } catch (err: any) {
      triggerToast(err.message || "Error loading live shopping channels");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    checkMerchantPlan();
    fetchData();
  }, []);

  // Schedule stream submit
  const handleScheduleShow = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title || !scheduledAt) {
      triggerToast("Please input show title and scheduled date");
      return;
    }
    setSaving(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl("/live-stream"), {
        method: "POST",
        headers,
        body: JSON.stringify({
          title,
          description,
          scheduledAt,
          coverImg,
          streamUrl,
          featuredProducts: selectedProducts,
        }),
      });

      if (!res.ok) throw new Error("Failed to create show schedule");
      
      triggerToast("Live Show scheduled successfully!");
      setTitle("");
      setDescription("");
      setScheduledAt("");
      setCoverImg("");
      setStreamUrl("");
      setSelectedProducts([]);
      setShowScheduleForm(false);
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Error scheduling live show");
    } finally {
      setSaving(false);
    }
  };

  // WebRTC Signaling Poll
  const startSignalingBroker = (streamId: string) => {
    if (signalIntervalRef.current) clearInterval(signalIntervalRef.current);
    
    signalIntervalRef.current = setInterval(async () => {
      try {
        const res = await fetch(apiUrl(`/live-stream/${streamId}/signal`));
        if (!res.ok) return;
        const signaling = await res.json();
        
        if (signaling.webrtcAnswer && pcRef.current && pcRef.current.remoteDescription === null) {
          setWebrtcStatus("Connecting viewer stream...");
          await pcRef.current.setRemoteDescription(
            new RTCSessionDescription({ type: "answer", sdp: signaling.webrtcAnswer })
          );
          setWebrtcStatus("WebRTC active! Stream connected peer-to-peer.");
          triggerToast("Customer joined live shopping session via WebRTC!");
        }
      } catch (e) {
        console.error("Signaling broker fetch error", e);
      }
    }, 3000);
  };

  // Start Broadcast (Go Live)
  const handleStartBroadcast = async (stream: LiveStream) => {
    setLoading(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/live-stream/${stream._id}/status`), {
        method: "PUT",
        headers,
        body: JSON.stringify({ status: "live" }),
      });

      if (!res.ok) throw new Error("Failed to update status to live");
      const updated = await res.json();
      setActiveStream(updated);
      triggerToast("Show is now Live! Connecting camera...");

      // Start WebRTC if no external URL is specified (HLS/YouTube/Twitch)
      if (!stream.streamUrl) {
        setWebrtcStatus("Requesting camera access...");
        const media = await navigator.mediaDevices.getUserMedia({ video: true, audio: true });
        setCameraStream(media);
        if (videoRef.current) {
          videoRef.current.srcObject = media;
        }

        // Initialize Peer Connection
        const pc = new RTCPeerConnection({
          iceServers: [{ urls: "stun:stun.l.google.com:19302" }]
        });
        pcRef.current = pc;

        // Add local video/audio tracks
        media.getTracks().forEach(track => pc.addTrack(track, media));

        // ICE candidate handler
        pc.onicecandidate = async (event) => {
          if (event.candidate) {
            await fetch(apiUrl(`/live-stream/${stream._id}/candidate`), {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({ candidate: JSON.stringify(event.candidate) }),
            });
          }
        };

        // Create Offer
        const offer = await pc.createOffer();
        await pc.setLocalDescription(offer);

        // Save Offer to signaling API
        await fetch(apiUrl(`/live-stream/${stream._id}/offer`), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ offer: offer.sdp }),
        });

        setWebrtcStatus("Signaling offer registered. Awaiting storefront viewer...");
        startSignalingBroker(stream._id);
      } else {
        setWebrtcStatus("Streaming active via external embed link.");
      }

      // Dynamic customer chat simulation
      const mockSenders = ["Amina", "Chioma", "Tunde", "David", "Femi", "Joy", "Ibrahim"];
      const mockTexts = [
        "Is this item in stock?",
        "Wow, the quality looks amazing!",
        "Does this come with free shipping?",
        "I just added 2 of these to my bag!",
        "Love the design! Great show.",
        "Is there a coupon code we can use?",
        "Order placed! Can't wait."
      ];

      const chatInterval = setInterval(() => {
        const randSender = mockSenders[Math.floor(Math.random() * mockSenders.length)];
        const randText = mockTexts[Math.floor(Math.random() * mockTexts.length)];
        setChatMessages(prev => [...prev, { sender: randSender, text: randText }].slice(-20));
      }, 5000);

      // Save interval keys to window for cleanup
      (window as any)._chatInterval = chatInterval;

    } catch (err: any) {
      triggerToast(err.message || "Error starting live stream");
    } finally {
      setLoading(false);
    }
  };

  // Stop Broadcast
  const handleStopBroadcast = async () => {
    if (!activeStream) return;
    setLoading(true);
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/live-stream/${activeStream._id}/status`), {
        method: "PUT",
        headers,
        body: JSON.stringify({ status: "completed" }),
      });

      if (!res.ok) throw new Error("Failed to stop stream");
      
      // Cleanup media devices
      if (cameraStream) {
        cameraStream.getTracks().forEach(track => track.stop());
        setCameraStream(null);
      }
      if (pcRef.current) {
        pcRef.current.close();
        pcRef.current = null;
      }
      if (signalIntervalRef.current) {
        clearInterval(signalIntervalRef.current);
      }
      if ((window as any)._chatInterval) {
        clearInterval((window as any)._chatInterval);
      }

      setActiveStream(null);
      setChatMessages([]);
      setWebrtcStatus("Broadcast completed.");
      triggerToast("Live Show completed successfully.");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Error ending live show");
    } finally {
      setLoading(false);
    }
  };

  // Delete show
  const handleDeleteShow = async (id: string) => {
    if (!confirm("Are you sure you want to delete this show schedule?")) return;
    try {
      const headers = getHeaders();
      const res = await fetch(apiUrl(`/live-stream/${id}/status`), {
        method: "PUT",
        headers,
        body: JSON.stringify({ status: "completed" }),
      });
      if (!res.ok) throw new Error("Failed to remove show");
      triggerToast("Live show removed");
      fetchData();
    } catch (err: any) {
      triggerToast(err.message || "Error deleting show");
    }
  };

  // Toggle products list checkboxes
  const handleProductToggle = (id: string) => {
    if (selectedProducts.includes(id)) {
      setSelectedProducts(selectedProducts.filter(x => x !== id));
    } else {
      setSelectedProducts([...selectedProducts, id]);
    }
  };

  // Broadcaster Custom chat submit
  const sendMerchantMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;
    setChatMessages(prev => [...prev, { sender: "Store Owner (You)", text: chatInput }]);
    setChatInput("");
  };

  const renderPremiumLocked = () => (
    <div className="relative overflow-hidden bg-cream border border-sand/20 rounded-3xl p-6 sm:p-10 shadow-2xl space-y-8 animate-fade-in max-w-4xl mx-auto my-6 font-sans">
      <div className="absolute -right-24 -top-24 w-64 h-64 bg-olive/10 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -left-24 -bottom-24 w-64 h-64 bg-forest/5 rounded-full blur-3xl pointer-events-none" />

      <div className="flex justify-center">
        <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest animate-pulse">
          <Sparkles className="w-3.5 h-3.5" /> Premium Live Shopping
        </span>
      </div>

      <div className="text-center space-y-3 max-w-xl mx-auto font-sans">
        <h2 className="font-serif text-3xl font-bold text-forest leading-tight">Interactive Real-Time Video Broadcasts</h2>
        <p className="text-xs text-bark/60 leading-relaxed font-medium">
          Host live shopping shows on your storefront! Showcase products in real time with high-definition WebRTC video/audio, link catalog items directly to customer carts, manage live comments, and collect subscriber waitlists.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-w-3xl mx-auto text-left">
        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <Video className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">WebRTC Broadcasting</h4>
            <p className="text-[10px] text-bark/50 font-medium">Go live directly from your browser camera or embed external YouTube / Twitch streams in 1 click.</p>
          </div>
        </div>

        <div className="bg-white/60 border border-sand/10 rounded-2xl p-4 flex gap-3.5">
          <div className="w-9 h-9 rounded-xl bg-olive/10 text-olive flex items-center justify-center shrink-0">
            <ShoppingBag className="w-5 h-5" />
          </div>
          <div className="space-y-1">
            <h4 className="text-xs font-bold text-forest">Live Catalog Integration</h4>
            <p className="text-[10px] text-bark/50 font-medium">Feature inventory products on screen while broadcasting so shoppers can add to cart without leaving the stream.</p>
          </div>
        </div>
      </div>

      <div className="border-t border-sand/10 pt-6 text-center">
        <p className="text-[11px] text-bark/50 font-medium max-w-md mx-auto">
          ⚠️ Live Shopping is a <strong>Premium Feature</strong>. Please contact your platform administrator to request an upgrade to the <strong>Premium</strong> plan today.
        </p>
      </div>
    </div>
  );

  return (
    <div className="p-6 space-y-6 w-full font-sans">
      
      {/* Top Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-bark flex items-center gap-2">
            <Video className="w-6 h-6 text-forest" /> Live Shopping
          </h1>
          <p className="text-xs text-text-secondary">Host real-time interactive shopping events and showcase products directly on your storefront.</p>
        </div>
        {isPremium && !activeStream && (
          <Button
            variant="contained"
            size="md"
            startIcon={<Plus className="w-4 h-4" />}
            onClick={() => setShowScheduleForm(!showScheduleForm)}
          >
            {showScheduleForm ? "Back to Shows" : "Schedule Live Show"}
          </Button>
        )}
        {!isPremium && (
          <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-olive/10 border border-olive/20 text-xs font-bold text-olive uppercase tracking-widest">
            <Lock className="w-3.5 h-3.5" /> PRO Feature
          </span>
        )}
      </div>

      {(loading || checkingPlan) && (
        <div className="flex flex-col items-center justify-center min-h-[40vh] text-bark/50">
          <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
          <p className="text-sm font-semibold">Loading live channels config...</p>
        </div>
      )}

      {!checkingPlan && !isPremium && renderPremiumLocked()}

      {!checkingPlan && isPremium && (
        <div className="space-y-6">
          {activeStream && (
            <div className="grid grid-cols-1 xl:grid-cols-5 gap-6 items-start animate-fade-in">
              {/* WebRTC Video Broadcaster Console (3 columns) */}
              <div className="xl:col-span-3 space-y-4">
                <div className="bg-neutral-900 rounded-3xl overflow-hidden aspect-video relative border-2 border-neutral-800 shadow-xl flex items-center justify-center">
                  <video
                    ref={videoRef}
                    autoPlay
                    playsInline
                    muted
                    className="w-full h-full object-cover"
                  />
                  <div className="absolute top-4 left-4 bg-red-600 text-white text-[10px] font-bold uppercase px-3 py-1 rounded-full shadow flex items-center gap-1.5 z-10">
                    <span className="w-2 h-2 rounded-full bg-white animate-ping" />
                    Live Broadcast
                  </div>
                  <div className="absolute bottom-4 right-4 bg-black/60 text-white text-[10px] px-3 py-1.5 rounded-xl backdrop-blur-sm z-10 max-w-[250px] truncate">
                    Status: {webrtcStatus}
                  </div>
                </div>

                {/* Event info card */}
                <div className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm space-y-2">
                  <h2 className="text-lg font-serif font-bold text-bark">{activeStream.title}</h2>
                  <p className="text-xs text-text-secondary">{activeStream.description || "No show details added."}</p>
                  <div className="flex gap-4 pt-2 text-xs font-semibold text-forest">
                    <span className="flex items-center gap-1"><Users className="w-4 h-4" /> {activeStream.subscribers?.length || 0} Registered Waitlists</span>
                    <span className="flex items-center gap-1"><ShoppingBag className="w-4 h-4" /> {activeStream.featuredProducts?.length || 0} Featured Items</span>
                  </div>
                </div>
              </div>

              {/* Broadcaster Interaction Center (2 columns) */}
              <div className="xl:col-span-2 space-y-4">
                {/* Live Chat drawer */}
                <div className="bg-cream rounded-2xl border border-sand/15 p-5 shadow-sm h-[320px] flex flex-col justify-between">
                  <div className="border-b border-sand/10 pb-2 mb-3">
                    <h3 className="text-xs font-bold text-text-secondary uppercase tracking-wider">Live Chat Stream</h3>
                  </div>
                  <div className="flex-1 overflow-y-auto space-y-3 pr-2 scrollbar-thin text-xs">
                    {chatMessages.length === 0 ? (
                      <p className="text-center text-bark/40 py-16">Awaiting customer comments...</p>
                    ) : (
                      chatMessages.map((msg, i) => (
                        <div key={i} className="space-y-0.5">
                          <span className="font-bold text-forest">{msg.sender}</span>
                          <p className="text-bark bg-ivory/60 px-3 py-1.5 rounded-xl inline-block max-w-[85%]">{msg.text}</p>
                        </div>
                      ))
                    )}
                  </div>
                  <form onSubmit={sendMerchantMessage} className="mt-3 flex gap-2 pt-2 border-t border-sand/10">
                    <input
                      type="text"
                      placeholder="Send stream message..."
                      value={chatInput}
                      onChange={e => setChatInput(e.target.value)}
                      className="flex-1 bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-forest text-bark"
                    />
                    <button type="submit" className="bg-forest text-white p-2 rounded-lg hover:bg-forest-dark">
                      <Send className="w-4 h-4" />
                    </button>
                  </form>
                </div>

                {/* End Stream control */}
                <div className="bg-red-50 border border-red-200 p-4 rounded-2xl flex items-center justify-between">
                  <div>
                    <span className="text-xs font-bold text-red-800 block">End Live Broadcast</span>
                    <span className="text-[10px] text-red-600 block mt-0.5">This completes the event session.</span>
                  </div>
                  <Button
                    variant="contained"
                    onClick={handleStopBroadcast}
                    className="bg-red-600 text-white hover:bg-red-700"
                  >
                    End Show
                  </Button>
                </div>
              </div>
            </div>
          )}

          {!loading && !activeStream && showScheduleForm && (
            <div className="max-w-xl bg-cream border border-sand/15 p-6 rounded-2xl shadow-sm animate-fade-in">
              <h2 className="font-serif text-lg font-semibold text-bark mb-4 border-b border-sand/10 pb-2">New Scheduled Show</h2>
              <form onSubmit={handleScheduleShow} className="space-y-4">
                <TextField label="Show Title" value={title} onChange={e => setTitle(e.target.value)} placeholder="e.g. Summer Collection Launch Showcase!" />
                <TextField label="Show Description" type="textarea" rows={3} value={description} onChange={e => setDescription(e.target.value)} placeholder="Details about what you will review..." />
                
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block mb-1">Scheduled Date & Time</label>
                    <input
                      type="datetime-local"
                      value={scheduledAt}
                      onChange={e => setScheduledAt(e.target.value)}
                      className="w-full bg-ivory rounded-lg text-xs border border-sand/15 px-3 py-2 outline-none focus:border-forest text-bark h-9"
                    />
                  </div>
                  <TextField label="Stream Wallpaper Cover Image URL" value={coverImg} onChange={e => setCoverImg(e.target.value)} placeholder="Image backdrop URL (optional)" />
                </div>

                <TextField label="YouTube Video ID / Twitch Channel Link (Optional)" value={streamUrl} onChange={e => setStreamUrl(e.target.value)} placeholder="Paste channel URL (Leave blank to use camera WebRTC fallback)" />

                {/* Product checkboxes */}
                <div className="space-y-2">
                  <label className="text-[10px] font-bold text-text-secondary uppercase tracking-wider block">Featured Catalog Products</label>
                  <div className="max-h-40 overflow-y-auto border border-sand/15 rounded-xl p-3 bg-ivory space-y-2">
                    {products.length === 0 ? (
                      <p className="text-xs text-bark/40 text-center py-4">No inventory products found</p>
                    ) : (
                      products.map(p => (
                        <label key={p._id} className="flex items-center gap-2.5 text-xs text-bark select-none cursor-pointer">
                          <input
                            type="checkbox"
                            checked={selectedProducts.includes(p._id)}
                            onChange={() => handleProductToggle(p._id)}
                            className="rounded border-sand/30 text-forest focus:ring-forest cursor-pointer"
                          />
                          <span>{p.name} (₦{p.price.toFixed(2)})</span>
                        </label>
                      ))
                    )}
                  </div>
                </div>

                <div className="flex gap-3 pt-2">
                  <Button type="submit" variant="contained" disabled={saving}>
                    {saving ? "Scheduling..." : "Schedule Event"}
                  </Button>
                  <Button type="button" variant="outlined" onClick={() => setShowScheduleForm(false)}>
                    Cancel
                  </Button>
                </div>
              </form>
            </div>
          )}

          {!loading && !activeStream && !showScheduleForm && (
            <div className="space-y-6">
              {streams.length === 0 ? (
                <div className="flex flex-col items-center justify-center min-h-[40vh] border-2 border-dashed border-sand/30 rounded-3xl bg-cream/35 text-center p-6">
                  <Video className="w-12 h-12 text-bark/30 mb-4 animate-pulse" />
                  <h3 className="font-serif text-lg font-semibold text-bark">No Live Shopping events scheduled yet</h3>
                  <p className="text-xs text-text-secondary max-w-sm mt-1 mb-6">Schedule events in advance to gather subscribers, notify customers, and go live instantly.</p>
                  <Button
                    variant="contained"
                    startIcon={<Plus className="w-4 h-4" />}
                    onClick={() => setShowScheduleForm(true)}
                  >
                    Schedule Event
                  </Button>
                </div>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                  {streams.map((stream) => (
                    <div
                      key={stream._id}
                      className="bg-cream border border-sand/15 rounded-3xl overflow-hidden shadow-sm flex flex-col justify-between"
                    >
                      <div className="relative w-full h-36 bg-neutral-900 flex items-center justify-center overflow-hidden">
                        {stream.coverImg ? (
                          <img src={stream.coverImg} alt="Cover" className="absolute inset-0 w-full h-full object-cover opacity-60" />
                        ) : (
                          <div className="absolute inset-0 bg-gradient-to-br from-forest/30 to-olive/30 flex items-center justify-center">
                            <Video className="w-10 h-10 text-white/50" />
                          </div>
                        )}
                        
                        {stream.status === "live" && (
                          <span className="absolute top-4 left-4 bg-red-600 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full shadow flex items-center gap-1 z-10">
                            <span className="w-1.5 h-1.5 rounded-full bg-white animate-ping" />
                            Live Now
                          </span>
                        )}
                        {stream.status === "completed" && (
                          <span className="absolute top-4 left-4 bg-neutral-600 text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full z-10">
                            Completed
                          </span>
                        )}
                        {stream.status === "scheduled" && (
                          <span className="absolute top-4 left-4 bg-forest text-white text-[9px] font-bold uppercase tracking-wider px-2.5 py-1 rounded-full z-10">
                            Upcoming
                          </span>
                        )}
                      </div>

                      <div className="p-5 flex-1 flex flex-col justify-between space-y-4">
                        <div className="space-y-1">
                          <span className="text-[10px] font-bold text-forest uppercase tracking-wider flex items-center gap-1.5">
                            <Calendar className="w-3.5 h-3.5" />
                            {new Date(stream.scheduledAt).toLocaleString("en-NG", { dateStyle: "medium", timeStyle: "short" })}
                          </span>
                          <h3 className="font-serif text-lg font-bold text-bark truncate">{stream.title}</h3>
                          <p className="text-xs text-text-secondary line-clamp-2">{stream.description || "No show details added."}</p>
                        </div>

                        <div className="flex justify-between items-center text-[10px] text-text-secondary font-bold pt-2 border-t border-sand/5">
                          <span className="flex items-center gap-1"><Users className="w-3.5 h-3.5 text-forest" /> {stream.subscribers?.length || 0} Subscriber waitlists</span>
                          <span className="flex items-center gap-1"><ShoppingBag className="w-3.5 h-3.5 text-forest" /> {stream.featuredProducts?.length || 0} Featured items</span>
                        </div>

                        <div className="flex gap-2 pt-2">
                          {stream.status !== "completed" && (
                            <Button
                              variant="contained"
                              className="flex-1 text-xs"
                              startIcon={stream.status === "live" ? <RefreshCw className="w-3.5 h-3.5 animate-spin" /> : <Play className="w-3.5 h-3.5" />}
                              onClick={() => handleStartBroadcast(stream)}
                            >
                              {stream.status === "live" ? "Re-join Stream" : "Go Live 🎥"}
                            </Button>
                          )}
                          <button
                            type="button"
                            onClick={() => handleDeleteShow(stream._id)}
                            className="bg-ivory border border-sand/20 hover:bg-red-50 hover:text-red-600 p-2.5 rounded-xl text-bark/60 transition-colors"
                          >
                            <Trash2 className="w-4 h-4" />
                          </button>
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
