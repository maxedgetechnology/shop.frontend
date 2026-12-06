"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { 
  Loader2, LogOut, CheckCircle2, AlertTriangle, 
  Send, ExternalLink, Calendar, Mail, FileText, User, 
  Tag, Info, Camera, Search, Filter, MessageSquare 
} from "lucide-react";
import { Dialog } from "../../../components/ui/Dialog";

interface TicketResponse {
  sender: 'merchant' | 'support';
  senderName: string;
  message: string;
  createdAt: string;
}

interface Ticket {
  _id: string;
  merchantId?: string;
  merchantName: string;
  merchantEmail: string;
  subject: string;
  description: string;
  category: string;
  pageUrl: string;
  screenshotUrl?: string;
  status: 'Open' | 'In Progress' | 'Resolved' | 'Closed';
  priority: 'Low' | 'Medium' | 'High';
  responses: TicketResponse[];
  createdAt: string;
  updatedAt: string;
}

const RESPONSE_SHORTCUTS = [
  "Hi, thanks for reaching out. We are currently looking into this issue and will update you shortly.",
  "We have resolved this issue on our end. Please refresh your page and check again. Let us know if you still see any issues.",
  "Can you please provide more details or let us know what specific browser/device you are using so we can investigate further?",
  "This issue has been escalated to our engineering team for a fix. We will notify you as soon as we have an update."
];

export default function SupportDashboardPage() {
  const router = useRouter();
  const [jwtToken, setJwtToken] = useState<string | null>(null);
  const [agentName, setAgentName] = useState("");
  
  // Data states
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedTicket, setSelectedTicket] = useState<Ticket | null>(null);

  // Filter and search states
  const [searchQuery, setSearchQuery] = useState("");
  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  // Chat message send state
  const [replyMessage, setReplyMessage] = useState("");
  const [sendingReply, setSendingReply] = useState(false);
  const [screenshotOpen, setScreenshotOpen] = useState(false);

  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Validate agent session on mount
  useEffect(() => {
    const token = localStorage.getItem("jwt_token");
    const role = localStorage.getItem("user_role");
    const name = localStorage.getItem("current_user") || "Support Agent";

    if (!token || role !== "SupportAdmin") {
      router.push("/support/login");
      return;
    }

    setJwtToken(token);
    setAgentName(name);
  }, []);

  // Fetch all tickets
  const fetchTickets = async () => {
    if (!jwtToken) return;
    try {
      const response = await fetch(apiUrl("/tickets"), {
        headers: {
          "Authorization": `Bearer ${jwtToken}`
        }
      });
      if (response.ok) {
        const data = await response.json();
        setTickets(data);
        
        // Update selected ticket object reference if it is open
        if (selectedTicket) {
          const updated = data.find((t: Ticket) => t._id === selectedTicket._id);
          if (updated) setSelectedTicket(updated);
        }
      } else if (response.status === 401 || response.status === 403) {
        handleLogout();
      }
    } catch (err) {
      console.error("Error fetching support tickets:", err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (jwtToken) {
      fetchTickets();
      
      // Auto-poll tickets every 3 seconds for updates/live chat replies
      const intervalId = setInterval(fetchTickets, 3000);
      return () => clearInterval(intervalId);
    }
  }, [jwtToken, selectedTicket?._id]);

  // Auto-scroll chat box
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [selectedTicket?.responses]);

  const handleLogout = () => {
    localStorage.removeItem("jwt_token");
    localStorage.removeItem("jwt_email");
    localStorage.removeItem("current_user");
    localStorage.removeItem("user_role");
    router.push("/support/login");
  };

  // Change priority or status
  const updateTicketMeta = async (ticketId: string, payload: { status?: string; priority?: string }) => {
    if (!jwtToken) return;
    try {
      const response = await fetch(apiUrl(`/tickets/${ticketId}`), {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify(payload),
      });

      if (response.ok) {
        const updatedTicket = await response.json();
        setSelectedTicket(updatedTicket);
        setTickets(tickets.map((t) => (t._id === ticketId ? updatedTicket : t)));
      }
    } catch (err) {
      console.error("Failed to update ticket metadata:", err);
    }
  };

  // Send reply message
  const handleSendReply = async (e?: React.FormEvent) => {
    if (e) e.preventDefault();
    if (!replyMessage.trim() || !selectedTicket || !jwtToken) return;

    setSendingReply(true);
    const msgText = replyMessage;
    setReplyMessage("");

    try {
      const response = await fetch(apiUrl(`/tickets/${selectedTicket._id}/responses`), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          "Authorization": `Bearer ${jwtToken}`
        },
        body: JSON.stringify({ message: msgText }),
      });

      if (response.ok) {
        const updatedTicket = await response.json();
        setSelectedTicket(updatedTicket);
        setTickets(tickets.map((t) => (t._id === selectedTicket._id ? updatedTicket : t)));
      }
    } catch (err) {
      console.error("Error sending response reply:", err);
    } finally {
      setSendingReply(false);
    }
  };

  // Apply templates directly
  const handleApplyTemplate = (tpl: string) => {
    setReplyMessage(tpl);
  };

  // Filtered tickets selector
  const filteredTickets = tickets.filter((t) => {
    const matchesSearch = 
      t.merchantName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.merchantEmail.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.subject.toLowerCase().includes(searchQuery.toLowerCase()) ||
      t.description.toLowerCase().includes(searchQuery.toLowerCase());

    const matchesStatus = statusFilter === "all" || t.status === statusFilter;
    const matchesCategory = categoryFilter === "all" || t.category === categoryFilter;
    const matchesPriority = priorityFilter === "all" || t.priority === priorityFilter;

    return matchesSearch && matchesStatus && matchesCategory && matchesPriority;
  });

  return (
    <main className="min-h-screen bg-cream flex flex-col font-sans selection:bg-forest selection:text-white text-bark">
      {/* Navigation Header */}
      <header className="bg-forest border-b border-sand/10 text-cream px-6 py-4 flex items-center justify-between shadow-md">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-cream/15 rounded-xl flex items-center justify-center font-serif text-lg font-bold tracking-wider">
            247
          </div>
          <div>
            <h1 className="font-serif text-lg font-bold tracking-wide">Support Desk Dashboard</h1>
            <p className="text-[10px] text-cream/70 font-semibold uppercase tracking-widest">Admin Workspace</p>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <div className="flex items-center gap-2">
            <span className="w-2.5 h-2.5 bg-emerald-500 rounded-full animate-pulse" />
            <span className="text-xs font-bold text-cream/95">{agentName}</span>
          </div>

          <button
            onClick={handleLogout}
            className="flex items-center gap-1.5 bg-cream/10 hover:bg-cream/20 text-cream px-3 py-1.5 rounded-lg text-xs font-bold cursor-pointer transition-colors"
          >
            <LogOut className="w-3.5 h-3.5" /> Sign Out
          </button>
        </div>
      </header>

      {/* Main Workspace Panels */}
      <div className="flex-1 flex overflow-hidden h-[calc(100vh-73px)]">
        {/* SIDEBAR TICKET DIRECTORY */}
        <section className="w-80 bg-ivory border-r border-sand/15 flex flex-col justify-between shrink-0">
          <div className="p-4 border-b border-sand/15 space-y-3">
            {/* Search Input */}
            <div className="relative">
              <input
                type="text"
                placeholder="Search ticket text..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs border border-sand/20 rounded-xl bg-cream focus:outline-none focus:border-olive text-forest"
              />
              <Search className="w-4 h-4 text-forest/40 absolute left-3 top-2.5" />
            </div>

            {/* Metadata Filters Grid */}
            <div className="grid grid-cols-3 gap-1 text-[10px] font-bold text-forest">
              <div>
                <label className="block mb-0.5">Status</label>
                <select
                  value={statusFilter}
                  onChange={(e) => setStatusFilter(e.target.value)}
                  className="w-full bg-cream border border-sand/15 p-1 rounded focus:outline-none text-[10px]"
                >
                  <option value="all">All</option>
                  <option value="Open">Open</option>
                  <option value="In Progress">In Prog</option>
                  <option value="Resolved">Resolved</option>
                  <option value="Closed">Closed</option>
                </select>
              </div>

              <div>
                <label className="block mb-0.5">Category</label>
                <select
                  value={categoryFilter}
                  onChange={(e) => setCategoryFilter(e.target.value)}
                  className="w-full bg-cream border border-sand/15 p-1 rounded focus:outline-none text-[10px]"
                >
                  <option value="all">All</option>
                  <option value="general">General</option>
                  <option value="onboarding">Onboarding</option>
                  <option value="products">Products</option>
                  <option value="orders">Orders</option>
                  <option value="payments">Payments</option>
                </select>
              </div>

              <div>
                <label className="block mb-0.5">Priority</label>
                <select
                  value={priorityFilter}
                  onChange={(e) => setPriorityFilter(e.target.value)}
                  className="w-full bg-cream border border-sand/15 p-1 rounded focus:outline-none text-[10px]"
                >
                  <option value="all">All</option>
                  <option value="Low">Low</option>
                  <option value="Medium">Med</option>
                  <option value="High">High</option>
                </select>
              </div>
            </div>
          </div>

          {/* Tickets List */}
          <div className="flex-1 overflow-y-auto p-3 space-y-2">
            {loading ? (
              <div className="flex justify-center py-10">
                <Loader2 className="w-6 h-6 text-forest animate-spin" />
              </div>
            ) : filteredTickets.length === 0 ? (
              <div className="text-center py-10 text-xs text-bark/40 font-medium">
                No tickets matching query.
              </div>
            ) : (
              filteredTickets.map((t) => {
                let badgeColor = "bg-sand/10 text-bark";
                if (t.status === "Open") badgeColor = "bg-forest/15 text-forest";
                if (t.status === "In Progress") badgeColor = "bg-olive/15 text-olive";
                if (t.status === "Resolved") badgeColor = "bg-emerald-500/10 text-emerald-600";

                const isSelected = selectedTicket?._id === t._id;

                return (
                  <div
                    key={t._id}
                    onClick={() => setSelectedTicket(t)}
                    className={`p-3 rounded-xl border transition-all text-left cursor-pointer ${
                      isSelected 
                        ? "bg-cream border-forest/40 shadow-sm" 
                        : "bg-cream/40 border-sand/5 hover:border-sand/20 hover:bg-cream"
                    }`}
                  >
                    <div className="flex items-center justify-between text-[9px] font-bold">
                      <span className={`px-2 py-0.5 rounded-full ${badgeColor}`}>{t.status}</span>
                      <span className="text-bark/40">{new Date(t.createdAt).toLocaleDateString()}</span>
                    </div>

                    <h3 className="text-xs font-bold text-forest line-clamp-1 mt-2">{t.subject}</h3>
                    <p className="text-[11px] text-bark/60 line-clamp-1 mt-0.5">{t.description}</p>
                    
                    <div className="flex justify-between items-center text-[9px] font-bold text-bark/40 pt-2 border-t border-sand/5 mt-2">
                      <span className="capitalize">{t.category}</span>
                      {t.priority === "High" && (
                        <span className="text-terracotta flex items-center gap-0.5">
                          <AlertTriangle className="w-2.5 h-2.5" /> High
                        </span>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </section>

        {/* ACTIVE WORKSPACE AREA */}
        <section className="flex-1 bg-cream flex flex-col justify-between overflow-hidden">
          {selectedTicket ? (
            <div className="flex-1 flex overflow-hidden h-full">
              {/* CHAT THREAD WORKSPACE */}
              <div className="flex-1 flex flex-col justify-between border-r border-sand/10 h-full overflow-hidden bg-cream">
                {/* Thread Header */}
                <div className="p-4 border-b border-sand/10 bg-ivory/20 text-left">
                  <span className="text-[10px] text-bark/40 font-bold uppercase tracking-wider block mb-0.5">
                    Live Chat Stream
                  </span>
                  <h2 className="text-base font-bold text-forest">{selectedTicket.subject}</h2>
                  <p className="text-xs text-bark/60">
                    From: <span className="font-semibold">{selectedTicket.merchantName}</span> ({selectedTicket.merchantEmail})
                  </p>
                </div>

                {/* Messages Body */}
                <div className="flex-1 overflow-y-auto p-4 space-y-4">
                  {/* Initial description message */}
                  <div className="bg-ivory border border-sand/15 rounded-2xl p-4 text-left space-y-2 max-w-[90%]">
                    <div className="flex items-center justify-between text-[10px] text-bark/40 font-semibold">
                      <span>Submitted Description</span>
                      <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                    </div>
                    <p className="text-xs text-bark/85 leading-relaxed whitespace-pre-wrap">{selectedTicket.description}</p>
                    
                    {selectedTicket.screenshotUrl && (
                      <div className="pt-2">
                        <button
                          onClick={() => setScreenshotOpen(true)}
                          className="flex items-center gap-1.5 text-[10px] font-bold text-olive hover:text-olive-light cursor-pointer"
                        >
                          <Camera className="w-4 h-4" /> View Captured Page Screenshot
                        </button>
                      </div>
                    )}
                  </div>

                  {/* Replies Loop */}
                  {selectedTicket.responses.map((resp, i) => {
                    const isSupport = resp.sender === "support";
                    return (
                      <div
                        key={i}
                        className={`flex flex-col text-left space-y-1 max-w-[80%] ${isSupport ? 'ml-auto' : 'mr-auto'}`}
                      >
                        <div
                          className={`p-3 rounded-2xl text-xs leading-relaxed shadow-sm ${
                            isSupport
                              ? 'bg-forest text-cream rounded-tr-none'
                              : 'bg-ivory border border-sand/15 rounded-tl-none text-bark'
                          }`}
                        >
                          <p className="whitespace-pre-wrap">{resp.message}</p>
                        </div>
                        <span className={`text-[8px] text-bark/40 px-1 font-semibold ${isSupport ? 'text-right' : 'text-left'}`}>
                          {resp.senderName} • {new Date(resp.createdAt).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'})}
                        </span>
                      </div>
                    );
                  })}
                  <div ref={messagesEndRef} />
                </div>

                {/* Agent Message Composer */}
                <div className="p-4 border-t border-sand/10 bg-ivory/10 space-y-3 shrink-0">
                  {/* Shortcut Templates Chips */}
                  <div className="flex flex-wrap gap-1.5">
                    {RESPONSE_SHORTCUTS.map((tpl, i) => (
                      <button
                        key={i}
                        onClick={() => handleApplyTemplate(tpl)}
                        className="text-[10px] bg-ivory border border-sand/15 hover:border-sand/30 hover:bg-cream text-forest/70 font-semibold px-2.5 py-1 rounded-full cursor-pointer transition-all truncate max-w-[200px]"
                        title={tpl}
                      >
                        {tpl}
                      </button>
                    ))}
                  </div>

                  {/* Input Form */}
                  <form onSubmit={handleSendReply} className="flex gap-2">
                    <input
                      type="text"
                      placeholder="Type your response update here..."
                      value={replyMessage}
                      onChange={(e) => setReplyMessage(e.target.value)}
                      disabled={sendingReply}
                      className="flex-1 text-xs border border-sand/15 bg-cream rounded-xl px-4 py-3 text-forest focus:outline-none focus:border-olive"
                    />
                    <button
                      type="submit"
                      disabled={sendingReply || !replyMessage.trim()}
                      className="bg-forest hover:bg-forest-dark disabled:bg-bark/10 disabled:text-bark/30 text-cream px-4 py-2.5 rounded-xl flex items-center justify-center font-bold text-xs gap-1.5 transition-all cursor-pointer shadow-md"
                    >
                      {sendingReply ? (
                        <Loader2 className="w-4 h-4 animate-spin" />
                      ) : (
                        <>
                          <Send className="w-3.5 h-3.5" /> Reply
                        </>
                      )}
                    </button>
                  </form>
                </div>
              </div>

              {/* TICKET DETAILS / CONTROL SIDE PANEL */}
              <div className="w-72 p-4 space-y-4 overflow-y-auto shrink-0 bg-ivory/30 text-left">
                {/* Meta Control Sections */}
                <div>
                  <h4 className="text-[10px] text-bark/40 font-bold uppercase tracking-wider mb-2">Ticket Controls</h4>
                  
                  <div className="space-y-3 bg-cream border border-sand/10 p-3.5 rounded-2xl shadow-sm">
                    {/* Status Dropdown */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-forest">Status</label>
                      <select
                        value={selectedTicket.status}
                        onChange={(e) => updateTicketMeta(selectedTicket._id, { status: e.target.value })}
                        className="w-full bg-ivory border border-sand/20 text-xs p-2 rounded-lg text-forest focus:outline-none font-bold"
                      >
                        <option value="Open">Open</option>
                        <option value="In Progress">In Progress</option>
                        <option value="Resolved">Resolved</option>
                        <option value="Closed">Closed</option>
                      </select>
                    </div>

                    {/* Priority Dropdown */}
                    <div className="space-y-1">
                      <label className="text-[11px] font-bold text-forest">Priority</label>
                      <select
                        value={selectedTicket.priority}
                        onChange={(e) => updateTicketMeta(selectedTicket._id, { priority: e.target.value })}
                        className="w-full bg-ivory border border-sand/20 text-xs p-2 rounded-lg text-forest focus:outline-none font-bold"
                      >
                        <option value="Low">Low</option>
                        <option value="Medium">Medium</option>
                        <option value="High">High</option>
                      </select>
                    </div>
                  </div>
                </div>

                {/* Metadata Details */}
                <div>
                  <h4 className="text-[10px] text-bark/40 font-bold uppercase tracking-wider mb-2">Context Metadata</h4>
                  
                  <div className="bg-cream border border-sand/10 p-3.5 rounded-2xl shadow-sm space-y-3 text-xs text-bark/70">
                    <div className="flex items-start gap-2">
                      <Calendar className="w-4 h-4 text-forest/40 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block text-[10px] text-bark/40">Created At</span>
                        <span>{new Date(selectedTicket.createdAt).toLocaleString()}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <Tag className="w-4 h-4 text-forest/40 shrink-0 mt-0.5" />
                      <div>
                        <span className="font-semibold block text-[10px] text-bark/40">Category</span>
                        <span className="capitalize">{selectedTicket.category}</span>
                      </div>
                    </div>

                    <div className="flex items-start gap-2">
                      <FileText className="w-4 h-4 text-forest/40 shrink-0 mt-0.5" />
                      <div className="overflow-hidden">
                        <span className="font-semibold block text-[10px] text-bark/40">Source Location</span>
                        <a 
                          href={selectedTicket.pageUrl}
                          target="_blank"
                          rel="noreferrer"
                          className="text-olive hover:text-olive-light font-medium flex items-center gap-0.5 break-all"
                        >
                          Context Page <ExternalLink className="w-3 h-3 shrink-0" />
                        </a>
                      </div>
                    </div>
                  </div>
                </div>

                {/* User Information */}
                <div>
                  <h4 className="text-[10px] text-bark/40 font-bold uppercase tracking-wider mb-2">Merchant Info</h4>
                  
                  <div className="bg-cream border border-sand/10 p-3.5 rounded-2xl shadow-sm space-y-3 text-xs text-bark/70">
                    <div className="flex items-center gap-2">
                      <User className="w-4 h-4 text-forest/40 shrink-0" />
                      <div>
                        <span className="font-semibold block text-[10px] text-bark/40">Name</span>
                        <span>{selectedTicket.merchantName}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <Mail className="w-4 h-4 text-forest/40 shrink-0" />
                      <div className="overflow-hidden">
                        <span className="font-semibold block text-[10px] text-bark/40">Email</span>
                        <span className="break-all">{selectedTicket.merchantEmail}</span>
                      </div>
                    </div>

                    {selectedTicket.merchantId && (
                      <div className="flex items-center gap-2">
                        <Info className="w-4 h-4 text-forest/40 shrink-0" />
                        <div className="overflow-hidden">
                          <span className="font-semibold block text-[10px] text-bark/40">Merchant ID</span>
                          <span className="break-all text-[11px] font-mono bg-ivory px-1 rounded">{selectedTicket.merchantId}</span>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              </div>

              {/* Lightbox Screenshot Dialog */}
              <Dialog
                isOpen={screenshotOpen}
                onClose={() => setScreenshotOpen(false)}
                title="Page Screenshot Context"
              >
                <div className="space-y-4">
                  <div className="max-h-[70vh] overflow-y-auto border border-sand/10 rounded-xl bg-ivory flex items-center justify-center p-2">
                    <img 
                      src={selectedTicket.screenshotUrl} 
                      alt="Ticket Screenshot"
                      className="max-w-full h-auto object-contain rounded-lg"
                    />
                  </div>
                  <div className="flex justify-end">
                    <button
                      onClick={() => setScreenshotOpen(false)}
                      className="bg-forest text-cream font-bold px-4 py-2 rounded-lg text-xs cursor-pointer"
                    >
                      Close Preview
                    </button>
                  </div>
                </div>
              </Dialog>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center text-center space-y-3 py-20">
              <MessageSquare className="w-12 h-12 text-forest/20 animate-bounce" />
              <h3 className="font-serif text-lg font-bold text-forest">No Ticket Selected</h3>
              <p className="text-xs text-bark/50 max-w-sm">
                Select a support ticket from the side directory list to view message streams, capture files, and write replies.
              </p>
            </div>
          )}
        </section>
      </div>
    </main>
  );
}
