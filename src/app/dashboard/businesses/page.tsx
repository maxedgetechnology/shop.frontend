"use client";

import { apiUrl } from "@/lib/api";
import React, { useState, useEffect } from "react";
import { Building, Plus, Search, Mail, ExternalLink, Loader2, ArrowRight } from "lucide-react";
import { Dialog } from "@/components/ui/Dialog";
import { TextField } from "@/components/ui/TextField";
import { Button } from "@/components/ui/Button";
import { Snackbar } from "@/components/ui/Snackbar";

interface ChildBusiness {
  _id: string;
  name: string;
  email: string;
  slug: string;
  logoImg: string;
}

export default function BusinessesPage() {
  const [search, setSearch] = useState("");
  const [businesses, setBusinesses] = useState<ChildBusiness[]>([]);
  const [loading, setLoading] = useState(true);
  const [isChildContext, setIsChildContext] = useState(false);
  const [parentName, setParentName] = useState("");

  // Snackbars
  const [toastOpen, setToastOpen] = useState(false);
  const [toastMsg, setToastMsg] = useState("");

  // Dialog State
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [formName, setFormName] = useState("");
  const [formEmail, setFormEmail] = useState("");
  const [formPassword, setFormPassword] = useState("");
  const [formLoading, setFormLoading] = useState(false);

  const triggerToast = (msg: string) => {
    setToastMsg(msg);
    setToastOpen(true);
  };

  const fetchBusinesses = async () => {
    try {
      const activeToken = localStorage.getItem("parent_jwt_token") || localStorage.getItem("jwt_token");
      if (!activeToken) return;
      const res = await fetch(apiUrl("/auth/child-businesses"), {
        headers: { Authorization: `Bearer ${activeToken}` }
      });
      if (!res.ok) throw new Error("Failed to load child businesses");
      const data = await res.json();
      setBusinesses(data);
    } catch (err: any) {
      triggerToast(err.message || "Failed to retrieve businesses");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    setIsChildContext(!!localStorage.getItem("parent_jwt_token"));
    setParentName(localStorage.getItem("parent_user_name") || "");
    fetchBusinesses();
  }, []);

  const handleSwitchBusiness = async (targetUserId: string) => {
    const token = localStorage.getItem("jwt_token");
    if (!token) return;
    try {
      const res = await fetch(apiUrl("/auth/switch-business"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ targetUserId })
      });
      if (res.ok) {
        const data = await res.json();
        // Save current parent state if not already switched
        if (!localStorage.getItem("parent_jwt_token")) {
          localStorage.setItem("parent_jwt_token", token);
          localStorage.setItem("parent_user_name", localStorage.getItem("current_user") || "Parent Owner");
          localStorage.setItem("parent_user_id", localStorage.getItem("user_id") || "");
        }
        
        // Save new token & session
        localStorage.setItem("jwt_token", data.access_token);
        localStorage.setItem("current_user", data.user.name);
        localStorage.setItem("user_role", data.user.role || "Owner");
        localStorage.setItem("user_id", data.user.id);
        
        // Reload page to apply changes
        window.location.reload();
      } else {
        const err = await res.json();
        triggerToast(err.message || "Failed to switch business context");
      }
    } catch (e) {
      triggerToast("Error switching business context");
    }
  };

  const handleCreateBusiness = async () => {
    if (!formName || !formEmail || !formPassword) {
      triggerToast("All fields are required.");
      return;
    }
    setFormLoading(true);
    const token = localStorage.getItem("parent_jwt_token") || localStorage.getItem("jwt_token");
    try {
      const res = await fetch(apiUrl("/auth/register-child-business"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name: formName,
          email: formEmail,
          password: formPassword
        })
      });
      if (!res.ok) {
        const err = await res.json();
        throw new Error(err.message || "Failed to create business");
      }
      triggerToast(`Business "${formName}" created successfully!`);
      setIsCreateModalOpen(false);
      setFormName("");
      setFormEmail("");
      setFormPassword("");
      fetchBusinesses();
    } catch (err: any) {
      triggerToast(err.message || "Action failed");
    } finally {
      setFormLoading(false);
    }
  };

  const filteredBusinesses = businesses.filter(b => 
    b.name.toLowerCase().includes(search.toLowerCase()) || b.email.toLowerCase().includes(search.toLowerCase())
  );

  if (loading) {
    return (
      <div className="flex flex-col items-center justify-center min-h-[50vh] text-bark/50">
        <Loader2 className="w-8 h-8 animate-spin text-olive mb-4" />
        <p className="text-sm font-semibold">Loading connected businesses...</p>
      </div>
    );
  }

  return (
    <div className="p-6 w-full space-y-6 font-sans">
      
      {/* Top Header */}
      <div className="flex justify-between items-start">
        <div>
          <h1 className="font-serif text-2xl font-semibold text-forest">Linked Businesses</h1>
          <p className="text-xs text-bark/50">
            {isChildContext 
              ? `You are currently switched into a child business. Managed by parent: ${parentName}`
              : "Register and manage multiple sub-brands or branch businesses from your owner account."}
          </p>
        </div>
        {!isChildContext && (
          <button 
            onClick={() => setIsCreateModalOpen(true)}
            className="flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2.5 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer shadow-sm"
          >
            <Plus className="w-3.5 h-3.5" /> Create New Business
          </button>
        )}
      </div>

      {/* Search and filter */}
      <div className="relative flex-1 w-full max-w-md">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-bark/30" />
        <input 
          value={search} 
          onChange={e => setSearch(e.target.value)} 
          placeholder="Search by business name or email..." 
          className="w-full bg-cream pl-10 pr-4 py-2.5 rounded-lg border border-sand/15 focus:border-olive outline-none transition-colors text-xs" 
        />
      </div>

      {/* Grid or Empty state */}
      {filteredBusinesses.length === 0 ? (
        <div className="bg-cream border border-sand/15 rounded-2xl p-12 text-center max-w-lg mx-auto space-y-4">
          <div className="w-16 h-16 bg-forest/5 text-forest rounded-full flex items-center justify-center mx-auto">
            <Building className="w-8 h-8" />
          </div>
          <div className="space-y-1">
            <h3 className="font-serif text-lg font-bold text-forest">No Linked Businesses</h3>
            <p className="text-xs text-bark/60 leading-relaxed font-light">
              Create sub-business accounts so other branches or managers can log in and manage their own inventory, orders, and storefront settings.
            </p>
          </div>
          {!isChildContext && (
            <button 
              onClick={() => setIsCreateModalOpen(true)}
              className="inline-flex items-center justify-center gap-1.5 bg-forest hover:bg-forest-dark text-cream px-4 py-2 rounded-lg text-xs font-bold uppercase tracking-wider transition-colors cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" /> Create Your First Business
            </button>
          )}
        </div>
      ) : (
        <div className="bg-cream border border-sand/15 rounded-2xl p-5 shadow-sm overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-xs">
              <thead>
                <tr className="bg-ivory border-b border-sand/10 text-bark/60">
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Business Name</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Login Email</th>
                  <th className="p-2.5 text-left font-bold uppercase tracking-wider">Storefront URL</th>
                  <th className="p-2.5 text-center font-bold uppercase tracking-wider">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-sand/5">
                {filteredBusinesses.map(biz => (
                  <tr key={biz._id} className="hover:bg-ivory/50 transition-colors">
                    <td className="p-2.5 font-semibold text-forest text-sm flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-sand/15 text-forest flex items-center justify-center font-bold font-serif text-xs">
                        {biz.name.slice(0, 2).toUpperCase()}
                      </div>
                      <span>{biz.name}</span>
                    </td>
                    <td className="p-2.5 font-medium text-bark/65">
                      <div className="flex items-center gap-1.5"><Mail className="w-3.5 h-3.5 text-bark/30" /> {biz.email}</div>
                    </td>
                    <td className="p-2.5 text-bark/50">
                      {biz.slug ? (
                        <a 
                          href={`/${biz.slug}`} 
                          target="_blank" 
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 text-forest hover:underline font-medium"
                        >
                          localhost:3000/{biz.slug}
                          <ExternalLink className="w-3 h-3" />
                        </a>
                      ) : (
                        <span className="text-[10px] text-bark/30 italic">No storefront slug</span>
                      )}
                    </td>
                    <td className="p-2.5 text-center">
                      <button 
                        onClick={() => handleSwitchBusiness(biz._id)}
                        className="bg-forest hover:bg-forest-dark text-cream px-3 py-1.5 rounded-lg text-[10px] font-bold uppercase tracking-wider transition-colors cursor-pointer flex items-center justify-center gap-1 mx-auto"
                      >
                        Switch Workspace <ArrowRight className="w-3 h-3" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Create Business Dialog */}
      <Dialog
        isOpen={isCreateModalOpen}
        onClose={() => setIsCreateModalOpen(false)}
        title="Create New Business"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsCreateModalOpen(false)} disabled={formLoading}>Cancel</Button>
            <Button variant="contained" onClick={handleCreateBusiness} loading={formLoading}>Create Business</Button>
          </>
        }
      >
        <div className="space-y-4">
          <TextField 
            label="Business Name" 
            placeholder="e.g. Green Garden Bistro" 
            value={formName} 
            onChange={e => setFormName(e.target.value)} 
            disabled={formLoading}
            autoFocus
          />
          <TextField 
            label="Login Email" 
            type="email"
            placeholder="e.g. bistro@my247.shop" 
            value={formEmail} 
            onChange={e => setFormEmail(e.target.value)} 
            disabled={formLoading}
          />
          <TextField 
            label="Login Password" 
            type="password"
            placeholder="Enter a secure password for this business login" 
            value={formPassword} 
            onChange={e => setFormPassword(e.target.value)} 
            disabled={formLoading}
          />
        </div>
      </Dialog>

      <Snackbar open={toastOpen} message={toastMsg} onClose={() => setToastOpen(false)} />
    </div>
  );
}
