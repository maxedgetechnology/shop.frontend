"use client";

import { apiUrl } from "@/lib/api";
import React, { useState } from "react";
import { useRouter } from "next/navigation";
import { Loader2, ShieldCheck, Mail, Lock } from "lucide-react";
import { TextField } from "../../../components/ui/TextField";
import { Button } from "../../../components/ui/Button";

export default function SupportLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [errorMsg, setErrorMsg] = useState("");

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setErrorMsg("Please fill in all credentials fields.");
      return;
    }

    setLoading(true);
    setErrorMsg("");

    try {
      const response = await fetch(apiUrl("/auth/login"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });

      if (response.ok) {
        const data = await response.json();
        
        // Confirm user has support role
        if (data.user?.role !== "SupportAdmin") {
          setErrorMsg("Access Denied: Only support administrator roles are allowed.");
          setLoading(false);
          return;
        }

        // Save Auth Session details
        localStorage.setItem("jwt_token", data.access_token);
        localStorage.setItem("jwt_email", data.user.email);
        localStorage.setItem("current_user", data.user.name);
        localStorage.setItem("user_role", data.user.role);

        // Redirect to support dashboard
        router.push("/support/dashboard");
      } else {
        const errData = await response.json();
        setErrorMsg(errData.message || "Invalid support administrator credentials.");
      }
    } catch (err) {
      setErrorMsg("Connection error to auth services.");
    } finally {
      setLoading(false);
    }
  };

  const handleQuickFill = () => {
    setEmail("support@my247food.com");
    setPassword("supportpassword123");
  };

  return (
    <main className="min-h-screen bg-cream flex flex-col justify-center py-12 sm:px-6 lg:px-8 font-sans selection:bg-forest selection:text-white text-bark">
      <div className="sm:mx-auto sm:w-full sm:max-w-md text-center space-y-4">
        {/* Shield Icon Decoration */}
        <div className="mx-auto w-12 h-12 bg-forest/10 rounded-full flex items-center justify-center text-forest shadow-inner">
          <ShieldCheck className="w-6 h-6 stroke-[2.5]" />
        </div>
        
        <div>
          <h2 className="font-serif text-3xl font-bold tracking-tight text-forest">
            Internal Support Portal
          </h2>
          <p className="mt-1 text-sm text-bark/60">
            Sign in to access user assistance tickets and live chat channels.
          </p>
        </div>
      </div>

      <div className="mt-8 sm:mx-auto sm:w-full sm:max-w-md">
        <div className="bg-ivory py-8 px-4 border border-sand/15 shadow-xl rounded-2xl sm:px-10 space-y-6">
          <form onSubmit={handleLogin} className="space-y-4">
            <TextField
              label="Support Email"
              type="email"
              placeholder="agent@my247projects.com"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              disabled={loading}
              icon={<Mail className="w-4 h-4 text-forest/40" />}
            />

            <TextField
              label="Password"
              type="password"
              placeholder="••••••••••••"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              disabled={loading}
              icon={<Lock className="w-4 h-4 text-forest/40" />}
            />

            {errorMsg && (
              <div className="text-xs text-terracotta bg-terracotta/5 p-3 rounded-lg border border-terracotta/10">
                {errorMsg}
              </div>
            )}

            <Button
              type="submit"
              variant="contained"
              loading={loading}
              className="w-full bg-forest text-cream font-bold py-2.5 rounded-lg flex items-center justify-center gap-2 cursor-pointer shadow-md"
            >
              {loading ? "Authenticating..." : "Access Support Hub"}
            </Button>
          </form>

          {/* Quick seeded login credential helper */}
          <div className="border-t border-sand/10 pt-4 flex flex-col items-center justify-center space-y-2">
            <span className="text-[11px] text-bark/50 font-medium">Testing locally?</span>
            <button
              onClick={handleQuickFill}
              className="text-xs font-bold text-olive hover:text-olive-light underline decoration-dotted decoration-olive cursor-pointer"
            >
              Auto-fill Seeder Admin Credentials
            </button>
          </div>
        </div>
      </div>
    </main>
  );
}
